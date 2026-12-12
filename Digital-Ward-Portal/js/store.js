/*
 * store.js — Digital Ward Portal
 *
 * पुरानो वेबसाइटले सबै डाटा ब्राउजरको localStorage मा राख्थ्यो।
 * अब डाटा Flask सर्भर (SQLite) मा सुरक्षित हुन्छ। यो फाइलले पुरानो कोडले
 * प्रयोग गर्ने जस्तै सरल  get / set  इन्टरफेस दिन्छ, तर डाटा सर्भरबाट लोड हुन्छ
 * र परिवर्तन सर्भरमा बुझाइन्छ।
 *
 *   BPStore.boot(opts)  → डाटा लोड गर्छ (promise)
 *   BPStore.get(key)    → JSON text (वा null)
 *   BPStore.set(key,t)  → cache मा राख्छ र सर्भरमा बुझाउँछ
 *   BPStore.api(path, method, body) → JSON API कल
 *
 * सर्भरमा राखिने कुञ्जीहरू: bp_content, bp_apps, bp_users, bp_chalani, bp_citizens,
 * bp_reps, bp_plans, bp_nvfields, bp_portals (bp_loginlog: प्रशासक, पढ्न मात्र)।
 * भाषा / थिम जस्ता व्यक्तिगत रोजाइ (bp_lang, bp_theme, bp_bell_seen, bp_lopt)
 * यही ब्राउजरमा रहन्छन्।
 */
(function (w) {
  'use strict';

  var SERVER_KEYS = ['bp_content', 'bp_apps', 'bp_users', 'bp_chalani', 'bp_citizens',
    'bp_reps', 'bp_plans', 'bp_nvfields', 'bp_portals', 'bp_loginlog'];
  var READONLY = { bp_loginlog: 1 };

  var cache = {};          // key -> JSON text
  var versions = {};       // key -> server version
  var syncedAt = {};       // key -> server time (ms) when cache was last synced
  var pending = {};        // key -> true while a local change is not yet saved
  var timers = {};         // key -> debounce timer
  var inflight = {};       // key -> promise chain
  var listeners = [];
  var state = { user: null, needsSetup: false, booted: false, offline: false };
  var lastActivity = Date.now(), lastPing = 0;

  function isServerKey(k) { return SERVER_KEYS.indexOf(k) >= 0; }

  function notify(kind, detail) {
    listeners.forEach(function (fn) { try { fn(kind, detail); } catch (e) { /* ignore */ } });
  }

  function api(path, method, body) {
    var opt = {
      method: method || 'GET',
      credentials: 'same-origin',
      headers: { 'X-Requested-With': 'BPStore' }
    };
    if (body !== undefined) {
      opt.headers['Content-Type'] = 'application/json';
      opt.body = JSON.stringify(body);
    }
    return fetch('/api' + path, opt).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: 'सर्भरबाट गलत जवाफ आयो।' }; })
        .then(function (j) { j.status = r.status; return j; });
    }).catch(function () {
      return { ok: false, error: 'सर्भरसँग सम्पर्क हुन सकेन। इन्टरनेट / सर्भर जाँच गर्नुहोस्।', status: 0, network: true };
    });
  }

  function applyFull(j) {
    state.user = j.user || null;
    state.needsSetup = !!j.needs_setup;
    var data = j.data || {};
    Object.keys(data).forEach(function (k) {
      if (pending[k]) return;
      cache[k] = data[k];
      versions[k] = (j.versions || {})[k];
      syncedAt[k] = j.time;
    });
    // keys that exist for this person but have no data yet
    Object.keys(j.versions || {}).forEach(function (k) {
      if (!(k in data) && !pending[k]) { delete cache[k]; versions[k] = j.versions[k]; syncedAt[k] = j.time; }
    });
  }

  function boot(opts) {
    opts = opts || {};
    return api('/store').then(function (j) {
      if (!j.ok) {
        state.offline = true;
        state.booted = true;
        notify('error', j.error);
        return state;
      }
      applyFull(j);
      state.booted = true;
      return state;
    });
  }

  function get(key) {
    if (isServerKey(key)) return Object.prototype.hasOwnProperty.call(cache, key) ? cache[key] : null;
    try { return w.localStorage.getItem(key); } catch (e) { return null; }
  }

  function flush(key) {
    if (timers[key]) { clearTimeout(timers[key]); timers[key] = 0; }
    var text = cache[key];
    var value;
    try { value = JSON.parse(text); } catch (e) { return Promise.resolve(false); }
    var prev = inflight[key] || Promise.resolve();
    var p = prev.then(function () {
      return api('/store/' + key, 'PUT', { value: value, since: syncedAt[key] || 0 });
    }).then(function (j) {
      if (j.ok) {
        versions[key] = j.version;
        syncedAt[key] = j.time;
        if (typeof j.value === 'string' && cache[key] === text) {
          // server merged / re-numbered something — use its version of the data
          cache[key] = j.value;
          notify('merged', key);
        }
        if (cache[key] === text) delete pending[key];
        if (key === 'bp_users' && j.user) { state.user = j.user; }
        notify('saved', key);
        return true;
      }
      if (j.status === 401) { notify('login', j.error); }
      else { notify('error', j.error || 'सेभ गर्न सकिएन।'); }
      delete pending[key];
      // reload the real data so the screen never shows something that was not saved
      return api('/store/' + key).then(function (r) {
        if (r.ok) { cache[key] = r.value; versions[key] = r.version; syncedAt[key] = r.time; notify('reverted', key); }
        return false;
      });
    });
    inflight[key] = p.catch(function () { return false; });
    return p;
  }

  function set(key, text) {
    if (!isServerKey(key)) {
      try { w.localStorage.setItem(key, text); return true; } catch (e) { return false; }
    }
    if (READONLY[key]) return false;
    cache[key] = text;
    pending[key] = true;
    if (timers[key]) clearTimeout(timers[key]);
    timers[key] = setTimeout(function () { flush(key); }, 150);
    return true;
  }

  function remove(key) {
    if (!isServerKey(key)) { try { w.localStorage.removeItem(key); } catch (e) { /* ignore */ } }
  }

  function flushAll() {
    return Promise.all(Object.keys(pending).map(function (k) { return flush(k); }));
  }

  // ---- background sync (only while a person is logged in)
  function poll() {
    if (!state.user || document.hidden) return;
    api('/store/versions').then(function (j) {
      if (!j.ok) {
        if (j.status === 401 && state.user) { state.user = null; notify('login', 'सेसन समाप्त भयो। फेरि लगइन गर्नुहोस्।'); }
        return;
      }
      var changed = [];
      Object.keys(j.versions || {}).forEach(function (k) {
        if (pending[k] || timers[k]) return;
        if (versions[k] !== j.versions[k]) changed.push(k);
      });
      return Promise.all(changed.map(function (k) {
        return api('/store/' + k).then(function (r) {
          if (!r.ok || pending[k]) return;
          cache[k] = r.value; versions[k] = r.version; syncedAt[k] = r.time;
          notify('remote', k);
        });
      }));
    });
  }

  function activity() { lastActivity = Date.now(); }
  ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'].forEach(function (ev) {
    w.addEventListener(ev, activity, true);
  });

  function startSync(ms) {
    setInterval(poll, ms || 4000);
    // keep the server session alive while the person is really working
    setInterval(function () {
      if (!state.user) return;
      if (lastActivity > lastPing && Date.now() - lastActivity < 5 * 60 * 1000) {
        lastPing = Date.now();
        api('/auth/ping', 'POST', {});
      }
    }, 60000);
  }

  w.addEventListener('beforeunload', function () {
    // try to push anything that is still waiting
    Object.keys(pending).forEach(function (k) {
      try {
        var v = JSON.parse(cache[k]);
        fetch('/api/store/' + k, {
          method: 'PUT', keepalive: true, credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'BPStore' },
          body: JSON.stringify({ value: v, since: syncedAt[k] || 0 })
        });
      } catch (e) { /* ignore */ }
    });
  });

  w.BPStore = {
    boot: boot, get: get, set: set, remove: remove, api: api, flush: flush, flushAll: flushAll,
    startSync: startSync, state: state, isServerKey: isServerKey,
    on: function (fn) { listeners.push(fn); },
    reload: function () { return boot(); },
    user: function () { return state.user; }
  };
})(window);
