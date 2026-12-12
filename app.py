#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
विष्णुपुर गाउँपालिका, वडा नं. ७ (सप्तरी) — Digital Ward Portal
Flask backend

  * सार्वजनिक वेबसाइट (index.html, about.html, contact.html, news.html, notices.html)
  * प्रशासन लगइन   (admin/login.html)  र  ड्यासबोर्ड (admin/dashboard.html)
  * SQLite डाटाबेस  (database/ward.db)
  * अपलोड फाइलहरू   (uploads/)  — सार्वजनिक रूपमा सीधा खोल्न मिल्दैन

कुनै पनि पूर्वनिर्धारित (default) प्रयोगकर्ता वा पासवर्ड छैन।
पहिलो पटक /admin/login.html खोल्दा प्रारम्भिक प्रशासक खाता बनाउने फारम आउँछ
(वा:  python app.py create-admin).

चलाउने तरिका:   python app.py            (विकास / स्थानीय प्रयोग)
                gunicorn app:app         (Linux सर्भर)
"""
import base64
import hashlib
import json
import os
import re
import secrets
import sqlite3
import sys
import threading
import time
from datetime import timedelta
from functools import wraps

from flask import (Flask, Response, abort, g, jsonify, redirect, request,
                   send_from_directory, session)
from werkzeug.security import check_password_hash, generate_password_hash

# --------------------------------------------------------------------------
# Paths / configuration
# --------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_DIR = os.path.join(BASE_DIR, "database")
DB_PATH = os.environ.get("WARD_DB") or os.path.join(DB_DIR, "ward.db")
UPLOAD_DIR = os.environ.get("WARD_UPLOADS") or os.path.join(BASE_DIR, "uploads")
KEY_FILE = os.path.join(DB_DIR, "secret.key")

os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
os.makedirs(UPLOAD_DIR, exist_ok=True)


def _load_secret():
    env = os.environ.get("WARD_SECRET_KEY")
    if env:
        return env
    try:
        if os.path.exists(KEY_FILE):
            with open(KEY_FILE, "r", encoding="utf-8") as f:
                v = f.read().strip()
            if v:
                return v
        v = secrets.token_hex(32)
        with open(KEY_FILE, "w", encoding="utf-8") as f:
            f.write(v)
        try:
            os.chmod(KEY_FILE, 0o600)
        except OSError:
            pass
        return v
    except OSError:
        return secrets.token_hex(32)


app = Flask(__name__, static_folder=None)
app.secret_key = _load_secret()
app.config.update(
    MAX_CONTENT_LENGTH=int(os.environ.get("WARD_MAX_UPLOAD_MB", "150")) * 1024 * 1024,
    SESSION_COOKIE_NAME="ward_session",
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.environ.get("WARD_SECURE_COOKIES") == "1",
    PERMANENT_SESSION_LIFETIME=timedelta(hours=12),
    JSON_AS_ASCII=False,
)

# Keys that live on the server (everything else stays in the browser:
# bp_lang, bp_theme, bp_bell_seen, bp_lopt ... are only personal UI preferences)
CONTENT_KEY = "bp_content"
APPS_KEY = "bp_apps"
USERS_KEY = "bp_users"
LOG_KEY = "bp_loginlog"
KV_KEYS = ["bp_content", "bp_apps", "bp_chalani", "bp_citizens", "bp_reps",
           "bp_plans", "bp_nvfields", "bp_portals"]
ALL_KEYS = KV_KEYS + [USERS_KEY, LOG_KEY]

# Which dashboard pages decide who may read / write a key.
KEY_PAGES = {
    "bp_content": ["notices", "media", "site", "employees", "budget", "documents"],
    "bp_apps": ["recommendations", "events"],
    "bp_chalani": ["recommendations", "events"],
    "bp_citizens": ["citizens"],
    "bp_reps": ["rep", "recommendations", "events"],
    "bp_plans": ["plans", "budget"],
    "bp_nvfields": ["recommendations"],
    "bp_portals": [],            # admin only
}
# Pages that only need to *see* aggregated numbers
READ_ANY_PAGES = ["dashboard", "reports"]

ROLES = ("admin", "secretary", "staff", "viewer", "user")
PAGES = ["dashboard", "citizens", "recommendations", "events", "notices", "media",
         "site", "plans", "budget", "employees", "documents", "reports", "rep"]
USERNAME_RE = re.compile(r"^[A-Za-z0-9_.-]{3,30}$")
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
PHONE_RE = re.compile(r"^9\d{9}$")
BAD_PASSWORDS = {"admin123", "password", "123456", "12345678"}

PUBLIC_PAGES = {"index.html", "about.html", "contact.html", "news.html", "notices.html"}

# --------------------------------------------------------------------------
# Database
# --------------------------------------------------------------------------
SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    username    TEXT NOT NULL UNIQUE,
    pw_hash     TEXT NOT NULL,
    role        TEXT NOT NULL DEFAULT 'staff',
    status      TEXT NOT NULL DEFAULT 'active',
    must_change INTEGER NOT NULL DEFAULT 0,
    data        TEXT NOT NULL DEFAULT '{}',
    created_at  INTEGER NOT NULL,
    last_login  INTEGER
);
CREATE TABLE IF NOT EXISTS kv (
    key        TEXT PRIMARY KEY,
    value      TEXT NOT NULL,
    version    INTEGER NOT NULL DEFAULT 1,
    updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS login_log (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    at       INTEGER NOT NULL,
    username TEXT,
    name     TEXT,
    role     TEXT,
    ok       INTEGER NOT NULL,
    why      TEXT,
    ip       TEXT
);
CREATE TABLE IF NOT EXISTS meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
"""


def connect():
    con = sqlite3.connect(DB_PATH, timeout=30, isolation_level=None)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA journal_mode=WAL")
    con.execute("PRAGMA foreign_keys=ON")
    con.execute("PRAGMA busy_timeout=30000")
    return con


def init_db():
    con = connect()
    try:
        con.executescript(SCHEMA)
    finally:
        con.close()


init_db()


def db():
    if "db" not in g:
        g.db = connect()
    return g.db


@app.teardown_appcontext
def _close_db(_exc):
    con = g.pop("db", None)
    if con is not None:
        con.close()


def now_ms():
    return int(time.time() * 1000)


# --------------------------------------------------------------------------
# Uploaded files: big data-URLs are moved out of the database into uploads/
# and are put back (inflated) when an authorised client reads the value.
# --------------------------------------------------------------------------
DATA_URL_RE = re.compile(r"^data:([A-Za-z0-9.+\-/]+);base64,([A-Za-z0-9+/=\s]+)$")
PLACEHOLDER_RE = re.compile(r'"@file:([0-9a-f]{64}):([A-Za-z0-9.+\-/]+)"')
EXTERNALIZE_MIN = 4096


def _file_path(sha):
    return os.path.join(UPLOAD_DIR, sha[:2], sha[2:4], sha + ".bin")


def externalize(obj):
    """Replace large base64 data-URLs with '@file:<sha256>:<mime>' markers."""
    if isinstance(obj, str):
        if len(obj) >= EXTERNALIZE_MIN and obj.startswith("data:"):
            m = DATA_URL_RE.match(obj)
            if m:
                try:
                    raw = base64.b64decode(re.sub(r"\s+", "", m.group(2)), validate=False)
                except Exception:
                    return obj
                sha = hashlib.sha256(raw).hexdigest()
                path = _file_path(sha)
                if not os.path.exists(path):
                    os.makedirs(os.path.dirname(path), exist_ok=True)
                    tmp = path + ".tmp" + secrets.token_hex(4)
                    with open(tmp, "wb") as f:
                        f.write(raw)
                    os.replace(tmp, path)
                return "@file:%s:%s" % (sha, m.group(1))
        return obj
    if isinstance(obj, list):
        return [externalize(x) for x in obj]
    if isinstance(obj, dict):
        return {k: externalize(v) for k, v in obj.items()}
    return obj


def inflate_text(text):
    """Put the stored files back into a JSON text as data-URLs."""
    def repl(m):
        sha, mime = m.group(1), m.group(2)
        try:
            with open(_file_path(sha), "rb") as f:
                raw = f.read()
        except OSError:
            return '""'
        return '"data:%s;base64,%s"' % (mime, base64.b64encode(raw).decode("ascii"))
    return PLACEHOLDER_RE.sub(repl, text)


def referenced_hashes():
    con = connect()
    try:
        used = set()
        for row in con.execute("SELECT value FROM kv"):
            used.update(m.group(1) for m in PLACEHOLDER_RE.finditer(row["value"]))
        for row in con.execute("SELECT data FROM users"):
            used.update(m.group(1) for m in PLACEHOLDER_RE.finditer(row["data"]))
        return used
    finally:
        con.close()


def gc_uploads():
    used = referenced_hashes()
    removed = 0
    for root, _dirs, files in os.walk(UPLOAD_DIR):
        for fn in files:
            if fn.endswith(".bin") and fn[:-4] not in used:
                try:
                    os.remove(os.path.join(root, fn))
                    removed += 1
                except OSError:
                    pass
    return removed


# --------------------------------------------------------------------------
# Users
# --------------------------------------------------------------------------
def normalize_perms(p):
    """Old versions stored a list of groups; the dashboard uses {page: view|edit}."""
    if isinstance(p, list):
        mp = {"content": ["notices", "media", "site", "employees"],
              "docs": ["budget", "documents"], "media": ["media", "site"],
              "design": ["site"], "apps": ["recommendations", "events"]}
        out = {"dashboard": "view"}
        for k in p:
            for pg in mp.get(k, []):
                out[pg] = "edit"
        return out
    if isinstance(p, dict):
        out = {}
        for k, v in p.items():
            if k in PAGES and v in ("none", "view", "edit"):
                out[k] = v
        return out
    return {}


def user_dict(row):
    d = {}
    try:
        d = json.loads(row["data"] or "{}")
    except ValueError:
        d = {}
    role = row["role"]
    return {
        "id": row["id"],
        "u": row["username"],
        "r": role,
        "st": row["status"],
        "mustChange": bool(row["must_change"]),
        "name": d.get("name", ""),
        "pos": d.get("pos", ""),
        "ph": d.get("ph", ""),
        "em": d.get("em", ""),
        "photo": d.get("photo", ""),
        "perms": normalize_perms(d.get("perms")),
    }


def all_users_public():
    rows = db().execute("SELECT * FROM users ORDER BY id").fetchall()
    return [user_dict(r) for r in rows]


def current_user():
    if hasattr(g, "_cu"):
        return g._cu
    g._cu = None
    uid = session.get("uid")
    if uid:
        row = db().execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
        if row and row["status"] != "inactive":
            limit = (30 if row["role"] == "admin" else 10) * 60
            last = session.get("last", 0)
            if last and time.time() - last > limit:
                session.clear()
            else:
                g._cu = row
        else:
            session.clear()
    return g._cu


def touch_session():
    session["last"] = int(time.time())


def level(user, page):
    """none | view | edit — same rules as the dashboard (lvl())."""
    if not user:
        return "none"
    if user["role"] == "admin":
        return "edit"
    if page in ("users", "settings", "portals"):
        return "none"
    perms = user_dict(user)["perms"]
    if page == "dashboard":
        return perms.get("dashboard") or "view"
    return perms.get(page) or "none"


def can_read(user, key):
    if key == CONTENT_KEY:
        return True
    if not user:
        return False
    if user["role"] == "admin":
        return True
    if key == USERS_KEY:
        return True
    if key == LOG_KEY:
        return False
    pages = KEY_PAGES.get(key, [])
    if any(level(user, p) != "none" for p in pages):
        return True
    if key in (APPS_KEY, "bp_citizens", "bp_plans", "bp_chalani", "bp_reps"):
        return any(level(user, p) != "none" for p in READ_ANY_PAGES)
    return False


def can_write(user, key):
    if not user:
        return False
    if user["role"] == "admin":
        return True
    if key in (LOG_KEY,):
        return False
    pages = KEY_PAGES.get(key, [])
    return any(level(user, p) == "edit" for p in pages)


def error(msg, code=400, **extra):
    r = jsonify(dict(ok=False, error=msg, **extra))
    r.status_code = code
    return r


def api(fn):
    """CSRF guard for state-changing calls + JSON-only."""
    @wraps(fn)
    def w(*a, **kw):
        if request.method in ("POST", "PUT", "DELETE", "PATCH"):
            if request.headers.get("X-Requested-With") != "BPStore":
                return error("अवैध अनुरोध।", 400)
        return fn(*a, **kw)
    return w


def login_required(fn):
    @wraps(fn)
    def w(*a, **kw):
        if not current_user():
            return error("कृपया लगइन गर्नुहोस्।", 401, login=True)
        return fn(*a, **kw)
    return w


def admin_required(fn):
    @wraps(fn)
    def w(*a, **kw):
        u = current_user()
        if not u:
            return error("कृपया लगइन गर्नुहोस्।", 401, login=True)
        if u["role"] != "admin":
            return error("केवल प्रशासकले मात्र यो गर्न सक्छन्।", 403)
        return fn(*a, **kw)
    return w


# --------------------------------------------------------------------------
# Rate limiting (per process, in memory)
# --------------------------------------------------------------------------
_rl_lock = threading.Lock()
_rl = {}


def rate_hit(bucket, limit, window):
    """Record a hit; return True if the limit has been exceeded."""
    now = time.time()
    with _rl_lock:
        arr = [t for t in _rl.get(bucket, []) if now - t < window]
        arr.append(now)
        _rl[bucket] = arr
        if len(_rl) > 5000:
            for k in list(_rl.keys())[:1000]:
                _rl.pop(k, None)
        return len(arr) > limit


def rate_peek(bucket, limit, window):
    now = time.time()
    with _rl_lock:
        arr = [t for t in _rl.get(bucket, []) if now - t < window]
        _rl[bucket] = arr
        return len(arr) >= limit


def rate_clear(bucket):
    with _rl_lock:
        _rl.pop(bucket, None)


def client_ip():
    return request.remote_addr or "?"


# --------------------------------------------------------------------------
# Key-value store helpers
# --------------------------------------------------------------------------
def kv_get(key):
    return db().execute("SELECT value, version FROM kv WHERE key=?", (key,)).fetchone()


def kv_put(key, value_obj):
    """value_obj is already a python object. Returns new version."""
    stored = json.dumps(externalize(value_obj), ensure_ascii=False, separators=(",", ":"))
    con = db()
    row = con.execute("SELECT version FROM kv WHERE key=?", (key,)).fetchone()
    ver = (row["version"] + 1) if row else 1
    con.execute(
        "INSERT INTO kv(key,value,version,updated_at) VALUES(?,?,?,?) "
        "ON CONFLICT(key) DO UPDATE SET value=excluded.value, version=excluded.version, "
        "updated_at=excluded.updated_at",
        (key, stored, ver, now_ms()))
    return ver


def default_for(key):
    if key in ("bp_content", "bp_portals"):
        return None
    return []


def next_app_id(prefix, apps):
    m = 0
    rx = re.compile(r"^" + re.escape(prefix) + r"-(\d{1,4})$")
    for a in apps:
        r = rx.match(str(a.get("id", "")))
        if r:
            m = max(m, int(r.group(1)))
    n = m + 1
    return "%s-%s" % (prefix, ("0%d" % n) if n < 10 else str(n))


def login_log_list():
    rows = db().execute("SELECT * FROM login_log ORDER BY id DESC LIMIT 300").fetchall()
    out = [{"u": r["username"] or "", "n": r["name"] or "", "r": r["role"] or "",
            "ok": r["ok"], "w": r["why"] or "", "at": r["at"]} for r in reversed(rows)]
    return out


def log_login(username, row, ok, why=""):
    name = ""
    role = ""
    if row is not None:
        ud = user_dict(row)
        name = ud["name"] or ud["u"]
        role = ud["r"]
    db().execute(
        "INSERT INTO login_log(at,username,name,role,ok,why,ip) VALUES(?,?,?,?,?,?,?)",
        (now_ms(), username or "", name, role, 1 if ok else 0, why, client_ip()))
    db().execute(
        "DELETE FROM login_log WHERE id NOT IN (SELECT id FROM login_log ORDER BY id DESC LIMIT 1000)")


def readable_keys(user):
    ks = [k for k in KV_KEYS if can_read(user, k)]
    if user:
        ks.append(USERS_KEY)
        if user["role"] == "admin":
            ks.append(LOG_KEY)
    return ks


def value_text(key):
    """JSON text of a key as the browser expects it (files inflated)."""
    if key == USERS_KEY:
        return json.dumps(all_users_public(), ensure_ascii=False, separators=(",", ":"))
    if key == LOG_KEY:
        return json.dumps(login_log_list(), ensure_ascii=False, separators=(",", ":"))
    row = kv_get(key)
    if not row:
        return None
    return inflate_text(row["value"])


def key_version(key):
    if key == USERS_KEY:
        r = db().execute("SELECT COUNT(*) c, COALESCE(MAX(id),0) m, "
                         "COALESCE(SUM(length(data)),0) s, COALESCE(SUM(length(pw_hash)),0) p, "
                         "COALESCE(group_concat(status||role||must_change),'') g FROM users").fetchone()
        return int(hashlib.md5(("%s|%s|%s|%s|%s" % (r["c"], r["m"], r["s"], r["p"], r["g"])).encode()).hexdigest()[:8], 16)
    if key == LOG_KEY:
        r = db().execute("SELECT COALESCE(MAX(id),0) m FROM login_log").fetchone()
        return int(r["m"])
    row = db().execute("SELECT version FROM kv WHERE key=?", (key,)).fetchone()
    return int(row["version"]) if row else 0


# --------------------------------------------------------------------------
# Auth routes
# --------------------------------------------------------------------------
def needs_setup():
    return db().execute("SELECT COUNT(*) c FROM users").fetchone()["c"] == 0


def validate_new_password(p):
    if not isinstance(p, str) or len(p) < 6:
        return "पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ।"
    if p.lower() in BAD_PASSWORDS:
        return "यो पासवर्ड सुरक्षित छैन, अर्को राख्नुहोस्।"
    return ""


def validate_profile(u, em, ph):
    errs = []
    if not USERNAME_RE.match(u or ""):
        errs.append("User ID मा ३–३० अक्षर (a–z, 0–9, _ . -) मात्र हुनुपर्छ")
    if not EMAIL_RE.match(em or ""):
        errs.append("मान्य इमेल भर्नुहोस्")
    if not PHONE_RE.match(ph or ""):
        errs.append("मान्य मोबाइल नं. (१० अंक, ९ बाट सुरु) भर्नुहोस्")
    return errs


def start_session(row):
    session.clear()
    session.permanent = True
    session["uid"] = row["id"]
    touch_session()
    g._cu = row
    db().execute("UPDATE users SET last_login=? WHERE id=?", (now_ms(), row["id"]))


@app.route("/api/session")
def api_session():
    u = current_user()
    return jsonify(ok=True, user=user_dict(u) if u else None, needs_setup=needs_setup())


@app.route("/api/auth/setup", methods=["POST"])
@api
def api_setup():
    """Create the very first administrator (only while there are no users)."""
    if not needs_setup():
        return error("प्रारम्भिक खाता पहिल्यै बनिसकेको छ।", 403)
    d = request.get_json(silent=True) or {}
    u = str(d.get("u", "")).strip()
    p = d.get("p", "")
    em = str(d.get("em", "")).strip()
    ph = re.sub(r"\D", "", str(d.get("ph", "")))
    errs = validate_profile(u, em, ph)
    pe = validate_new_password(p)
    if pe:
        errs.append(pe)
    if errs:
        return error(" · ".join(errs))
    data = {"name": str(d.get("name", "")).strip() or u,
            "pos": str(d.get("pos", "")).strip() or "वडा सचिव",
            "ph": ph, "em": em, "perms": {}}
    cur = db().execute(
        "INSERT INTO users(username,pw_hash,role,status,must_change,data,created_at) "
        "VALUES(?,?,?,?,?,?,?)",
        (u, generate_password_hash(p), "admin", "active", 0,
         json.dumps(data, ensure_ascii=False), now_ms()))
    row = db().execute("SELECT * FROM users WHERE id=?", (cur.lastrowid,)).fetchone()
    log_login(u, row, True)
    start_session(row)
    return jsonify(ok=True, user=user_dict(row))


@app.route("/api/auth/login", methods=["POST"])
@api
def api_login():
    d = request.get_json(silent=True) or {}
    u = str(d.get("u", "")).strip()
    p = d.get("p", "")
    if not isinstance(p, str):
        p = ""
    bucket = "login:%s:%s" % (client_ip(), u.lower())
    gbucket = "login:%s" % client_ip()
    if rate_peek(bucket, 8, 300) or rate_peek(gbucket, 40, 300):
        return error("धेरै गलत प्रयास भए। केही मिनेटपछि फेरि प्रयास गर्नुहोस्।", 429)
    if needs_setup():
        return error("पहिले प्रारम्भिक प्रशासक खाता बनाउनुहोस्।", 409, needs_setup=True)
    row = db().execute("SELECT * FROM users WHERE username=?", (u,)).fetchone()
    ok = bool(row) and check_password_hash(row["pw_hash"], p)
    if not ok:
        rate_hit(bucket, 8, 300)
        rate_hit(gbucket, 40, 300)
        log_login(u, row if row else None, False, "गलत नाम / पासवर्ड")
        return error("नाम वा पासवर्ड मिलेन।", 401)
    if row["status"] == "inactive":
        log_login(u, row, False, "निष्क्रिय खाता")
        return error("यो खाता निष्क्रिय छ। प्रशासकसँग सम्पर्क गर्नुहोस्।", 403)
    rate_clear(bucket)
    log_login(u, row, True)
    start_session(row)
    return jsonify(ok=True, user=user_dict(row))


@app.route("/api/auth/ping", methods=["POST"])
@api
def api_ping():
    """Called by the dashboard while the person is really working (keeps the session alive)."""
    u = current_user()
    if not u:
        return error("कृपया लगइन गर्नुहोस्।", 401, login=True)
    touch_session()
    return jsonify(ok=True)


@app.route("/api/auth/logout", methods=["POST"])
@api
def api_logout():
    session.clear()
    return jsonify(ok=True)


_reset_tokens = {}


def _digits(v):
    v = str(v or "")
    v = "".join(str("०१२३४५६७८९".index(c)) if c in "०१२३४५६७८९" else c for c in v)
    return re.sub(r"[\s\-]", "", v)


@app.route("/api/auth/forgot-verify", methods=["POST"])
@api
def api_forgot_verify():
    d = request.get_json(silent=True) or {}
    u = str(d.get("u", "")).strip()
    ph = _digits(d.get("ph"))
    em = str(d.get("em", "")).strip().lower()
    bucket = "forgot:%s" % client_ip()
    if rate_peek(bucket, 5, 60):
        return error("धेरै गलत प्रयास भए। केही समयपछि फेरि प्रयास गर्नुहोस्।", 429)
    if not u or not ph or not em:
        return error("प्रयोगकर्ता नाम, मोबाइल नं. र इमेल तीनै भर्नुहोस्।")
    row = db().execute("SELECT * FROM users WHERE username=?", (u,)).fetchone()
    ok = False
    if row and row["status"] != "inactive":
        ud = user_dict(row)
        ok = bool(ud["ph"]) and bool(ud["em"]) and _digits(ud["ph"]) == ph \
            and ud["em"].strip().lower() == em
    if not ok:
        rate_hit(bucket, 5, 60)
        return error("दिइएको विवरण खातासँग मिलेन। खातामा मोबाइल/इमेल दर्ता गरिएको छैन भने "
                     "प्रशासकसँग सम्पर्क गर्नुहोस् (प्रशासकले \"पासवर्ड रिसेट\" गर्न सक्नुहुन्छ)।", 400)
    rate_clear(bucket)
    token = secrets.token_urlsafe(24)
    now = time.time()
    for k in [k for k, v in _reset_tokens.items() if v[1] < now]:
        _reset_tokens.pop(k, None)
    _reset_tokens[token] = (row["id"], now + 600)
    return jsonify(ok=True, token=token)


@app.route("/api/auth/forgot-reset", methods=["POST"])
@api
def api_forgot_reset():
    d = request.get_json(silent=True) or {}
    tok = str(d.get("token", ""))
    p = d.get("p", "")
    ent = _reset_tokens.get(tok)
    if not ent or ent[1] < time.time():
        _reset_tokens.pop(tok, None)
        return error("समय सकियो। फेरि प्रमाणित गर्नुहोस्।", 400)
    pe = validate_new_password(p)
    if pe:
        return error(pe)
    _reset_tokens.pop(tok, None)
    db().execute("UPDATE users SET pw_hash=?, must_change=0 WHERE id=?",
                 (generate_password_hash(p), ent[0]))
    return jsonify(ok=True)


# --------------------------------------------------------------------------
# Store routes
# --------------------------------------------------------------------------
@app.route("/api/store")
def api_store():
    u = current_user()
    if u:
        touch_session()
    keys = readable_keys(u)
    data, versions = {}, {}
    for k in keys:
        t = value_text(k)
        if t is not None:
            data[k] = t
        versions[k] = key_version(k)
    return jsonify(ok=True, user=user_dict(u) if u else None, needs_setup=needs_setup(),
                   data=data, versions=versions, time=now_ms())


@app.route("/api/store/versions")
def api_versions():
    u = current_user()
    if not u:
        return jsonify(ok=True, versions={k: key_version(k) for k in [CONTENT_KEY]},
                       time=now_ms(), user=None)
    # background poll: must not keep an idle session alive
    return jsonify(ok=True, versions={k: key_version(k) for k in readable_keys(u)},
                   time=now_ms(), user=user_dict(u))


@app.route("/api/store/<key>")
def api_store_get(key):
    if key not in ALL_KEYS:
        return error("अज्ञात कुञ्जी।", 404)
    u = current_user()
    if not can_read(u, key):
        return error("अनुमति छैन।", 401 if not u else 403)
    t = value_text(key)
    return jsonify(ok=True, value=t, version=key_version(key), time=now_ms())


def _put_users(me, incoming):
    """Reconcile the users table with the array sent by the dashboard."""
    con = db()
    if not isinstance(incoming, list):
        return "अवैध डाटा।"
    existing = {r["id"]: r for r in con.execute("SELECT * FROM users").fetchall()}
    is_admin = me["role"] == "admin"

    def merge_data(old_row, inc, allow_perms):
        try:
            d = json.loads(old_row["data"] or "{}") if old_row else {}
        except ValueError:
            d = {}
        for k in ("name", "pos", "ph", "em"):
            if k in inc:
                d[k] = str(inc.get(k) or "").strip()
        if "photo" in inc:
            d["photo"] = inc.get("photo") or ""
        if allow_perms and "perms" in inc:
            d["perms"] = normalize_perms(inc.get("perms"))
        return d

    if not is_admin:
        mine = next((x for x in incoming if isinstance(x, dict) and x.get("id") == me["id"]), None)
        if mine is None:
            return "अनुमति छैन।"
        row = existing[me["id"]]
        un = str(mine.get("u", row["username"])).strip()
        if un != row["username"]:
            if not USERNAME_RE.match(un):
                return "User ID मा ३–३० अक्षर (a–z, 0–9, _ . -) मात्र हुनुपर्छ"
            if con.execute("SELECT 1 FROM users WHERE username=? AND id<>?", (un, me["id"])).fetchone():
                return "यो User ID पहिल्यै छ"
        d = merge_data(row, mine, False)
        pw = mine.get("p")
        must = row["must_change"]
        sets = ["username=?", "data=?"]
        args = [un, json.dumps(externalize(d), ensure_ascii=False)]
        if pw:
            pe = validate_new_password(pw)
            if pe:
                return pe
            sets += ["pw_hash=?", "must_change=0"]
            args.append(generate_password_hash(pw))
        args.append(me["id"])
        con.execute("UPDATE users SET %s WHERE id=?" % ",".join(sets), args)
        return ""

    # ---- administrator
    inc_ids = {x.get("id") for x in incoming if isinstance(x, dict) and x.get("id")}
    for uid, row in existing.items():
        if uid not in inc_ids:
            if uid == me["id"]:
                return "आफैलाई हटाउन मिल्दैन।"
    con.execute("BEGIN IMMEDIATE") if not con.in_transaction else None
    try:
        for uid in [i for i in existing if i not in inc_ids]:
            con.execute("DELETE FROM users WHERE id=?", (uid,))
        for x in incoming:
            if not isinstance(x, dict):
                continue
            un = str(x.get("u", "")).strip()
            role = x.get("r") if x.get("r") in ROLES else "staff"
            status = "inactive" if x.get("st") == "inactive" else "active"
            if not USERNAME_RE.match(un):
                raise ValueError("User ID मा ३–३० अक्षर (a–z, 0–9, _ . -) मात्र हुनुपर्छ")
            em = str(x.get("em", "")).strip()
            ph = str(x.get("ph", "")).strip()
            if em and not EMAIL_RE.match(em):
                raise ValueError("मान्य इमेल भर्नुहोस्")
            if ph and not PHONE_RE.match(ph):
                raise ValueError("मान्य मोबाइल नं. (१० अंक, ९ बाट सुरु) भर्नुहोस्")
            pw = x.get("p")
            uid = x.get("id")
            if uid and uid in existing:
                row = existing[uid]
                dup = con.execute("SELECT 1 FROM users WHERE username=? AND id<>?", (un, uid)).fetchone()
                if dup:
                    raise ValueError("यो User ID पहिल्यै छ")
                d = merge_data(row, x, True)
                sets = ["username=?", "role=?", "status=?", "data=?"]
                args = [un, role, status, json.dumps(externalize(d), ensure_ascii=False)]
                if pw:
                    pe = validate_new_password(pw)
                    if pe:
                        raise ValueError(pe)
                    sets.append("pw_hash=?")
                    args.append(generate_password_hash(pw))
                    sets.append("must_change=?")
                    args.append(1 if x.get("mustChange") else 0)
                elif "mustChange" in x:
                    sets.append("must_change=?")
                    args.append(1 if x.get("mustChange") else 0)
                args.append(uid)
                con.execute("UPDATE users SET %s WHERE id=?" % ",".join(sets), args)
            else:
                if con.execute("SELECT 1 FROM users WHERE username=?", (un,)).fetchone():
                    raise ValueError("यो नाम पहिल्यै छ")
                pe = validate_new_password(pw)
                if pe:
                    raise ValueError(pe)
                d = merge_data(None, x, True)
                con.execute(
                    "INSERT INTO users(username,pw_hash,role,status,must_change,data,created_at) "
                    "VALUES(?,?,?,?,?,?,?)",
                    (un, generate_password_hash(pw), role, status,
                     1 if x.get("mustChange") else 0,
                     json.dumps(externalize(d), ensure_ascii=False), now_ms()))
        if not con.execute("SELECT 1 FROM users WHERE role='admin' AND status='active'").fetchone():
            raise ValueError("कम्तीमा एक सक्रिय प्रशासक रहनै पर्छ")
        if con.in_transaction:
            con.execute("COMMIT")
    except ValueError as e:
        if con.in_transaction:
            con.execute("ROLLBACK")
        return str(e)
    except Exception:
        if con.in_transaction:
            con.execute("ROLLBACK")
        raise
    return ""


def _merge_apps(incoming, since):
    """Keep applications that arrived (from the public form) after the
    staff member last synced, so a save can never drop a fresh submission."""
    row = kv_get(APPS_KEY)
    existing = []
    if row:
        try:
            existing = json.loads(row["value"])
        except ValueError:
            existing = []
    inc = [a for a in incoming if isinstance(a, dict)]
    ids = {str(a.get("id")) for a in inc}
    keep = [a for a in existing if isinstance(a, dict) and str(a.get("id")) not in ids
            and (a.get("t") or 0) > since]
    # give a new id to any new entry whose id collides with a different existing one
    ex_by_id = {str(a.get("id")): a for a in existing if isinstance(a, dict)}
    allapps = inc + keep
    seen = {}
    for a in allapps:
        sid = str(a.get("id"))
        old = ex_by_id.get(sid)
        if sid in seen or (old is not None and old.get("t") != a.get("t")):
            m = re.match(r"^([A-Z]{2})-\d+$", sid)
            a["id"] = next_app_id(m.group(1) if m else "BP", allapps)
            sid = a["id"]
        seen[sid] = 1
    return allapps


@app.route("/api/store/<key>", methods=["PUT"])
@api
def api_store_put(key):
    if key not in ALL_KEYS:
        return error("अज्ञात कुञ्जी।", 404)
    u = current_user()
    if not u:
        return error("कृपया लगइन गर्नुहोस्।", 401, login=True)
    touch_session()
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or "value" not in body:
        return error("अवैध डाटा।")
    val = body["value"]
    if key == USERS_KEY:
        if not isinstance(val, list):
            return error("अवैध डाटा।")
        # normal users may only send their own profile
        err = _put_users(u, val)
        if err:
            return error(err)
        fresh = db().execute("SELECT * FROM users WHERE id=?", (u["id"],)).fetchone()
        return jsonify(ok=True, value=value_text(USERS_KEY), version=key_version(USERS_KEY),
                       time=now_ms(), user=user_dict(fresh) if fresh else None)
    if key == LOG_KEY:
        return error("अनुमति छैन।", 403)
    if not can_write(u, key):
        return error("यो गर्ने अनुमति तपाईंलाई छैन।", 403)
    if key == CONTENT_KEY and not isinstance(val, dict):
        return error("अवैध डाटा।")
    if key in (APPS_KEY, "bp_chalani", "bp_citizens", "bp_reps", "bp_plans", "bp_nvfields") \
            and not isinstance(val, list):
        return error("अवैध डाटा।")
    con = db()
    con.execute("BEGIN IMMEDIATE")
    try:
        if key == APPS_KEY:
            try:
                since = int(body.get("since") or 0)
            except (TypeError, ValueError):
                since = 0
            val = _merge_apps(val, since)
        ver = kv_put(key, val)
        con.execute("COMMIT")
    except Exception:
        if con.in_transaction:
            con.execute("ROLLBACK")
        raise
    out = dict(ok=True, version=ver, time=now_ms())
    if key == APPS_KEY:
        out["value"] = value_text(APPS_KEY)
    return jsonify(out)


# --------------------------------------------------------------------------
# Public application form
# --------------------------------------------------------------------------
@app.route("/api/applications", methods=["POST"])
@api
def api_application_submit():
    if rate_hit("apply:%s" % client_ip(), 30, 3600):
        return error("धेरै निवेदन पठाइयो। केही समयपछि फेरि प्रयास गर्नुहोस्।", 429)
    d = request.get_json(silent=True)
    if not isinstance(d, dict):
        return error("अवैध डाटा।")
    app_obj = d.get("app")
    prefix = "SS" if d.get("kind") == "SS" else "BP"
    if not isinstance(app_obj, dict):
        return error("अवैध डाटा।")
    name = str(app_obj.get("n", "")).strip()
    svc = str(app_obj.get("s", "")).strip()
    if not name or not svc:
        return error("निवेदकको नाम र सेवा आवश्यक छ।")
    if len(name) > 300 or len(svc) > 300:
        return error("अवैध डाटा।")
    clean = dict(app_obj)
    for bad in ("rj", "rep", "by", "at", "vw", "chal"):
        clean.pop(bad, None)
    clean["t"] = now_ms()
    clean["st"] = "नयाँ"
    con = db()
    con.execute("BEGIN IMMEDIATE")
    try:
        row = kv_get(APPS_KEY)
        apps = []
        if row:
            try:
                apps = json.loads(row["value"])
            except ValueError:
                apps = []
        clean["id"] = next_app_id(prefix, apps)
        apps.append(clean)
        kv_put(APPS_KEY, apps)
        con.execute("COMMIT")
    except Exception:
        if con.in_transaction:
            con.execute("ROLLBACK")
        raise
    return jsonify(ok=True, id=clean["id"])


# --------------------------------------------------------------------------
# Backup / restore (administrator)
# --------------------------------------------------------------------------
@app.route("/api/backup")
@admin_required
def api_backup():
    out = {"format": 2, "at": time.strftime("%Y-%m-%dT%H:%M:%S"), }
    names = {"bp_content": "content", "bp_apps": "apps", "bp_chalani": "chalani",
             "bp_citizens": "citizens", "bp_reps": "reps", "bp_plans": "plans",
             "bp_nvfields": "nvf", "bp_portals": "portals"}
    for k, n in names.items():
        t = value_text(k)
        out[n] = json.loads(t) if t else None
    users = []
    for r in db().execute("SELECT * FROM users ORDER BY id").fetchall():
        ud = user_dict(r)
        ud["pw_hash"] = r["pw_hash"]
        users.append(ud)
    out["users"] = users
    body = json.dumps(out, ensure_ascii=False)
    return Response(body, mimetype="application/json",
                    headers={"Content-Disposition": "attachment; filename=bishnupur-ward-backup.json"})


@app.route("/api/restore", methods=["POST"])
@api
@admin_required
def api_restore():
    d = request.get_json(silent=True)
    if not isinstance(d, dict) or not isinstance(d.get("content"), dict):
        return error("यो ब्याकअप फाइल मिलेन।")
    me = current_user()
    con = db()
    con.execute("BEGIN IMMEDIATE")
    try:
        kv_put(CONTENT_KEY, d["content"])
        mapping = {"apps": "bp_apps", "chalani": "bp_chalani", "citizens": "bp_citizens",
                   "reps": "bp_reps", "plans": "bp_plans", "nvf": "bp_nvfields",
                   "portals": "bp_portals"}
        for n, k in mapping.items():
            if n in d and d[n] is not None:
                if k == "bp_portals" or isinstance(d[n], list):
                    kv_put(k, d[n])
        users = d.get("users")
        if isinstance(users, list) and users:
            bad = False
            for x in users:
                if not isinstance(x, dict) or not USERNAME_RE.match(str(x.get("u", ""))):
                    bad = True
            if bad:
                raise ValueError("ब्याकअपमा अवैध प्रयोगकर्ता छ।")
            has_admin = any(x.get("r") == "admin" for x in users)
            if has_admin:
                keep = {str(x.get("u")) for x in users}
                con.execute("DELETE FROM users WHERE username NOT IN (%s)" %
                            ",".join("?" * len(keep)), list(keep))
                for x in users:
                    un = str(x["u"])
                    role = x.get("r") if x.get("r") in ROLES else "staff"
                    status = "inactive" if x.get("st") == "inactive" else "active"
                    data = {k: x.get(k, "") for k in ("name", "pos", "ph", "em", "photo")}
                    data["perms"] = normalize_perms(x.get("perms"))
                    jd = json.dumps(externalize(data), ensure_ascii=False)
                    if x.get("pw_hash"):
                        pwh = x["pw_hash"]
                    elif x.get("p"):
                        pwh = generate_password_hash(str(x["p"]))
                    else:
                        pwh = None
                    row = con.execute("SELECT id FROM users WHERE username=?", (un,)).fetchone()
                    must = 1 if (x.get("mustChange") or str(x.get("p", "")) == "admin123") else 0
                    if row:
                        if pwh:
                            con.execute("UPDATE users SET pw_hash=?,role=?,status=?,must_change=?,data=? WHERE id=?",
                                        (pwh, role, status, must, jd, row["id"]))
                        else:
                            con.execute("UPDATE users SET role=?,status=?,data=? WHERE id=?",
                                        (role, status, jd, row["id"]))
                    elif pwh:
                        con.execute(
                            "INSERT INTO users(username,pw_hash,role,status,must_change,data,created_at) "
                            "VALUES(?,?,?,?,?,?,?)", (un, pwh, role, status, must, jd, now_ms()))
        if not con.execute("SELECT 1 FROM users WHERE id=? ", (me["id"],)).fetchone():
            # never lock the current admin out
            raise ValueError("ब्याकअपले हालको प्रशासक खाता हटाउँछ। अनुमति छैन।")
        con.execute("COMMIT")
    except ValueError as e:
        if con.in_transaction:
            con.execute("ROLLBACK")
        return error(str(e))
    except Exception:
        if con.in_transaction:
            con.execute("ROLLBACK")
        raise
    return jsonify(ok=True)


# --------------------------------------------------------------------------
# Static files
# --------------------------------------------------------------------------
def _static(folder, path):
    root = os.path.join(BASE_DIR, folder)
    resp = send_from_directory(root, path)
    resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.route("/")
def page_index():
    resp = send_from_directory(BASE_DIR, "index.html")
    resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.route("/<name>.html")
def page_public(name):
    fn = name + ".html"
    if fn not in PUBLIC_PAGES:
        abort(404)
    resp = send_from_directory(BASE_DIR, fn)
    resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.route("/css/<path:p>")
def static_css(p):
    return _static("css", p)


@app.route("/js/<path:p>")
def static_js(p):
    return _static("js", p)


@app.route("/images/<path:p>")
def static_images(p):
    return _static("images", p)


@app.route("/documents/<path:p>")
def static_documents(p):
    return _static("documents", p)


@app.route("/ward-office.jpg")
def ward_office_image():
    # optional photo of the ward office (placed in images/ward-office.jpg)
    return _static("images", "ward-office.jpg")


@app.route("/admin")
@app.route("/admin/")
def admin_root():
    return redirect("/admin/login.html")


@app.route("/admin/login.html")
def admin_login_page():
    return _static("admin", "login.html")


@app.route("/admin/dashboard.html")
def admin_dashboard_page():
    if not current_user():
        return redirect("/admin/login.html")
    return _static("admin", "dashboard.html")


@app.route("/admin/<path:p>")
def admin_other(p):
    abort(404)


@app.route("/favicon.ico")
def favicon():
    return _static("images", "emblem.png")


@app.after_request
def secure_headers(resp):
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    resp.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    resp.headers.setdefault("Referrer-Policy", "same-origin")
    if request.path.startswith("/api/"):
        resp.headers["Cache-Control"] = "no-store"
    return resp


@app.errorhandler(413)
def too_large(_e):
    return error("फाइल धेरै ठूलो छ।", 413)


@app.errorhandler(404)
def not_found(_e):
    if request.path.startswith("/api/"):
        return error("फेला परेन।", 404)
    return Response("<h1>404</h1><p>पेज फेला परेन। <a href='/'>गृह पृष्ठ</a></p>",
                    status=404, mimetype="text/html")


# --------------------------------------------------------------------------
# Command line
# --------------------------------------------------------------------------
def cli_create_admin():
    import getpass
    init_db()
    con = connect()
    try:
        print("नयाँ प्रशासक खाता बनाउनुहोस्")
        u = input("User ID: ").strip()
        name = input("पूरा नाम: ").strip()
        pos = input("पद [वडा सचिव]: ").strip() or "वडा सचिव"
        ph = re.sub(r"\D", "", input("मोबाइल नं. (९XXXXXXXXX): "))
        em = input("इमेल: ").strip()
        errs = validate_profile(u, em, ph)
        if errs:
            print("त्रुटि:", " · ".join(errs))
            sys.exit(1)
        p1 = getpass.getpass("पासवर्ड: ")
        p2 = getpass.getpass("पासवर्ड फेरि: ")
        if p1 != p2:
            print("पासवर्ड मिलेन।")
            sys.exit(1)
        pe = validate_new_password(p1)
        if pe:
            print(pe)
            sys.exit(1)
        data = {"name": name or u, "pos": pos, "ph": ph, "em": em, "perms": {}}
        try:
            con.execute(
                "INSERT INTO users(username,pw_hash,role,status,must_change,data,created_at) "
                "VALUES(?,?,?,?,?,?,?)",
                (u, generate_password_hash(p1), "admin", "active", 0,
                 json.dumps(data, ensure_ascii=False), now_ms()))
        except sqlite3.IntegrityError:
            print("यो User ID पहिल्यै छ।")
            sys.exit(1)
        print("प्रशासक खाता बन्यो ✔")
    finally:
        con.close()


def cli_reset_password():
    import getpass
    con = connect()
    try:
        u = input("User ID: ").strip()
        row = con.execute("SELECT id FROM users WHERE username=?", (u,)).fetchone()
        if not row:
            print("यो प्रयोगकर्ता फेला परेन।")
            sys.exit(1)
        p1 = getpass.getpass("नयाँ पासवर्ड: ")
        pe = validate_new_password(p1)
        if pe:
            print(pe)
            sys.exit(1)
        con.execute("UPDATE users SET pw_hash=?, must_change=0, status='active' WHERE id=?",
                    (generate_password_hash(p1), row["id"]))
        print("पासवर्ड परिवर्तन भयो ✔")
    finally:
        con.close()


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "run"
    if cmd == "create-admin":
        cli_create_admin()
    elif cmd == "reset-password":
        cli_reset_password()
    elif cmd == "gc":
        print("हटाइएका अप्रयुक्त फाइल:", gc_uploads())
    else:
        host = os.environ.get("WARD_HOST", "127.0.0.1")
        port = int(os.environ.get("WARD_PORT", "5000"))
        print("Digital Ward Portal → http://%s:%d" % (host, port))
        print("प्रशासन: http://%s:%d/admin/login.html" % (host, port))
        app.run(host=host, port=port, debug=os.environ.get("WARD_DEBUG") == "1", threaded=True)
