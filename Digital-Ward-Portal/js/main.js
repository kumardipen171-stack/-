/* विष्णुपुर गाउँपालिका, वडा नं. ७ — सार्वजनिक वेबसाइटको JavaScript
 * (store.js पछि लोड हुन्छ; डाटा सर्भरबाट आउँछ) */
const $ = id => document.getElementById(id);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));
const GR = ['#1d4f9c,#2a7bd6', '#0e5a4a,#2aa17f', '#7a2236,#CC1424', '#4a2c7a,#7b5cc4'];
const SVC0 = [["🪪", "नागरिकता सिफारिस", "फोटो, जन्मदर्ता/बाबुआमाको नागरिकता"], ["👪", "नाता प्रमाणित", "सम्बन्ध खुल्ने कागज, नागरिकता प्रतिलिपि"], ["👶", "जन्म दर्ता", "अस्पतालको प्रमाणपत्र, बाबुआमाको नागरिकता"], ["🕊️", "मृत्यु दर्ता", "मृतकको नागरिकता, सूचकको नागरिकता"], ["💍", "विवाह दर्ता", "दुवैको नागरिकता, फोटो, साक्षी"], ["📄", "सम्बन्ध विच्छेद दर्ता", "अदालतको फैसला, नागरिकता"], ["🚚", "बसाइँसराइ सिफारिस", "नागरिकता, पुरानो ठेगानाको प्रमाण"], ["🏡", "घर जग्गा नामसारी", "लालपुर्जा, नागरिकता, तिरो रसिद"], ["✅", "चारित्रिक प्रमाणित", "नागरिकता प्रतिलिपि, फोटो"], ["🤝", "आर्थिक अवस्था सिफारिस", "नागरिकता, आम्दानीको विवरण"], ["🛣️", "बाटो/घर कायम सिफारिस", "जग्गाधनी प्रमाण, नक्सा"], ["📝", "अन्य सिफारिस", "आवश्यकता विवरणमा लेख्नुहोस्"]];

const DEF = {
    videos: [],
    budget: [],
    logo: "",
    banner: "",
    slides: [],
    notices: [],
    news: [],
    hl: [],
    pubs: [],
    gal: [],
    team: [],
    svc: SVC0.map(s => ({
        i: s[0],
        n: s[1],
        d: s[2]
    })),
    contact: {
        addr: "विष्णुपुर गाउँपालिका, वडा नं. ७",
        email: "info@bishnupurmun.gov.np",
        phone: "",
        hw: "सोमबार - शुक्रबार (९:०० - ४:००)",
        hs: "सोमबार - शुक्रबार (९:०० - ५:००)"
    },
    popup: {
        on: false,
        img: "",
        t: "",
        d: "",
        link: "",
        freq: "always"
    }
};
const NEW = {
    videos: {
        t: "",
        u: ""
    },
    budget: {
        t: "",
        d: "",
        file: null
    },
    slides: {
        t: '',
        d: '',
        img: ''
    },
    notices: {
        t: '',
        d: '',
        file: null
    },
    news: {
        t: '',
        d: '',
        file: null
    },
    hl: {
        t: '',
        d: ''
    },
    pubs: {
        t: '',
        file: null
    },
    gal: {
        t: '',
        imgs: []
    },
    team: {
        n: '',
        r: '',
        p: '',
        e: '',
        img: ''
    },
    svc: {
        i: '📝',
        n: '',
        d: ''
    }
};
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- content store (सर्भरमा सुरक्षित — js/store.js) ---------- */
let C = load();
let CUR = 0;
let MEM = [];
const NREL = ['बुबा', 'आमा', 'श्रीमान्', 'श्रीमती', 'छोरा', 'छोरी', 'दाजु', 'भाइ', 'दिदी', 'बहिनी', 'हजुरबुबा', 'हजुरआमा', 'काका', 'काकी', 'ससुरा', 'सासु', 'अन्य'];
const nBlank = () => ({ n: '', rel: NREL[0], ph: '', photo: null, czf: null, czb: null });
let NATA = [nBlank()];
let DOCF = {};
let EXTRA = [];
let SECF = {};
const SVC_FORM = {
    'नागरिकता सिफारिस': { fields: [['purpose', 'सिफारिसको उद्देश्य / कारण *'], ['father', 'बाबुको नाम *'], ['mother', 'आमाको नाम *']], docs: ['आवेदकको पासपोर्ट साइजको फोटो *', 'बाबु वा आमाको नागरिकता प्रतिलिपि *', 'जन्मदर्ता / शैक्षिक प्रमाणपत्र (यदि भए)', 'विवाहित महिलाको हकमा विवाह दर्ता / पतिको नागरिकता प्रतिलिपि (यदि भए)', 'बसोबास खुल्ने कागज (घर जग्गा धनी पुर्जा / भाडा सम्झौता) (यदि भए)'] },
    'चारित्रिक प्रमाणित': { fields: [['purpose', 'प्रमाणित गर्नुपर्ने उद्देश्य *'], ['father', 'बाबुको नाम']], docs: ['आवेदकको पासपोर्ट साइजको फोटो *', 'शैक्षिक प्रमाणपत्र / परिचय खुल्ने कागज (यदि भए)', 'बसोबास खुल्ने कागज (यदि भए)'] },
    'आर्थिक अवस्था सिफारिस': { fields: [['purpose', 'सिफारिसको उद्देश्य *'], ['occ', 'पेशा / आम्दानीको स्रोत *'], ['income', 'वार्षिक अनुमानित आम्दानी (रु.)']], docs: ['आम्दानीको स्रोत खुल्ने प्रमाण (भाडा सम्झौता, कर चुक्ता, पेशा/व्यवसाय दर्ता आदि) *', 'आवेदकको पासपोर्ट साइजको फोटो *', 'परिवार विवरण (यदि भए)', 'विद्यालय/कलेज भर्ना प्रमाण वा उद्देश्य खुल्ने कागज (यदि भए)'] },
    'बाटो/घर कायम सिफारिस': { fields: [['place', 'घर / बाटो रहेको स्थान (टोल/ठाउँ) *'], ['kitta', 'कित्ता नं. *'], ['purpose', 'कायम गर्नुपर्ने कारण']], docs: ['जग्गाधनी प्रमाणपुर्जा / लालपुर्जा *', 'नक्सा / ट्रेस (यदि भए)', 'तिरो रसिद (यदि भए)', 'चार किल्ला खुल्ने कागज (यदि भए)'] },
    'अन्य सिफारिस': { fields: [['purpose', 'सिफारिसको विषय / उद्देश्य *']], docs: ['सम्बन्धित कागजात (यदि भए)'] },
    'नाता प्रमाणित': { fields: [], docs: ['सम्बन्ध खुल्ने कागज (परिवार विवरण / जन्मदर्ता) *', 'वंशावली / मृत्यु दर्ता प्रमाणपत्र (मृतकसँगको नाता भए) (यदि भए)'] },
    'जन्म दर्ता': { fields: [['child', 'बच्चाको नाम *'], ['bdate', 'जन्म मिति (वि.सं.) *'], ['bplace', 'जन्मस्थान / अस्पताल']], docs: ['अस्पताल/घरमा जन्मेको प्रमाणपत्र *', 'बाबु र आमा दुवैको नागरिकता प्रतिलिपि *', 'बाबु आमाको विवाह दर्ता प्रमाणपत्र (यदि भए)', 'खोपको कार्ड (यदि भए)'] },
    'मृत्यु दर्ता': { fields: [['dname', 'मृतकको नाम *'], ['ddate', 'मृत्यु मिति (वि.सं.) *'], ['dcause', 'मृत्युको कारण / स्थान']], docs: ['मृतकको नागरिकता प्रतिलिपि *', 'सूचकको नागरिकता प्रतिलिपि *', 'चिकित्सकको प्रमाणपत्र (यदि भए)', 'मृतकसँगको नाता खुल्ने कागज (यदि भए)'] },
    'विवाह दर्ता': { fields: [['spouse', 'पति / पत्नीको नाम *'], ['sdob', 'पति / पत्नीको जन्म मिति (वि.सं.)'], ['vdate', 'विवाह मिति (वि.सं.) *']], docs: ['दुवै जनाको नागरिकता प्रतिलिपि *', 'दुवै जनाको पासपोर्ट साइजको फोटो *', 'साक्षीहरूको नागरिकता प्रतिलिपि *', 'दुवै जनाको जन्म दर्ता वा शैक्षिक प्रमाणपत्र (यदि भए)'] },
    'सम्बन्ध विच्छेद दर्ता': { fields: [['court', 'अदालतको नाम / मुद्दा नं. *']], docs: ['अदालतको फैसला / प्रमाणपत्र *', 'दुवै जनाको नागरिकता प्रतिलिपि *', 'विवाह दर्ता प्रमाणपत्र (यदि भए)'] },
    'बसाइँसराइ सिफारिस': { fields: [['oldaddr', 'पुरानो ठेगाना *'], ['newaddr', 'नयाँ ठेगाना *']], docs: ['पुरानो ठेगानाको प्रमाण (मतदाता नामावली / कर रसिद) *', 'नयाँ ठेगानाको बसोबास खुल्ने कागज (घर भाडा सम्झौता / जग्गा धनी पुर्जा) *', 'परिवारका सदस्यको नागरिकता / जन्म दर्ता (सँगै जाने भए)'] },
    'घर जग्गा नामसारी': { fields: [['lalpurja', 'लालपुर्जा नं. *'], ['kitta', 'कित्ता नं. *'], ['area', 'क्षेत्रफल *'], ['fromname', 'हालको धनीको नाम *'], ['toname', 'नामसारी हुने व्यक्तिको नाम *']], docs: ['लालपुर्जाको प्रतिलिपि *', 'हालको धनी र नामसारी हुने दुवैको नागरिकता प्रतिलिपि *', 'तिरो रसिद (यदि भए)', 'मृत्यु दर्ता / नाता प्रमाणित (हक छाडेको वा मृतकको नाममा भए) (यदि भए)', 'नापी नक्सा / ट्रेस (यदि भए)'] },
    'सामाजिक सुरक्षा': { fields: [['ss', 'भत्ताको प्रकार *', 'select', ['ज्येष्ठ नागरिक', 'एकल महिला', 'अपाङ्गता भएका व्यक्ति', 'दलित', 'लोपोन्मुख आदिवासी जनजाति', 'गर्भवती / सुत्केरी', 'अन्य']]], docs: ['बैंक खाताको विवरण / पासबुक *', 'आवेदकको पासपोर्ट साइजको फोटो *', 'उमेर खुल्ने कागज (जन्म दर्ता / नागरिकता) *', 'अपाङ्गता परिचयपत्र (अपाङ्गता भत्ता भए)', 'पति मृत्यु दर्ता / सम्बन्ध विच्छेद प्रमाण (एकल महिला भए)'] }
};
const DEF_DOC = 'आवेदकको नागरिकता प्रतिलिपि (अगाडि-पछाडि) *';
function load() {
    try {
        const s = JSON.parse(BPStore.get('bp_content') || 'null');
        if (s)
            return Object.assign(clone(DEF), s)
    } catch (e) {}
    return clone(DEF)
}
function persist() {
    /* लगइन नगरेको आगन्तुकको परिवर्तन सर्भरमा जाँदैन */
    if (!BPStore.state.user)
        return true;
    BPStore.set('bp_content', JSON.stringify(C));
    return true
}

const LOGO_SVG = '';
const avatarSVG = n => {
    const ch = E(String(n || '?').trim().charAt(0))
      , hue = [...String(n || '')].reduce( (a, c) => a + c.charCodeAt(0), 0) % 360;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="hsl(${hue},55%,50%)"/><text x="50" y="64" text-anchor="middle" font-size="46" font-weight="700" fill="#fff" font-family="Noto Sans Devanagari,sans-serif">${ch}</text></svg>`
}
;
const svgURL = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
/* ---------- public rendering ---------- */
let si = 0
  , ni = 0;
const bgOf = (i, s) => s.img ? `url('${s.img}') center/cover` : `linear-gradient(120deg,${GR[i % GR.length]})`;
function renderSlides(keep=0) {
    $('sps').innerHTML = C.slides.map( (s, i) => `<div class="sp" style="background:${bgOf(i, s)}">${s.img ? '' : 'फोटो यहाँ राख्नुहोस्'}</div>`).join('');
    go(keep);
}
function go(i) {
    const n = C.slides.length;
    if (!n) {
        si = 0;
        $('sh').textContent = '';
        $('sd').textContent = '';
        return
    }
    si = ((i % n) + n) % n;
    document.querySelectorAll('.sp').forEach( (e, k) => e.classList.toggle('on', k === si));
    $('sh').textContent = C.slides[si].t;
    $('sd').textContent = C.slides[si].d;
}
function openNotice(e) {
    e.preventDefault();
    const n = C.notices[window.curNi || 0];
    if (!openItem(n))
        window.open(location.href.split('#')[0] + '#suchana', '_blank');
    return false;
}
function tick() {
    const pl = C.notices.map((x, i) => i).filter(i => C.notices[i].st !== 'ड्राफ्ट');
    const n = pl.length;
    if (!n) {
        $('ti').textContent = '';
        $('ns').textContent = '';
        return
    }
    ni = ni % n;
    window.curNi = pl[ni];
    $('ti').textContent = C.notices[pl[ni]].t;
    $('ns').textContent = C.notices[pl[ni]].t;
    ni = (ni + 1) % n;
}
const FLAG = "/images/flag.gif";
document.getElementById('flagImg').src = FLAG;
const TILES = [["📊", "ड्यासबोर्ड", "#dash"], ["👶", "व्यक्तिगत घटना दर्ता", "https://public.donidcr.gov.np/BirthRegistrationMain/BirthRegistrationMain?p=ob%2BACF2rxqibas5x2EjHVA%3D%3D"], ["📝", "अनलाइन घटना दर्ता (निवेदन)", "#apply"]];
function openDashTab() {
    const u = '/admin/dashboard.html';
    const w = window.open(u, '_blank');
    if (!w) {
        location.href = u
    }
}
function tile(i) {
    const t = TILES[i];
    if (t[2] === '#apply') {
        pk(null);
        return
    }
    if (t[2] === '#dash') {
        openDashTab();
        return
    }
    if (/^https?:\/\//.test(t[2])) {
        const w = window.open(t[2], '_blank');
        if (w) {
            try {
                w.opener = null
            } catch (e) {}
        } else
            location.href = t[2];
        return
    }
    let k = C.svc.findIndex(s => s.n === t[2]);
    if (k < 0) {
        C.svc.push({
            i: t[0],
            n: t[2],
            d: ''
        });
        k = C.svc.length - 1;
        persist();
        renderSvc()
    }
    pk(k);
}
function renderSvc() {
    $('sv').innerHTML = TILES.map( (t, i) => `<button onclick="tile(${i})"><i>${t[0].startsWith('data:') ? `<img src="${t[0]}" alt="नेपालको झण्डा" style="height:56px;width:auto">` : t[0]}</i><b>${E(t[1])}</b></button>`).join('');
                    ssToggle();
    $('sld').innerHTML = '<h3 class="ed-h">नेतृत्व</h3>' + C.team.slice(0, 3).map(m => `<div class="ldr"><div class="lp">${m.img ? `<img src="${m.img}" alt="">` : '👤'}</div><div><b>${E(m.n)}</b><small>${E(m.r)}</small>${m.p ? `<small>📞 ${E(m.p)}</small>` : ''}</div></div>`).join('');
}
            function renderTeam() {
    $('tm').innerHTML = C.team.map(m => `<div><div class="ph"><img src="${m.img || svgURL(avatarSVG(m.n))}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></div><b>${E(m.n)}</b><span>${E(m.r)}</span>${m.p ? `<span>📞 ${E(m.p)}</span>` : ''}${m.e ? `<span>✉ ${E(m.e)}</span>` : ''}</div>`).join('');
}
function renderHL() {
    $('hlg').innerHTML = C.hl.map(h => `<a href="#hl"><b>${E(h.t)}</b><br><small>${E(h.d)}</small></a>`).join('')
}
const dlSpan = (key, i) => C[key][i].file ? `<span class="dl" onclick="dlf(event,'${key}',${i})">⬇ डाउनलोड</span>` : '';
function blobOf(f) {
    const m = String(f.data).match(/^data:([^;,]*)(;base64)?,(.*)$/s);
    if (!m) return null;
    const bin = m[2] ? atob(m[3]) : decodeURIComponent(m[3]);
    const u8 = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
    let type = m[1] || 'application/octet-stream';
    if (/\.pdf$/i.test(f.name || '') && type === 'application/octet-stream') type = 'application/pdf';
    return {url: URL.createObjectURL(new Blob([u8], {type})), type};
}
let FV_URLS = [];
function closeFV() {
    const o = $('fvw');
    if (o) o.remove();
    FV_URLS.forEach(u => URL.revokeObjectURL(u));
    FV_URLS = [];
    document.body.style.overflow = '';
}
addEventListener('keydown', e => { if (e.key === 'Escape') closeFV() });
function openViewer(title, date, files) {
    closeFV();
    let body = '';
    files = (files || []).filter(f => f && f.data);
    if (!files.length) return false;
    files.forEach((f, idx) => {
        let b;
        try { b = blobOf(f) } catch (err) { b = null }
        if (!b) return;
        FV_URLS.push(b.url);
        const nm = E(f.name || (title || 'file'));
        if (b.type.indexOf('image/') === 0) {
            body += `<img class="fi2" src="${b.url}" alt="${E(title || '')}">`;
        } else if (b.type === 'application/pdf') {
            body += `<iframe src="${b.url}#view=FitH" title="${nm}"></iframe>`;
        } else {
            body += `<p><a href="${b.url}" download="${nm}" style="color:var(--th)">${nm}</a></p>`;
        }
    });
    if (!body) return false;
    const o = document.createElement('div');
    o.id = 'fvw';
    o.innerHTML = `<div class="fb" role="dialog" aria-modal="true"><button class="fx" aria-label="बन्द गर्नुहोस्">×</button><h2>${E(title || '')}</h2>${date ? `<div class="fd">${E(date)}</div>` : ''}${body}</div>`;
    o.addEventListener('click', e => {
        if (e.target === o || e.target.classList.contains('fx')) closeFV();
    });
    document.body.appendChild(o);
    document.body.style.overflow = 'hidden';
    o.scrollTop = 0;
    return true;
}
function openItem(it) {
    if (!it) return false;
    const files = [];
    if (it.file) files.push(it.file);
    if (it.img) files.push({data: it.img, name: (it.t || 'image')});
    return files.length ? openViewer(it.t, it.d, files) : false;
}
function openFile(f, title, date) {
    if (!f || !f.data) return false;
    return openViewer(title || f.name || '', date || '', [f]);
}
function pubOpen(e, i) {
    e.preventDefault();
    openItem(C.pubs[i]);
    return false
}
function blobURL(f) {
    const m = String(f.data).match(/^data:([^;,]*)(;base64)?,(.*)$/s);
    const bin = m[2] ? atob(m[3]) : decodeURIComponent(m[3]);
    const u8 = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++)
        u8[k] = bin.charCodeAt(k);
    return URL.createObjectURL(new Blob([u8],{
        type: m[1] || 'application/octet-stream'
    }));
}
function cardOpen(key, i) {
    openItem(C[key][i]);
}
function cardGrid(key, icon, empty) {
    const L = C[key] || [];
    return L.map( (n, i) => {
        if (n.st === 'ड्राफ्ट') return '';
        const k = n.file || n.img;
        return `<div class="cd${k ? ' k' : ''}"${k ? ` onclick="cardOpen('${key}',${i})"` : ''}><div class="ph2"${n.img ? ` style="background-image:url('${n.img}')"` : ''}>${n.img ? '' : icon}</div><p><b>${E(n.t)}</b>${n.d ? `<small>${E(n.d)}</small>` : ''}${dlSpan(key, i)}</p></div>`
    }
    ).join('') || `<p class="ed-empty">${empty}</p>`;
}
function renderNews() {
    $('nw').innerHTML = cardGrid('news', '📰', 'अहिले कुनै समाचार छैन।')
}
function renderNotices() {
    $('sl').innerHTML = cardGrid('notices', '🔔', 'अहिले कुनै सूचना छैन।')
}
function renderPub() {
    $('pb').innerHTML = C.pubs.map( (p, i) => `<a href="#pub" onclick="return pubOpen(event,${i})"><div class="im">📘</div><div><b>${E(p.t)}</b>${p.file ? '<br><small>फाइल खोल्नुहोस्</small>' : ''}</div></a>`).join('')
}
function renderGal() {
    const cards = [];
    C.gal.forEach(g => {
        if (g.imgs.length)
            g.imgs.forEach(s => cards.push(`<div class="cd k" onclick="openFile({data:this.dataset.s})" data-s="${E(s)}"><div class="ph2" style="background-image:url('${s}')"></div><p><b>${E(g.t)}</b></p></div>`));
        else
            cards.push(`<div class="cd"><div class="ph2">🖼️</div><p><b>${E(g.t)}</b><small>(0 फोटोहरू)</small></p></div>`);
    }
    );
    $('gl').innerHTML = cards.join('') || '<p class="ed-empty">अहिले कुनै फोटो छैन।</p>';
}
function renderContact() {
    const c = C.contact;
    $('fa').textContent = c.addr;
    $('cf').innerHTML = `<span>📍 ${E(c.addr)}</span><span>✉ ${E(c.email)}</span><span>📞 ${E(c.phone)}</span>`;
    $('hrs').innerHTML = `<h3>कार्यालय समय</h3><h4>जाडो (कात्तिक १६ देखि माघ १५)</h4>${E(c.hw)} बजे<h4>गर्मी (माघ १६ देखि कात्तिक १५)</h4>${E(c.hs)} बजे`;
}
const ytId = u => {
    const m = String(u).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/);
    return m ? m[1] : ''
}
;
function renderVideos() {
    $('vl').innerHTML = C.videos.map( (v, i) => {
        const id = ytId(v.u)
          , ok = id || /^https?:\/\//.test(v.u || '');
        return `<div class="cd${ok ? ' k' : ''}"${ok ? ` onclick="playVid(${i})"` : ''}><div class="ph2 ${id ? ' vp' : ''}"${id ? ` style="background-image:url('https://img.youtube.com/vi/${id}/hqdefault.jpg')"` : ''}>${id ? '' : '🎬'}</div><p><b>${E(v.t)}</b></p></div>`
    }
    ).join('') || '<p class="ed-empty">अहिले कुनै भिडियो छैन।</p>';
}
function playVid(i) {
    const v = C.videos[i];
    if (!v)
        return;
    const id = ytId(v.u);
    if (!id) {
        if (/^https?:\/\//.test(v.u || ''))
            window.open(v.u, '_blank', 'noopener');
        return
    }
    closeVid();
    const o = document.createElement('div');
    o.id = 'vmod';
    o.innerHTML = `<div class="vb"><button aria-label="बन्द गर्नुहोस्">X</button><div class="vf"><iframe src="https://www.youtube.com/embed/${id}?autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="${E(v.t)}"></iframe></div></div>`;
    o.addEventListener('click', e => {
        if (e.target === o || e.target.tagName === 'BUTTON')
            closeVid()
    }
    );
    document.body.appendChild(o);
}
function closeVid() {
    const m = $('vmod');
    if (m)
        m.remove()
}
addEventListener('keydown', e => {
    if (e.key === 'Escape')
        closeVid()
}
);
function renderBudget() {
    $('bl').innerHTML = cardGrid('budget', '💰', 'अहिले कुनै विवरण छैन।')
}
function renderDesign() {
    const oi = $('ofcimg');
    if (oi && C.office) {
        oi.src = C.office;
        oi.style.display = ''
    }
    const lg = $('logo');
    if (C.logo) {
        lg.src = C.logo;
        lg.style.display = 'block'
    } else {
        lg.removeAttribute('src');
        lg.style.display = 'none'
    }
    const bn = $('banner');
    bn.textContent = '';
    if (C.banner) {
        const im = document.createElement('img');
        im.alt = '';
        im.src = C.banner;
        im.style.cssText = 'display:block;width:100%;height:auto;max-height:340px;object-fit:cover;object-position:center 25%';
        bn.appendChild(im)
    }
    bn.style.display = C.banner ? 'block' : 'none';
}
function renderAll() {
    renderSlides(0);
    tick();
    renderSvc();
    renderTeam();
    renderHL();
    renderNews();
    renderNotices();
    renderPub();
    renderGal();
    renderContact();
    renderBudget();
    renderVideos();
    renderDesign()
}
const RF = {
    design: renderDesign,
    videos: renderVideos,
    budget: renderBudget,
    slides: () => renderSlides(si),
    notices: () => {
        renderNotices();
        tick()
    }
    ,
    news: renderNews,
    hl: renderHL,
    pubs: renderPub,
    gal: renderGal,
    team: renderTeam,
    svc: renderSvc,
    contact: renderContact
};
const refresh = k => {
    RF[k] && RF[k]()
}
;

function dlf(e, key, i) {
    const f = C[key][i].file;
    if (!f)
        return;
    e.preventDefault();
    e.stopPropagation();
    const a = document.createElement('a');
    a.href = f.data;
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
}

/* ---------- public actions ---------- */
function docList(s) {
    if (Array.isArray(s.docs)) return s.docs.filter(d => d && String(d.t || '').trim()).map(d => String(d.t).trim().replace(/\s*\*$/, '') + (d.r ? ' *' : ''));
    const cfg = SVC_FORM[s.n];
    if (cfg) return [DEF_DOC].concat(cfg.docs);
    const extra = String(s.d || '').split(/[,،\n]+/).map(x => x.trim()).filter(Boolean).map(x => x.endsWith('*') ? x : x + ' *');
    return [DEF_DOC].concat(extra.length ? extra : ['सम्बन्धित कागजात (यदि भए)'])
}
function fileOf(f) {
    return new Promise(res => {
        if (!f) return res(null);
        const r = new FileReader();
        if (f.type.startsWith('image/')) {
            r.onload = () => {
                const im = new Image();
                im.onload = () => {
                    const k = Math.min(1, 1100 / Math.max(im.width, im.height));
                    const c = document.createElement('canvas');
                    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
                    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
                    res({ name: f.name, data: c.toDataURL('image/jpeg', 0.75) })
                };
                im.onerror = () => res(null);
                im.src = r.result
            };
            r.readAsDataURL(f)
        } else {
            if (f.size > 1.5e6) { alert('PDF फाइल १.५ MB भन्दा सानो हुनुपर्छ।'); return res(null) }
            r.onload = () => res({ name: f.name, data: r.result });
            r.readAsDataURL(f)
        }
    })
}
function pk(i) {
    const h = '#apply' + (i == null ? '' : ':' + i);
    if (location.hash === h) route(); else location.hash = h;
    scrollTo(0, 0)
}
function ssToggle() { renderForm() }
function readVals() {
    const box = $('fmBox'), o = {};
    if (!box) return o;
    box.querySelectorAll('input[id],select[id],textarea[id]').forEach(el => {
        if (el.type === 'file') return;
        o[el.id] = el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value
    });
    return o
}
function chgSvc(v) { CUR = +v; DOCF = {}; SECF = {}; EXTRA = []; MEM = []; NATA = [nBlank()]; renderForm(true) }
function nataAdd() { NATA.push(nBlank()); nataRender() }
function nataDel(i) { NATA.splice(i, 1); if (!NATA.length) NATA = [nBlank()]; nataRender() }
function nataFile(i, k, inp) { fileOf(inp.files[0]).then(x => { if (x) NATA[i][k] = x; else inp.value = ''; nataRender() }) }
function nataRender() {
    const el = $('natas');
    if (!el) return;
    const fl = (i, k, label) => `<div style="flex:1;min-width:210px"><small>${label} *</small><br><input type="file" accept="image/*,application/pdf" onchange="nataFile(${i},'${k}',this)"><br><small>${NATA[i][k] ? '✔ ' + E(NATA[i][k].name) : ''}</small></div>`;
    el.innerHTML = NATA.map((m, i) => `<div style="border:1px dashed var(--bd);padding:12px;border-radius:10px;margin:10px 0"><div style="display:flex;justify-content:space-between;align-items:center"><b>व्यक्ति ${i + 1}</b>${NATA.length > 1 ? `<button type="button" class="btn-s" onclick="nataDel(${i})">हटाउनुहोस्</button>` : ''}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0"><div style="flex:2;min-width:180px"><small>नाता प्रमाणित गर्नुपर्ने व्यक्तिको नाम *</small><input value="${E(m.n)}" oninput="NATA[${i}].n=this.value" placeholder="पूरा नाम"></div>
    <div style="flex:1;min-width:150px"><small>निवेदकसँगको नाता *</small><select onchange="NATA[${i}].rel=this.value">${NREL.map(o => `<option${o === m.rel ? ' selected' : ''}>${o}</option>`).join('')}</select></div>
    <div style="flex:1;min-width:150px"><small>मोबाइल नं.</small><input inputmode="tel" value="${E(m.ph)}" oninput="NATA[${i}].ph=this.value"></div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">${fl(i, 'photo', 'पासपोर्ट साइज फोटो')}${fl(i, 'czf', 'नागरिकताको प्रतिलिपि (अगाडि)')}${fl(i, 'czb', 'नागरिकताको प्रतिलिपि (पछाडि)')}</div></div>`).join('')
}
function docPick(i, inp) {
    fileOf(inp.files[0]).then(x => { if (x) DOCF[i] = x; else inp.value = ''; renderForm(true) })
}
function exAdd() { EXTRA.push({ l: '', f: null }); exRender() }
function exDel(i) { EXTRA.splice(i, 1); exRender() }
function exFile(i, inp) { fileOf(inp.files[0]).then(x => { if (x) EXTRA[i].f = x; else inp.value = ''; exRender() }) }
function exRender() {
    const el = $('extras');
    if (!el) return;
    el.innerHTML = EXTRA.map((m, i) => `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0"><input placeholder="${TX('exName')}" value="${E(m.l)}" oninput="EXTRA[${i}].l=this.value" style="flex:1;min-width:180px"><input type="file" accept="image/*,application/pdf" onchange="exFile(${i},this)"><small>${m.f ? '✔ ' + E(m.f.name) : ''}</small><button type="button" class="btn-s" onclick="exDel(${i})">हटाउनुहोस्</button></div>`).join('')
}
function memAdd() { MEM.push({ n: '', rel: '', cz: '', file: null }); memRender() }
function memFile(i, inp) { fileOf(inp.files[0]).then(x => { MEM[i].file = x; memRender() }) }
function memRender() {
    const el = $('mems');
    if (!el) return;
    el.innerHTML = MEM.map((m, i) => `<div style="border:1px dashed var(--bd);padding:10px;border-radius:10px;margin:8px 0;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input placeholder="${TX('memName')}" value="${E(m.n)}" oninput="MEM[${i}].n=this.value" style="flex:1;min-width:150px"><input placeholder="${TX('memRel')}" value="${E(m.rel)}" oninput="MEM[${i}].rel=this.value" style="flex:1;min-width:130px"><input placeholder="${TX('memCz')}" value="${E(m.cz)}" oninput="MEM[${i}].cz=this.value" style="flex:1;min-width:130px"><input type="file" accept="image/*,application/pdf" onchange="memFile(${i},this)"><small>${m.file ? '✔ ' + E(m.file.name) : ''}</small><button type="button" class="btn-s" onclick="MEM.splice(${i},1);memRender()">${TX('memDel')}</button></div>`).join('') || '<small style="color:var(--mu)">' + TX('memNone') + '</small>'
}
function tplText(name, n) {
    return 'श्री सम्बन्धित कार्यालय / शाखा ज्यू,\n' +
        'विषय: ' + name + ' सम्बन्धमा सिफारिस।\n\n' +
        'यस वडा कार्यालयमा प्राप्त निवेदन अनुसार, निवेदक ' + (n || '[नाम]') + ' यस वडाको स्थायी बासिन्दा भएको र तपसिलमा उल्लेखित विवरण सत्य भएको व्यहोरा प्रमाणित गरी यो सिफारिस गरिन्छ।\n' +
        'उक्त कार्यका लागि आवश्यक कारबाही गरिदिनुहुन अनुरोध छ।\n\n' +
        'वडा सचिव / वडा अध्यक्ष'
}
const FF_DEF = [
    { k: 'n', l: 'पूरा नाम (नेपालीमा मात्र)', r: 1, on: 1, lock: 1 }, { k: 'ph', l: 'मोबाइल नं.', r: 1, on: 1 },
    { k: 'cz', l: 'नागरिकता नं.', r: 1, on: 1 }, { k: 'cz2', l: 'नागरिकता जारी जिल्ला / मिति', r: 0, on: 1 },
    { k: 'dob', l: 'जन्म मिति (वि.सं.)', r: 0, on: 1 }, { k: 'wd', l: 'वडा नं.', r: 1, on: 1 },
    { k: 'addr', l: 'स्थायी ठेगाना', r: 1, on: 1 }, { k: 'dt', l: 'थप विवरण', r: 0, on: 1 }];
function ffList() {
    const a = Array.isArray(C.ff) && C.ff.length ? C.ff : FF_DEF;
    return a.map(f => Object.assign({}, f, f.k === 'n' ? { on: 1, r: 1, lock: 1 } : { lock: 0 }, String(f.l || '').trim() ? {} : { l: (FF_DEF.find(d => d.k === f.k) || {}).l || 'थप विवरण' }));
}
window.BP_FF = () => clone(ffList());
    window.BP_FFDEF = () => clone(FF_DEF);
(function () {
    const G = ['पुरुष', 'महिला', 'अन्य'];
    const SL = (a, p) => ['---' + p + '---'].concat(a);
    const DIST = 'ताप्लेजुङ,पाँचथर,ईलाम,झापा,सखुवासभा,तेह्रथुम,भोजपुर,धनकुटा,मोरङ,सुनसरी,सोलुखुम्बु,खोटाङ,ओखलढुङ्गा,उदयपुर,सप्तरी,सिराहा,दोलखा,रामेछाप,सिन्धुली,धनुषा,महोत्तरी,सर्लाही,रसुवा,धादिङ,नुवाकोट,काठमाण्डौ,भक्तपुर,ललितपुर,काभ्रेपलान्चोक,सिन्धुपाल्चोक,मकवानपुर,रौतहट,बारा,पर्सा,चितवन,गोरखा,मनाङ्ग,लम्जुङ्ग,कास्की,तनहुँ,स्याङ्जा,गुल्मी,पाल्पा,अर्घाखाँची,नवलपरासी,रुपन्देही,कपिलवस्तु,मुस्ताङ्ग,म्याग्दी,बाग्लुङ,पर्वत,रुकुम,रोल्पा,प्युठान,सल्यान,दाङ,डोल्पा,मुगु,जुम्ला,कालिकोट,हुम्ला,जाजरकोट,दैलेख,सुर्खेत,बाँके,बर्दिया,बाजुरा,अछाम,बझाङ्ग,डोटी,कैलाली,दार्चुला,बैतडी,डडेलधुरा,कन्चनपुर,नखुलेको'.split(',');
    const WARD = Array.from({ length: 32 }, (_, i) => String(i + 1));
    const CASTE = 'नखुलेको,क्षेत्री,ब्राह्मण (पहाडी),मगर,थारू,तामाङ्,नेवार,मुस्लिम,कामी,यादव,राई,गुरुङ,दमाई/ढोली,लिम्बू,ठकुरी,सार्की,तेली,चमार/हरिजन/राम,कोइरी,कुर्मी,सन्यासी,धानुक,मुसहर,दुसध/पासवान/पासी,शेर्पा,सोनार,केवट,ब्राह्मण (तराई),बनियाँ,घर्ति/भुजेल,मल्लाह,कलवार,कुमाल,हजाम/ठाकुर,कानुं,राजवंशी,सुनुवार,सुडी,लोहार,धोबी,माझी,दनुवार,चेपाङ/प्रजा,हलुवाई,राजपूत,मारवाडी,थामी,धिमाल,भोटे,थकाली,माली,डोम,बादी,मेचे,लेप्चा,पुन,दलित अन्य,जनजाती अन्य,अन्य जात/जाती,जात/जाती नखुलेको'.split(',');
    const EDU = 'निरक्षर,साक्षर,अनौपचारिक शिक्षा,प्राथमिक तह,माध्यामिक तह,कक्षा १०  एसएलसी,प्रमाणपत्र,स्नातक,स्नातकोत्तर,विद्यावारिधि,थाहा छैन'.split(',');
    const OCC = 'कृषी,गृहणी,विद्यार्थी,सरकारी सेवा,अन्य सेवा,नोकरी,ब्यापार,इन्जिनियर,डिज़ाइनर,बेरोजगार'.split(',');
    const REL = 'हिन्दू,बौद्ध,ईस्लाम,किराँत,जैन,ईसाई,सिख,बहाई,बोन,प्रकृति,अन्य'.split(',');
    const TONG = 'नेपाली,नेवारी,मैथली,भोजपुरी,अवधी,थारू,उर्दु,राजवँशी,सन्थाली,डोटेली,लिम्बु,राई,तामाङ,गुरुङ्ग,शेर्पा,थामी,भुजेल,बज्जिका,मगर,हिन्दी,अङ्ग्रजी,अन्य,थाहा नभएको'.split(',');
    const nm = (p, t, req) => [[p, t + ' नाम (नेपालीमा)' + (req ? ' *' : ''), 'name3'], [p + '_en', t + ' Name (In English)' + (req ? ' *' : ''), 'name3en']];
    const czn = (p, t) => [[p + '_cz', t + ' नागरिकता नं.'], [p + '_czd', t + ' नागरिकता जारी मिति (वि.सं.)', 'date3'], [p + '_czdi', t + ' नागरिकता जारी जिल्ला', 'select', SL(DIST, 'जिल्ला')], [p + '_fr', t + ' विदेशी हो भने (देश / पासपोर्ट नं. / ठेगाना)']];
    const perm = (p, t) => [[p + '_di', t + ' जिल्ला *', 'select', SL(DIST, 'जिल्ला')], [p + '_mn', t + ' गा.पा./न.पा. *'], [p + '_wd', t + ' वडा नं. *', 'select', SL(WARD, 'वडा')], [p + '_stn', 'Street (नेपालीमा)'], [p + '_ste', 'Street (In English)'], [p + '_hn', 'घर नं. (House No.)'], [p + '_vln', 'टोल/गाउँ (नेपालीमा)'], [p + '_vle', 'Village/Town (In English)']];
    const parent = (p, t, same) => nm(p + 'n', t, 1).concat([[p + '_dob', t + ' जन्म मिति (वि.सं.) *', 'date3'], [p + '_ctry', t + ' देश', 'select', ['नेपाल', 'भारत', 'चीन', 'अन्य']], [p + '_edu', 'शिक्षा (Education) *', 'select', SL(EDU, 'शिक्षा')], [p + '_occ', 'पेशा (Occupation)', 'select', SL(OCC, 'पेशा')], [p + '_rel', 'धर्म (Religion) *', 'select', SL(REL, 'धर्म')], [p + '_tg', 'मातृभाषा (Mother Tongue)', 'select', SL(TONG, 'भाषा')]]);
    const addr = (p, t) => [[p + '_pr', t + ' प्रदेश'], [p + '_di', t + ' जिल्ला'], [p + '_mn', t + ' गा.पा./न.पा.'], [p + '_wd', t + ' वडा नं.'], [p + '_tl', t + ' टोल/गाउँ']];
    const per = (p, t) => [[p + '_n', t + 'को नाम (नेपालीमा) *'], [p + '_cz', t + 'को नागरिकता नं.'], [p + '_dz', t + 'को नागरिकता जारी जिल्ला'], [p + '_nat', t + 'को राष्ट्रियता'], [p + '_edu', t + 'को शैक्षिक योग्यता']];
    const S = {
        'जन्म दर्ता': [['व्यक्तिगत विवरण', nm('child', 'बच्चाको', 1).concat([['bdate', 'जन्म मिति (वि.सं.) *', 'date3'], ['bdate_ad', 'Date of Birth (A.D.)', 'date3'], ['bwhere', 'जन्म स्थान (Birth Site) *', 'select', SL(['अस्पताल', 'घर', 'स्वास्थ्य संस्था', 'अन्य'], 'जन्म स्थान')], ['hosp', 'अस्पतालको नाम (नेपालीमा)'], ['hosp_en', 'Hospital Name (In English)'], ['bhelp', 'जन्म गराउने (Birth Helper) *', 'select', SL(['स्वास्थ्य कर्मी', 'डाक्टर', 'नर्स', 'परम्परागत सुडिनी', 'तालिम प्राप्त सुडिनी', 'परिवार सदस्य', 'अन्य'], 'जन्म गराउने')], ['gen', 'लिङ्ग (Gender) *', 'select', SL(['पुरुष', 'महिला', 'तेश्रो लिंगी'], 'लिङ्ग')], ['caste', 'जात/जाति (Caste) *', 'select', SL(CASTE, 'जात/जाति')], ['btype', 'जन्मको प्रकार (Birth Type) *', 'select', SL(['एकल', 'जुम्ल्याहा', 'तिम्ल्याह वा सो भन्दा बढी'], 'जन्मको प्रकार')], ['wt', 'बच्चाको तौल (Baby Weight)', 'wt'], ['hand', 'Is Handicapped (अपाङ्गता भए चिन्ह लगाउनुहोस्)', 'check'], ['hand_np', 'अपाङ्गताको विवरण (नेपालीमा)'], ['hand_en', 'Disability (In English)']])],
        ['Birth Address (जन्म ठेगाना)', [['bad_np', 'Birth Address (In Nepali) जस्तै: पाटन *'], ['bad_en', 'Birth Address (In English) eg: Patan *']]],
        ['शिशुको जन्मको ठेगाना', [['bfor', 'Is Foreign (विदेशमा जन्मेको भए चिन्ह लगाउनुहोस्)', 'check'], ['bdi', 'जिल्ला (District) *', 'select', SL(DIST, 'जिल्ला')], ['bmn', 'गा.पा./न.पा. (VDC/Municipality) *'], ['bwd', 'वडा नं. (Ward No.) *', 'select', SL(WARD, 'वडा')], ['bfc', 'विदेश भए: देश'], ['bfa', 'विदेश भए: ठेगाना']]],
        ["Parents' Details (आमाबुबाको विवरण)", [['nborn', 'हालसम्म जन्मेका सन्तान सङ्ख्या (हालको सहित) *'], ['nalive', 'हालसम्म जीवित सन्तान सङ्ख्या (हालको सहित) *'], ['mregno', 'विवाह दर्ता नं. (Marriage Registration No.)'], ['mdate', 'विवाह मिति (वि.सं.)', 'date3']]],
        ['GrandFather (हजुरबुबा)', nm('gf', 'हजुरबुबाको').concat(czn('gf', 'हजुरबुबाको'))],
        ['Father (बुबा)', parent('fa', 'बुबाको').concat(czn('fa', 'बुबाको'))],
        ['Father — Permanent Address (बुबाको स्थायी ठेगाना)', perm('fa', 'बुबाको')],
        ['Mother (आमा)', parent('mo', 'आमाको').concat(czn('mo', 'आमाको'))],
        ['Mother — Permanent Address (आमाको स्थायी ठेगाना)', perm('mo', 'आमाको')],
        ["Applicant's Details (सूचकको विवरण)", [['rel', 'नवजात शिशुसँगको नाता (Relation) *', 'select', SL(['हजुरबुबा', 'हजुरआमा', 'बाबु', 'आमा', 'दाजु-भाइ', 'दिदी-बहिनी', 'छोरा', 'छोरी', 'अन्य'], 'नाता')], ['remk', 'Remarks (In English)'], ['remk_np', 'कैफियत (नेपालीमा)']]]],
        'नागरिकता सिफारिस': [['सिफारिसको विवरण', [['purpose', 'सिफारिसको उद्देश्य / कारण *'], ['gen', 'लिङ्ग', 'select', G]]],
        ['जन्म ठेगाना', addr('b', 'जन्म')],
        ['हजुरबुबाको विवरण', per('gf', 'हजुरबुबा')],
        ['बुबाको विवरण', [['father', 'बुबाको नाम (नेपालीमा) *']].concat(per('fa', 'बुबा').slice(1))],
        ['आमाको विवरण', [['mother', 'आमाको नाम (नेपालीमा) *']].concat(per('mo', 'आमा').slice(1))],
        ['स्थायी ठेगाना', addr('pa', 'स्थायी')]],
        'मृत्यु दर्ता': [['मृतकको विवरण', [['dname', 'मृतकको नाम *'], ['ddate', 'मृत्यु मिति (वि.सं.) *'], ['gen', 'लिङ्ग', 'select', G], ['dage', 'मृत्युको उमेर'], ['dcause', 'मृत्युको कारण'], ['dplace', 'मृत्यु भएको स्थान']]],
        ['मृतकको स्थायी ठेगाना', addr('d', 'मृतकको')],
        ['बुबाको विवरण', per('fa', 'बुबा')], ['आमाको विवरण', per('mo', 'आमा')],
        ['पति/पत्नीको विवरण', per('sp', 'पति/पत्नी')],
        ['सूचकसँगको नाता', [['rel', 'मृतकसँग सूचकको नाता']]]],
        'विवाह दर्ता': [['पति / पत्नीको विवरण', [['spouse', 'पति / पत्नीको नाम *'], ['sdob', 'पति / पत्नीको जन्म मिति (वि.सं.)'], ['vdate', 'विवाह मिति (वि.सं.) *'], ['vplace', 'विवाह भएको स्थान']]],
        ['पति / पत्नीको ठेगाना', addr('sp', 'पति/पत्नीको')], ['साक्षीहरू', [['w1', 'साक्षी १ को नाम'], ['w2', 'साक्षी २ को नाम']]]],
        'सम्बन्ध विच्छेद दर्ता': [['सम्बन्ध विच्छेदको विवरण', [['court', 'अदालतको नाम / मुद्दा नं. *'], ['vdate', 'विवाह मिति (वि.सं.)'], ['cdate', 'फैसला मिति (वि.सं.)']]],
        ['अर्को पक्षको विवरण', [['spouse', 'पति / पत्नीको नाम'], ['sdob', 'जन्म मिति (वि.सं.)']].concat(addr('sp', 'अर्को पक्षको'))]],
        'बसाइँसराइ सिफारिस': [['पुरानो ठेगाना', [['oldaddr', 'पुरानो ठेगाना *']].concat(addr('o', 'पुरानो'))],
        ['नयाँ ठेगाना', [['newaddr', 'नयाँ ठेगाना *']].concat(addr('n', 'नयाँ'))],
        ['अन्य विवरण', [['members', 'साथ जाने परिवार सदस्य संख्या'], ['reason', 'बसाइँसराइको कारण']]]]
    };
    Object.keys(S).forEach(k => { if (!SVC_FORM[k]) SVC_FORM[k] = { fields: [], docs: [] }; SVC_FORM[k].secs = S[k]; SVC_FORM[k].fields = [].concat(...S[k].map(x => x[1])) });
    const COMMON = [['सिफारिस पाउने व्यक्तिको विवरण', nm('ap', 'व्यक्तिको', 1).concat([['ap_dob', 'जन्म मिति (वि.सं.) *', 'date3'], ['ap_gen', 'लिङ्ग (Gender) *', 'select', SL(['पुरुष', 'महिला', 'तेश्रो लिंगी'], 'लिङ्ग')], ['ap_caste', 'जात/जाति (Caste)', 'select', SL(CASTE, 'जात/जाति')], ['ap_edu', 'शिक्षा (Education)', 'select', SL(EDU, 'शिक्षा')], ['ap_occ', 'पेशा (Occupation)', 'select', SL(OCC, 'पेशा')], ['ap_rel', 'धर्म (Religion)', 'select', SL(REL, 'धर्म')]])],
        ['स्थायी ठेगाना (Permanent Address)', perm('pa', 'स्थायी')],
        ['GrandFather (हजुरबुबा)', nm('gf', 'हजुरबुबाको').concat(czn('gf', 'हजुरबुबाको'))],
        ['Father (बुबा)', parent('fa', 'बुबाको').concat(czn('fa', 'बुबाको'))],
        ['Mother (आमा)', parent('mo', 'आमाको').concat(czn('mo', 'आमाको'))]];
    const flat = ss => [].concat(...ss.map(x => x[1]));
    Object.keys(SVC_FORM).forEach(k => { const c = SVC_FORM[k]; if (!c.secs) { c.secs = (c.fields.length ? [['सिफारिसको विवरण', c.fields]] : []).concat(COMMON); c.fields = flat(c.secs) } });
    SVC_FORM.__common = { fields: flat(COMMON), secs: COMMON, docs: [] };
    const O = S['जन्म दर्ता'].filter(x => !/^Applicant/.test(x[0]));
    SVC_FORM.__other = { fields: [].concat(...O.map(x => x[1])), secs: O, docs: (SVC_FORM['जन्म दर्ता'] || {}).docs || [] };
})();
const cfgOf0 = n => { if (SVC_FORM[n]) return SVC_FORM[n]; const k = Object.keys(SVC_FORM).find(k => !k.startsWith('__') && (n.includes(k) || k.includes(n))); if (k) return SVC_FORM[k]; return /घटना|दर्ता/.test(n) ? SVC_FORM.__other : SVC_FORM.__common };
const cfgOf = n => { const b = cfgOf0(n), o = C.sf && C.sf[n]; const secs = (Array.isArray(o) ? o : b.secs || []).filter(x => !x[2]).map(x => [x[0], x[1].filter(f => !f[4])]); return Object.assign({}, b, { secs, fields: [].concat(...secs.map(x => x[1])) }) };
const FTX_DEF = { title: 'अनलाइन घटना दर्ता (निवेदन)', tyLbl: 'सिफारिसको प्रकार', memNone: 'कुनै थप व्यक्ति छैन', memName: 'पूरा नाम', memRel: 'नाता (जस्तै: श्रीमती)', memCz: 'नागरिकता नं.', memDel: 'हटाउनुहोस्', exName: 'कागजातको नाम (जस्तै: लालपुर्जा)', nataHead: 'नाता प्रमाणित गर्नुपर्ने व्यक्ति', nataHelp: 'माथि लेखिएको निवेदक (तपाईं) सँग कोसँग नाता प्रमाणित गर्ने हो, उसको विवरण र कागजात राख्नुहोस्। एकभन्दा बढी भए + थिच्नुहोस्।', nataBtn: 'अर्को व्यक्ति थप्नुहोस्', note: '( रातो चिन्ह (*) लगाएका महलहरू अनिवार्य छन्। नेपाली अक्षरहरू नेपाली युनिकोडमा हुनुपर्नेछ। बाबु आमाको नाम नखुलेमा \'नखुलेको\' लेखिदिनुहोला।)', appHead: 'निवेदकको विवरण', docHead: 'संलग्न गर्नुपर्ने कागजात (फोटोकपी)', docHelp: 'फोटो/स्क्यान (JPG, PNG) वा PDF। प्रत्येक फाइल १.५ MB भन्दा सानो हुनुपर्छ।', exBtn: '+ अर्को कागजात थप्नुहोस्', memHead: 'अन्य व्यक्तिहरूको नागरिकता प्रतिलिपि (यदि आवश्यक भए)', memBtn: '+ व्यक्ति थप्नुहोस्', bank: 'बैंकको नाम', ac: 'बैंक खाता नं.', decl: 'माथिको विवरण सत्य हो भनी घोषणा गर्दछु।', send: 'निवेदन पठाउनुहोस्' };
const TX = k => E((C.ftx && C.ftx[k]) || FTX_DEF[k]);
const OFF = k => !!(C.ftx && C.ftx.off && C.ftx.off[k]);
window.BP_FTX = () => Object.assign({}, FTX_DEF);
window.BP_LIVE = n => clone(cfgOf(n).secs);
window.BP_SECS = n => clone(cfgOf0(n).secs || []);
const mkG = vals => (id, label, extra) => `<div class="gr"><label>${String(label).replace(/\*/g, '<b class="rq">*</b>')}</label><div class="gc"><input id="${id}" value="${E(vals[id] || '')}" ${extra || ''}></div></div>`;
const LB = l => E(l).replace(/\*/g, '<b class="rq">*</b>');
const secH = (cfg, vals, fld) => (OFF('note') ? '' : `<div class="gnote" style="grid-column:1/-1">${TX('note')}</div>`) + cfg.secs.map(([t, fs]) => `<div class="gh">${E(t)}</div>` + fs.map(([k, l, ty, o]) => {
        const id = 'f_' + k, V = x => E(vals[x] || ''), I = (n, ph, ml) => `<input id="${id}${n}" value="${V(id + n)}" placeholder="${ph}"${ml ? ' maxlength="' + ml + '"' : ''}>`;
        let c;
        if (ty === 'select') c = `<select id="${id}">${(o || []).map(x => `<option${vals[id] === x ? ' selected' : ''}>${E(x)}</option>`).join('')}</select>`;
        else if (ty === 'name3') c = I(1, 'पहिलो नाम') + I(2, 'बिचको नाम') + I(3, 'थर');
        else if (ty === 'name3en') c = I(1, 'First Name') + I(2, 'Middle Name') + I(3, 'Last Name');
        else if (ty === 'date3') c = I(1, 'YYYY', 4) + I(2, 'MM', 2) + I(3, 'DD', 2);
        else if (ty === 'wt') c = `<input id="${id}" inputmode="decimal" value="${V(id)}"><select id="${id}u">${['ग्राम', 'किलोग्राम'].map(x => `<option${vals[id + 'u'] === x ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
        else if (ty === 'file') c = `<input type="file" id="${id}" accept="image/*,application/pdf,.pdf,.doc,.docx,.xls,.xlsx" onchange="secFile('${id}',this)"><small id="${id}_s" style="display:block;color:var(--mu)">${SECF[id] ? '✔ ' + E(SECF[id].name) : 'PDF / JPG / PNG (१.५ MB भन्दा सानो)'}</small>`;
        else if (ty === 'check') c = `<input type="checkbox" id="${id}" style="width:auto"${vals[id] ? ' checked' : ''}>`;
        else c = `<input id="${id}" value="${V(id)}">`;
        return `<div class="gr"><label>${LB(l)}</label><div class="gc">${c}</div></div>`
    }).join('')).join('');
function secFile(id, inp) {
    const st = document.getElementById(id + '_s');
    fileOf(inp.files[0]).then(x => {
        if (x) { SECF[id] = x; if (st) st.textContent = '✔ ' + x.name }
        else { delete SECF[id]; inp.value = ''; if (st) st.textContent = '' }
    })
}
function renderForm(keep) {
    const box = $('fmBox');
    if (!box) return;
    if (!C.svc.length) { box.innerHTML = '<div class="ok">कुनै सेवा उपलब्ध छैन।</div>'; return }
    if (CUR >= C.svc.length) CUR = 0;
    const vals = keep ? readVals() : {};
    const s = C.svc[CUR], cfg = cfgOf(s.n);
    const docs = OFF('docs') ? [] : docList(s); const gfld = mkG(vals);
    const fld = (id, label, extra) => `<div class="w"><label>${String(label).replace(/\*/g, '<b class="rq">*</b>')}</label><input id="${id}" value="${E(vals[id] || '')}" ${extra || ''}></div>`;
    box.innerHTML = `
    <div class="fm">
        <div class="w"><label>${TX('tyLbl')} <b class="rq">*</b></label><select id="ty" onchange="chgSvc(this.value)">${C.svc.map((x, i) => `<option value="${i}"${i === CUR ? ' selected' : ''}>${E(x.n)}</option>`).join('')}</select></div>
        ${cfg.secs ? secH(cfg, vals, fld) + '<div style="grid-column:1/-1;background:var(--lt);border-left:4px solid var(--th);padding:6px 10px;font-weight:700;margin-top:10px">' + TX('appHead') + '</div>' : ''}${ffList().filter(f => f.on && f.k !== 'dt').map(f => gfld(f.k.startsWith('x') ? 'x_' + f.k : f.k, E(f.l) + (f.r ? ' *' : ''), f.k === 'ph' ? 'inputmode="tel"' : f.k === 'dob' ? 'placeholder="२०XX-XX-XX"' : '')).join('')}
        ${cfg.secs ? '' : cfg.fields.map(([k, l, t, opts]) => t === 'select'
            ? `<div class="w"><label>${LB(l)}</label><select id="f_${k}">${opts.map(o => `<option${vals['f_' + k] === o ? ' selected' : ''}>${o}</option>`).join('')}</select></div>`
            : fld('f_' + k, l)).join('')}
        ${s.n === 'सामाजिक सुरक्षा' ? gfld('bank', TX('bank')) + gfld('ac', TX('ac'), 'inputmode="numeric"') : ''}
        ${ffList().filter(f => f.on && f.k === 'dt').map(f => `<div class="gr"><label>${LB(f.l + (f.r ? ' *' : ''))}</label><div class="gc"><textarea id="dt" rows="2">${E(vals.dt || '')}</textarea></div></div>`).join('')}
    </div>
    ${OFF('docs') ? '' : `<h3 class="ed-h" style="margin-top:18px">${TX('docHead')}</h3>
    <p style="color:var(--mu);font-size:.9rem;margin:4px 0">${TX('docHelp')}</p>
    ${docs.map((d, i) => `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0"><div style="flex:1;min-width:220px">${E(d)}</div><input type="file" accept="image/*,application/pdf" onchange="docPick(${i},this)"><small>${DOCF[i] ? '✔ ' + E(DOCF[i].name) : ''}</small></div>`).join('')}`}
    <div id="extras"></div>
    ${OFF('extra') ? '' : `<button type="button" class="btn-s" onclick="exAdd()">${TX('exBtn')}</button>`}
    ${s.n === 'नाता प्रमाणित' ? `<h3 class="ed-h" style="margin-top:18px">${TX('nataHead')}</h3>
    <p style="color:var(--mu);font-size:.9rem;margin:4px 0">${TX('nataHelp')}</p>
    <div id="natas"></div>
    <button type="button" onclick="nataAdd()" title="अर्को व्यक्ति थप्नुहोस्" style="width:44px;height:44px;border-radius:50%;border:0;background:var(--th);color:#fff;font-size:26px;line-height:1;cursor:pointer">+</button> <small style="color:var(--mu)">${TX('nataBtn')}</small>` : OFF('mem') ? '' : `<h3 class="ed-h" style="margin-top:18px">${TX('memHead')}</h3>
    <div id="mems"></div>
    <button type="button" class="btn-s" onclick="memAdd()">${TX('memBtn')}</button>`}
    
    <label style="display:flex;gap:8px;align-items:center;margin:10px 0"><input type="checkbox" id="decl" style="width:auto"> ${TX('decl')}</label>
    <button class="bp" onclick="sub()">${TX('send')}</button>
    <div id="res"></div>`;
    if (keep && Object.keys(vals).length) {
        Object.keys(vals).forEach(k => { const el = $(k); if (el && el.tagName !== 'SELECT') el.value = vals[k] })
    }
    if ($('applyH')) $('applyH').textContent = (C.ftx && C.ftx.title) || FTX_DEF.title;
    memRender(); nataRender(); exRender()
}
async function sub() {
    const r = $('res');
    const fail = m => { r.innerHTML = `<div class="ok" style="border-left-color:var(--rd)">${m}</div>`; return false };
    const v = id => ($(id) ? $(id).value.trim() : '');
    const s = C.svc[CUR];
    if (!s) return fail('सेवा छान्नुहोस्।');
    const cfg = cfgOf(s.n), isSS = s.n === 'सामाजिक सुरक्षा';
    const FFL = ffList().filter(f => f.on), fid = f => f.k.startsWith('x') ? 'x_' + f.k : f.k;
    for (const f of FFL) if (f.r && !v(fid(f))) return fail(E(f.l) + ' भर्नुहोस्।');
    const phF = FFL.find(f => f.k === 'ph'), phV = $('ph') ? v('ph').replace(/[\s-]/g, '') : '';
    if (phF && (phF.r || phV) && !/^[0-9]{10}$/.test(phV)) return fail('मोबाइल नं. १० अंकको सही भर्नुहोस्।');
    const filled = (k, ty) => ty === 'name3' || ty === 'name3en' ? !!v('f_' + k + 1) : ty === 'date3' ? [1, 2, 3].every(i => v('f_' + k + i)) : ty === 'file' ? !!SECF['f_' + k] : ty === 'check' ? !!($('f_' + k) && $('f_' + k).checked) : !!v('f_' + k).replace(/^---.*$/, '');
    for (const [k, l, ty] of cfg.fields) if (/\*/.test(l) && !filled(k, ty)) return fail(E(l.replace(/\s*\*/, '')) + ' भर्नुहोस्।');
    const docs = OFF('docs') ? [] : docList(s);
    for (let i = 0; i < docs.length; i++) if (docs[i].includes('*') && !DOCF[i]) return fail('कागजात संलग्न गर्नुहोस्: ' + docs[i].replace(' *', ''));
    if (!$('decl') || !$('decl').checked) return fail('घोषणा चेक गर्नुहोस्।');
    const files = docs.map((d, i) => DOCF[i] ? { label: d.replace(' *', ''), name: DOCF[i].name, data: DOCF[i].data } : null).filter(Boolean);
    for (let i = 0; i < EXTRA.length; i++) { const x = EXTRA[i]; if (x.l.trim() && !x.f) return fail('थपिएको कागजात "' + x.l.trim() + '" को फाइल राख्नुहोस् वा हटाउनुहोस्।') }
    EXTRA.filter(x => x.f).forEach(x => files.push({ label: x.l.trim() || 'थप कागजात', name: x.f.name, data: x.f.data }));
    const fileKeys = [];
    cfg.fields.forEach(([k, l, ty]) => { if (ty === 'file') { fileKeys.push(k); const x = SECF['f_' + k]; if (x) files.push({ label: String(l).replace(/\s*\*$/, ''), name: x.name, data: x.data }) } });
    const members = MEM.filter(m => m.n).map(m => ({ n: m.n, rel: m.rel, cz: m.cz, file: m.file ? { name: m.file.name, data: m.file.data } : null }));
    const isN = s.n === 'नाता प्रमाणित';
    let nata = [];
    if (isN) {
        for (let i = 0; i < NATA.length; i++) {
            const m = NATA[i];
            if (!m.n.trim()) return fail('व्यक्ति ' + (i + 1) + ' को नाम भर्नुहोस्।');
            if (m.ph.trim() && !/^[0-9]{10}$/.test(m.ph.replace(/[\s-]/g, ''))) return fail('व्यक्ति ' + (i + 1) + ' को मोबाइल नं. १० अंकको सही भर्नुहोस्।');
            if (!m.photo) return fail('व्यक्ति ' + (i + 1) + ' को फोटो राख्नुहोस्।');
            if (!m.czf || !m.czb) return fail('व्यक्ति ' + (i + 1) + ' को नागरिकताको अगाडि र पछाडि दुवै प्रतिलिपि राख्नुहोस्।');
        }
        nata = NATA.map(m => ({ n: m.n.trim(), rel: m.rel, ph: m.ph.trim(), photo: m.photo, czf: m.czf, czb: m.czb }));
    }
    const form = {};
    const fv = (k, ty) => ty === 'name3' || ty === 'name3en' ? [1, 2, 3].map(i => v('f_' + k + i)).filter(Boolean).join(' ') : ty === 'date3' ? [1, 2, 3].map(i => v('f_' + k + i)).join('-').replace(/^-+$/, '') : ty === 'wt' ? (v('f_' + k) ? v('f_' + k) + ' ' + v('f_' + k + 'u') : '') : ty === 'file' ? (SECF['f_' + k] ? SECF['f_' + k].name : '') : ty === 'check' ? ($('f_' + k) && $('f_' + k).checked ? 'छ' : 'छैन') : v('f_' + k).replace(/^---.*$/, '');
    cfg.fields.forEach(([k, , ty]) => form[k] = fv(k, ty));
    
    const app = {
        n: v('n'), p: $('ph') ? v('ph') : '', s: s.n, t: Date.now(), st: 'नयाँ',
        extra: {
            ty: isSS ? v('f_ss') : '', cz: v('cz'), cz2: v('cz2'), dob: v('dob'), wd: v('wd'), addr: v('addr'),
            view: cfg.secs.map(x => [x[0], x[1].map(f => [f[0], f[1].replace(/\s*\*$/, '')])]), bank: isSS ? v('bank') : '', ac: isSS ? v('ac') : '', fileKeys, dt: [v('dt')].concat(FFL.filter(f => f.k.startsWith('x') && v(fid(f))).map(f => f.l + ': ' + v(fid(f)))).filter(Boolean).join('\n'), form, files, members, nata
        }
    };
    const size = JSON.stringify(app).length;
    if (size > 4.5e6) return fail('फाइलहरू धेरै ठूला छन्। कृपया केही फाइल हटाउनुहोस् वा सानो फाइल राख्नुहोस्।');
    const resp = await BPStore.api('/applications', 'POST', { kind: isSS ? 'SS' : 'BP', app });
    if (!resp.ok) return fail(E(resp.error || 'निवेदन सुरक्षित गर्न सकिएन। फाइलहरू घटाएर फेरि प्रयास गर्नुहोस्।'));
    const id = resp.id;
    r.innerHTML = `<div class="ok"><b>निवेदन प्राप्त भयो ✔</b><br>दर्ता नं.: <b>${id}</b><br>${E(app.n)} – ${E(s.n)}<br>संलग्न कागजात: ${files.length + members.filter(m => m.file).length + nata.length * 3} वटा<br>कृपया मूल कागजात सहित वडा कार्यालयमा आउनुहोस्।</div>`;
    DOCF = {}; SECF = {}; EXTRA = []; MEM = []; NATA = [nBlank()];
    const receipt = r.innerHTML;
    renderForm();
    if ($('res')) { $('res').innerHTML = receipt; $('res').scrollIntoView({block: 'center'}) }
}
function zoom() {
    const d = document.documentElement.style;
    d.fontSize = d.fontSize ? '' : '118%'
}

/* ---------- applications (ड्यासबोर्ड) ---------- */
const APST = ['नयाँ', 'प्रक्रियामा', 'स्वीकृत', 'अस्वीकृत'];
let AQ = '';
function nextAppId(p, list) {
    let m = 0;
    list.forEach(a => {
        const r = new RegExp('^' + p + '-(\\d{1,4})$').exec(String(a.id));
        if (r)
            m = Math.max(m, +r[1])
    }
    );
    const n = m + 1;
    return p + '-' + (n < 10 ? '0' + n : n)
}
function getApps() {
    try {
        return JSON.parse(BPStore.get('bp_apps') || '[]')
    } catch (e) {
        return []
    }
}
function saveApps(x) {
    try {
        BPStore.set('bp_apps', JSON.stringify(x));
        return true
    } catch (e) {
        alert('ठाउँ पुगेन।');
        return false
    }
}
function saveApp(a) {
    const x = getApps();
    x.push(Object.assign({
        st: 'नयाँ'
    }, a));
    saveApps(x)
}
function appRows() {
    const q = AQ.trim().toLowerCase();
    const rows = getApps().map( (x, i) => ({
        x,
        i
    })).filter( ({x}) => !q || [x.id, x.n, x.s, x.p].join(' ').toLowerCase().includes(q)).reverse();
    return rows.length ? rows.map( ({x, i}) => `<div class="ed-row" style="align-items:center;flex-wrap:wrap">
  <div style="flex:1;min-width:200px"><b>${E(x.id)}</b> — ${E(x.n)}<br><small>${E(x.s)}${x.extra && x.extra.ty ? " (" + E(x.extra.ty) + ")" : ""} · ${E(x.p)} · ${new Date(x.t).toLocaleDateString('ne-NP')}</small></div>
  <select data-apst="${i}" style="width:auto">${APST.map(s => `<option${s === (x.st || 'नयाँ') ? ' selected' : ''}>${s}</option>`).join('')}</select>
  ${x.st === 'स्वीकृत' ? `<button class="btn-s" data-letter="${i}">पत्र (PDF)</button>` : ''}
  <button class="btn-d" data-appdel="${i}">हटाउनुहोस्</button></div>`).join('') : '<p class="ed-empty">कुनै निवेदन फेला परेन।</p>';
}
function edApps() {
    const a = getApps()
      , by = {};
    a.forEach(x => by[x.s] = (by[x.s] || 0) + 1);
    return `<h3 class="ed-h">सेवा अनुसार निवेदन</h3><p><b>कुल निवेदन: ${a.length}</b></p>` + [...new Set([...C.svc.map(s => s.n), ...a.map(x => x.s)])].map(n => `<div class="ed-row" style="align-items:center;padding:8px 14px"><b style="flex:1">${E(n)}</b><span>${by[n] || 0} निवेदन</span></div>`).join('') + `<h3 class="ed-h" style="margin-top:20px">सबै निवेदनहरू</h3>
  <div class="fm" style="max-width:460px"><div class="w"><input id="asrch" placeholder="दर्ता नं., नाम, फोन वा सेवाले खोज्नुहोस्" value="${E(AQ)}"></div></div>
  <div id="apl" style="margin-top:12px">${appRows()}</div>`;
}
function edBackup() {
    return `<h3 class="ed-h">डाटाबेस ब्याकअप र पुनर्स्थापना</h3>
 <p>सबै सामग्री, प्रयोगकर्ता र निवेदनहरू एउटै JSON फाइलमा डाउनलोड गर्न सकिन्छ।</p>
 <button class="btn-add" data-backup="1">ब्याकअप डाउनलोड</button>
 <div style="margin-top:20px"><label class="btn-s">ब्याकअप फाइलबाट पुनर्स्थापना<input type="file" accept="application/json,.json" class="hf" data-restore="1"></label>
 <p style="color:var(--mu);font-size:.9rem">पुनर्स्थापनाले अहिलेको सबै डाटा बदल्छ।</p></div>`;
}

/* ---------- official letter (print to PDF) ---------- */
function openLetter(i) {
    const x = getApps()[i];
    if (!x)
        return;
    const ex = x.extra || {}
      , dt = new Date(x.t).toLocaleDateString('ne-NP')
      , c = C.contact;
    const rows = [['दर्ता नं.', x.id], ['नाम', x.n], ['मोबाइल नं.', x.p], ['सेवा', x.s], ['भत्ताको प्रकार', ex.ty], ['नागरिकता नं.', ex.cz], ['जन्म मिति (वि.सं.)', ex.dob], ['वडा नं.', ex.wd], ['स्थायी ठेगाना', ex.addr], ['बैंकको नाम', ex.bank], ['बैंक खाता नं.', ex.ac], ['थप विवरण', ex.dt]].filter(r => r[1]);
    const w = window.open('', '_blank');
    if (!w) {
        alert('पपअप ब्लक भएको छ। कृपया अनुमति दिनुहोस्।');
        return
    }
    w.document.write(`<!DOCTYPE html><html lang="ne"><head><meta charset="utf-8"><title>पत्र - ${E(x.id)}</title><style>
 @page{size:A4;margin:18mm}
 body{font-family:"Mukta","Noto Sans Devanagari",sans-serif;color:#000;font-size:15px;line-height:1.75;max-width:760px;margin:24px auto;padding:0 16px}
 .hd{text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:18px}
 .hd h1{font-size:22px;margin:4px 0}.hd h2{font-size:17px;margin:2px 0;font-weight:600}
 .meta{display:flex;justify-content:space-between;margin:12px 0}
 .sub{text-align:center;text-decoration:underline;font-weight:700;margin:18px 0}
 table{width:100%;border-collapse:collapse;margin:10px 0}td{border:1px solid #000;padding:6px 10px;vertical-align:top}td:first-child{width:36%;font-weight:600}
 .sig{margin-top:70px;display:flex;justify-content:space-between;gap:30px}
 .sig div{border-top:1px solid #000;padding-top:4px;min-width:200px;text-align:center}
 @media print{body{margin:0;padding:0}.noprint{display:none}}
 </style></head><body>
 <div class="hd"><div>नेपाल सरकार</div><h1>विष्णुपुर गाउँपालिका</h1><h2>वडा नं. ७, वडा कार्यालय</h2><div>${E(c.addr)} | फोन: ${E(c.phone)} | इमेल: ${E(c.email)}</div></div>
 <div class="meta"><div>पत्र संख्या: ${E(x.id)}</div><div>मिति: ${E(dt)}</div></div>
 <div>श्री सम्बन्धित कार्यालय / शाखा ज्यू,</div>
 <div class="sub">विषय: ${E(x.s)} सम्बन्धमा सिफारिस</div>
 <p>यस वडा कार्यालयमा प्राप्त भएको निवेदन अनुसार, तपाईंको निवेदन स्वीकृत भएको व्यहोरा अनुरोध सहित यसैसाथ सिफारिस गरिन्छ। निवेदकको विवरण तल दिइएको छ:</p>
 <table>${rows.map( ([k,v]) => `<tr><td>${E(k)}</td><td>${E(v)}</td></tr>`).join('')}</table>
 <p>उपरोक्त विवरण सत्य र ठिक रहेको व्यहोरा प्रमाणित गरिन्छ। थप जानकारीका लागि वडा कार्यालयमा सम्पर्क गर्नुहुन सादर अनुरोध छ।</p>
 <div class="sig"><div>वडा सचिव</div><div>वडा अध्यक्ष</div></div>
 <div class="noprint" style="margin-top:30px;text-align:center"><button onclick="print()" style="padding:8px 18px;font-size:15px;cursor:pointer">PDF / प्रिन्ट गर्नुहोस्</button></div>
 <\/body><\/html>`);
    w.document.close();
    setTimeout( () => {
        w.focus();
        w.print()
    }
    , 400);
}

/* ---------- chat ---------- */
function reply(q) {
    const c = C.contact;
    if (/सिफारिस|sifaris|नागरिकता/i.test(q))
        return "सेवाहरू सेक्सनमा सबै सिफारिस र चाहिने कागजात छन्। निवेदन भरेर दर्ता नं. लिनुहोस्।";
    if (/समय|time/i.test(q))
        return `कार्यालय समय: ${c.hw} (जाडो), ${c.hs} (गर्मी)।`;
    if (/फोन|सम्पर्क|contact|number/i.test(q))
        return `सम्पर्क: ${c.phone} | ${c.email}`;
    if (/दर्ता|जन्म|मृत्यु|विवाह/i.test(q))
        return "जन्म, मृत्यु, विवाह र सम्बन्ध विच्छेद दर्ता उपलब्ध छ।";
    if (/नमस्ते|hi|hello/i.test(q))
        return "नमस्ते! के सहयोग गरौँ?";
    return "माफ गर्नुहोला, यसको उत्तर मसँग छैन। कृपया कार्यालयमा सम्पर्क गर्नुहोस्।";
}
function add(t, c) {
    const d = document.createElement('div');
    d.className = 'm ' + c;
    d.textContent = t;
    $('cb').appendChild(d);
    $('cb').scrollTop = 1e5
}
function ask(q) {
    add(q, 'uu');
    setTimeout( () => add(reply(q), 'bb'), 400)
}
function snd() {
    const v = $('ci').value.trim();
    if (!v)
        return;
    $('ci').value = '';
    ask(v)
}
$('ci').addEventListener('keydown', e => {
    if (e.key === 'Enter')
        snd()
}
);
add("नमस्ते! वडा कार्यालयमा स्वागत छ।", 'bb');
["कार्यालय समय", "सिफारिस कसरी लिने?", "सम्पर्क नम्बर"].forEach(t => {
    const b = document.createElement('button');
    b.textContent = t;
    b.onclick = () => ask(t);
    $('ch').appendChild(b)
}
);

/* ---------- dashboard: अब छुट्टै पेज (admin/dashboard.html) ---------- */
function openDash() {
    location.href = '/admin/dashboard.html'
}
function closeDash() {}
/* ---------- routing ---------- */
const PG = ['news', 'sewa', 'apply', 'team', 'about', 'hl', 'suchana', 'pub', 'gal', 'faq', 'admin', 'bud', 'vid'];
addEventListener('scroll', () => document.body.classList.toggle('stk', scrollY > 80), { passive: true });
function homeReload() {
    /* नयाँ जस्तै: हेरफेर गरिएको ठाउँ/हास हटाएर, माथिबाट पूरै फेरि लोड */
    try { history.scrollRestoration = 'manual' } catch (e) {}
    try { scrollTo(0, 0) } catch (e) {}
    location.replace(document.body.dataset.view ? '/index.html' : location.pathname + location.search)
}
function route() {
    if (location.hash === '#dash') {
        openDash();
        return
    }
    closeDash();
    const raw = location.hash.slice(1)
      , h = raw.split(':')[0]
      , v = PG.includes(h)
      , fo = h === 'apply'
      , vis = fo ? 'sewa' : h;
    document.body.classList.toggle('fo', fo);
    if (fo) {
        const sv = raw.split(':')[1];
        if (sv != null && C.svc[+sv])
            CUR = +sv;
        ssToggle()
    }
    const PV = (document.body.dataset.view || '').split(',').filter(Boolean);
    document.querySelectorAll('.sl,.blk').forEach(s => {
        if (v)
            s.style.display = s.id !== vis ? 'none' : '';
        else if (PV.length)
            s.style.display = PV.includes(s.id) ? '' : 'none';
        else
            s.style.display = ''
    });
    if (v)
        scrollTo(0, 0)
}
addEventListener('hashchange', route);

/* ---------- nav ---------- */
const NAV = [["हाम्रो बारेमा", [["परिचय", "#about"], ["वडा समिति", "#team"], ["हाम्रो समूह", "#team"]]], ["नीतिहरू", [["राष्ट्रिय नीतिहरू", "#pub"], ["वार्षिक नीति तथा कार्यक्रम", "#pub"], ["बजेट तथा योजना", "#bud"], ["ऐन, नियम तथा निर्देशिका", "#pub"]]], ["सेवाहरू", [["नागरिकता सिफारिस", "#apply"], ["नाता प्रमाणित", "#apply"], ["जन्म / मृत्यु / विवाह दर्ता", "#apply"], ["घर जग्गा नामसारी", "#apply"], ["सबै सेवाहरू", "#sewa"]]], ["गतिविधिहरू", "#hl"], ["प्रकाशनहरू", "#pub"], ["मिडिया केन्द्र", [["फोटोहरू", "#gal"], ["भिडियोहरू", "#vid"], ["सूचनाहरू", "#suchana"]]], ["सूचना", "#suchana"], ["ड्यासबोर्ड", "#dash"]];
const PV_ = (document.body.dataset.view || '').split(',').filter(Boolean);
const L = h => {
    if (h === "#dash")
        return 'href="/admin/dashboard.html" target="_blank" rel="noopener"';
    if (PV_.length && /^#/.test(h) && !PV_.includes(h.slice(1)))
        return `href="/index.html${h}"`;
    return `href="${h}"`
};
$('mn').innerHTML = NAV.map( ([t,l]) => typeof l === 'string' ? `<a ${L(l)}>${t}</a>` : `<div class="dd"><a ${L(l[0][1])} onclick="if(innerWidth<992){event.preventDefault();this.parentNode.classList.toggle('open')}">${t}</a><div class="dm">${l.map(x => `<a ${L(x[1])}>${x[0]}</a>`).join('')}</div></div>`).join('');

/* ---------- users & login (सर्भर API — पासवर्ड ब्राउजरमा कहिल्यै राखिँदैन) ---------- */
let US = [];
let CU = null;
const usLoad = () => {
    try {
        US = JSON.parse(BPStore.get('bp_users') || '[]')
    } catch (e) {
        US = []
    }
};
const saveU = () => BPStore.set('bp_users', JSON.stringify(US));
const msg = (id, t) => {
    const e = $(id);
    e.style.display = t ? 'block' : 'none';
    e.textContent = t
}
;
async function adLogin() {
    const u = $('au').value.trim()
      , p = $('ap').value;
    if (!u || !p) {
        msg('ae', 'प्रयोगकर्ता नाम र पासवर्ड भर्नुहोस्।');
        return
    }
    const j = await BPStore.api('/auth/login', 'POST', { u, p });
    if (!j.ok) {
        msg('ae', j.needs_setup ? 'अहिलेसम्म कुनै प्रशासक खाता बनेको छैन। पहिले /admin/login.html खोलेर प्रारम्भिक प्रशासक खाता बनाउनुहोस्।' : (j.error || 'लगइन असफल भयो।'));
        return
    }
    if (j.user.mustChange) {
        await BPStore.api('/auth/logout', 'POST', {});
        msg('ae', 'पहिले ड्यासबोर्डबाट पासवर्ड परिवर्तन गर्नुहोस्।');
        return
    }
    await BPStore.boot();
    C = load();
    usLoad();
    renderAll();
    CU = US.find(v => v.id === j.user.id) || j.user;
    AD_LAST = Date.now();
    $('au').value = '';
    $('ap').value = '';
    msg('ae', '');
    $('al').style.display = 'none';
    $('ad').style.display = 'block';
    $('aw').textContent = u + ' (' + (CU.r === 'admin' ? 'प्रशासक' : 'प्रयोगकर्ता') + ')';
    $('rst').style.display = CU.r === 'admin' ? '' : 'none';
    ADM.tab = 'apps';
    renderTabs();
    renderEd();
}
async function adLogout() {
    CU = null;
    $('ad').style.display = 'none';
    $('al').style.display = 'block';
    try {
        await BPStore.flushAll();
        await BPStore.api('/auth/logout', 'POST', {});
        await BPStore.boot();
        C = load();
        renderAll();
    } catch (e) {}
}
let AD_LAST = Date.now();
['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'].forEach(ev => addEventListener(ev, () => {
    AD_LAST = Date.now()
}
, true));
setInterval( () => {
    if (!CU)
        return;
    const mins = CU.r === 'admin' ? 30 : 10;
    if (Date.now() - AD_LAST >= mins * 60000) {
        adLogout();
        msg('ae', mins + ' मिनेट निष्क्रिय रहेकाले स्वतः लग आउट भयो।')
    }
}
, 5000);
function adAdd() {
    if (!CU || CU.r !== 'admin') {
        msg('am', 'केवल प्रशासकले प्रयोगकर्ता थप्न सक्छन्।');
        return
    }
    const u = $('nu').value.trim()
      , p = $('np').value;
    if (!u || !p) {
        msg('am', 'नाम र पासवर्ड दुवै भर्नुहोस्।');
        return
    }
    if (p.length < 6) {
        msg('am', 'पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ।');
        return
    }
    if (US.some(v => v.u === u)) {
        msg('am', 'यो नाम पहिल्यै छ।');
        return
    }
    US.push({
        u,
        p,
        r: $('nr').value,
        perms: [...document.querySelectorAll('[data-perm]:checked')].map(e => e.dataset.perm)
    });
    saveU();
    $('nu').value = '';
    $('np').value = '';
    renderEd();
    msg('am', 'प्रयोगकर्ता थपियो ✔');
}
function adDel(i) {
    if (!CU || CU.r !== 'admin')
        return;
    const t = US[i];
    if (!t)
        return;
    if (t.id === CU.id) {
        alert('आफैलाई हटाउन मिल्दैन।');
        return
    }
    if (t.r === 'admin' && US.filter(v => v.r === 'admin').length < 2) {
        alert('कम्तीमा एक प्रशासक रहनै पर्छ।');
        return
    }
    if (!confirm(t.u + ' लाई हटाउने हो?'))
        return;
    US.splice(i, 1);
    saveU();
    renderEd();
}
function resetAll() {
    if (!CU || CU.r !== 'admin')
        return;
    if (!confirm('सबै सामग्री मूल रूपमा फर्काउने हो? परिवर्तनहरू हराउनेछन्।'))
        return;
    C = clone(DEF);
    persist();
    renderAll();
    renderEd();
}

/* ---------- admin editor ---------- */
const ADM = {
    tab: 'slides'
};
const PERMS = [['content', 'सूचना, समाचार, स्लाइडर, समूह, सेवा, सम्पर्क'], ['docs', 'PDF, कागजात, बजेट तथा योजना'], ['media', 'फोटो र भिडियो'], ['design', 'लोगो र ब्यानर'], ['apps', 'निवेदनहरू'], ['backup', 'ब्याकअप']];
const TAB_PERM = {
    apps: 'apps',
    backup: 'backup',
    slides: 'content',
    notices: 'content',
    news: 'content',
    hl: 'content',
    team: 'content',
    svc: 'content',
    contact: 'content',
    pubs: 'docs',
    budget: 'docs',
    gal: 'media',
    videos: 'media',
    design: 'design'
};
const TABS = [['apps', 'निवेदनहरू'], ['backup', 'ब्याकअप'], ['slides', 'स्लाइडर'], ['notices', 'सूचना'], ['news', 'समाचार'], ['hl', 'हाइलाइट'], ['pubs', 'प्रकाशन फाइल'], ['budget', 'बजेट तथा योजना'], ['gal', 'फोटो एल्बम'], ['videos', 'भिडियो'], ['team', 'हाम्रो समूह'], ['svc', 'सेवाहरू'], ['contact', 'सम्पर्क र समय'], ['design', 'वेबसाइट डिजाइन'], ['users', 'प्रयोगकर्ता']];
const TAB_PAGES = {
    apps: ['recommendations', 'events'],
    slides: ['media', 'site'],
    notices: ['notices'],
    news: ['notices'],
    hl: ['notices'],
    team: ['employees', 'site'],
    svc: ['site'],
    contact: ['site'],
    pubs: ['documents'],
    budget: ['budget', 'documents'],
    gal: ['media'],
    videos: ['media'],
    design: ['site']
};
function can(k) {
    if (!CU)
        return false;
    if (k === 'users')
        return CU.r === 'admin';
    if (CU.r === 'admin')
        return true;
    if (k === 'backup')
        return false;
    const P = CU.perms || {};
    return (TAB_PAGES[k] || []).some(p => P[p] === 'edit')
}
function renderTabs() {
    const isA = CU && CU.r === 'admin';
    $('atabs').innerHTML = TABS.filter( ([k]) => can(k)).map( ([k,l]) => `<button class="${k === ADM.tab ? 'on' : ''}" onclick="setTab('${k}')">${l}</button>`).join('');
}
function setTab(k) {
    ADM.tab = k;
    renderTabs();
    renderEd()
}

const inp = (key, i, k, label, long, val) => `<label>${label}</label>${long ? `<textarea rows="2" data-key="${key}" data-i="${i}" data-k="${k}">${E(val)}</textarea>` : `<input data-key="${key}" data-i="${i}" data-k="${k}" value="${E(val)}">`}`;
function listEd(key, title, fields, opts={}) {
    const rows = C[key].map( (it, i) => `<div class="ed-row">
  <div class="ed-fields">${fields.map( ([k,l,long]) => `<div${long ? ' class="w"' : ''}>${inp(key, i, k, l, long, it[k])}</div>`).join('')}</div>
  <div class="ed-side">
   ${opts.img ? `${it.img ? `<img class="ed-th" src="${it.img}" alt="">` : '<div class="ed-th"></div>'}<label class="btn-s">फोटो बदल्नुहोस्<input type="file" accept="image/*" class="hf" data-img="${key}:${i}"></label>` : ''}
   ${opts.file ? `<small>${it.file ? '📎 ' + E(it.file.name) : 'कुनै फाइल छैन'}</small><label class="btn-s">फाइल अपलोड<input type="file" class="hf" data-file="${key}:${i}"></label>${it.file ? `<button class="btn-s" data-clrf="${key}:${i}">फाइल हटाउनुहोस्</button>` : ''}` : ''}
   <button class="btn-d" data-del="${key}:${i}">हटाउनुहोस्</button>
  </div></div>`).join('');
    return `<h3 class="ed-h">${title}</h3>${rows || '<p class="ed-empty">अहिले कुनै वस्तु छैन।</p>'}<button class="btn-add" data-add="${key}">+ थप्नुहोस्</button>`;
}
function edGal() {
    const rows = C.gal.map( (g, i) => `<div class="ed-row" style="display:block">
  <div>${inp('gal', i, 't', 'एल्बमको नाम', 0, g.t)}</div>
  <div class="thumbs">${g.imgs.map( (s, p) => `<div class="tw"><img src="${s}" alt=""><button data-gdel="${i}:${p}" aria-label="हटाउनुहोस्">✕</button></div>`).join('')}</div>
  <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
   <label class="btn-s">फोटो थप्नुहोस्<input type="file" accept="image/*" multiple class="hf" data-gadd="${i}"></label>
   <button class="btn-d" data-del="gal:${i}">एल्बम हटाउनुहोस्</button></div></div>`).join('');
    return `<h3 class="ed-h">फोटो एल्बमहरू</h3>${rows || '<p class="ed-empty">कुनै एल्बम छैन।</p>'}<button class="btn-add" data-add="gal">+ नयाँ एल्बम</button>`;
}
function edDesign() {
    const box = (k, label, h) => `<div class="ed-row" style="display:block"><b>${label}</b><div style="margin-top:8px">${C[k] ? `<img src="${C[k]}" style="${h}background:#fff;border-radius:6px;padding:4px;max-width:100%">` : '<p class="ed-empty">अहिले छैन</p>'}</div><div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><label class="btn-s">अपलोड गर्नुहोस्<input type="file" accept="image/*" class="hf" data-dimg="${k}"></label>${C[k] ? `<button class="btn-d" data-dclr="${k}">हटाउनुहोस्</button>` : ''}</div></div>`;
    return `<h3 class="ed-h">वेबसाइट डिजाइन</h3>${box('logo', 'लोगो (माथिको पट्टीमा देखिने)', 'height:70px;')}${box('banner', 'ब्यानर (सूचना पट्टीभन्दा माथि)', 'max-height:120px;')}`;
}
function edContact() {
    const c = C.contact;
    const f = (k, l, long) => `<div${long ? ' class="w"' : ''}><label>${l}</label>${long ? `<textarea rows="2" data-o="contact" data-k="${k}">${E(c[k])}</textarea>` : `<input data-o="contact" data-k="${k}" value="${E(c[k])}">`}</div>`;
    return `<h3 class="ed-h">सम्पर्क र कार्यालय समय</h3><div class="ed-fields">${f('addr', 'ठेगाना', 1)}${f('email', 'इमेल')}${f('phone', 'फोन')}${f('hw', 'जाडो समय (सोमबार - शुक्रबार)')}${f('hs', 'गर्मी समय (सोमबार - शुक्रबार)')}</div>`;
}
function edUsers() {
    return `<h3 class="ed-h">नयाँ प्रयोगकर्ता</h3>
 <div class="fm" style="max-width:640px"><div><label>नाम *</label><input id="nu"></div><div><label>पासवर्ड *</label><input id="np" type="password"></div>
 <div><label>भूमिका</label><select id="nr"><option value="user">प्रयोगकर्ता (सामग्री सम्पादन)</option><option value="admin">प्रशासक (पूर्ण अधिकार)</option></select></div>
 <div class="w" style="display:flex;flex-wrap:wrap;gap:12px">${PERMS.map( ([k,l]) => `<label style="font-weight:400"><input type="checkbox" data-perm="${k}" checked style="width:auto"> ${l}</label>`).join('')}</div><div style="align-self:end"><button class="bp" style="margin-top:0" onclick="adAdd()">थप्नुहोस्</button></div></div>
 <div id="am" class="ok" style="display:none"></div>
 <h3 class="ed-h" style="margin-top:22px">प्रयोगकर्ताहरू</h3>
 ${US.map( (v, i) => `<div class="ed-row" style="align-items:center"><b style="flex:1">${E(v.u)}</b><small>${v.r === 'admin' ? 'प्रशासक (सबै अधिकार)' : 'प्रयोगकर्ता: ' + (Object.keys(v.perms || {}).filter(k => v.perms[k] === 'edit').join(', ') || 'कुनै छैन')}</small><button class="btn-d" onclick="adDel(${i})">हटाउनुहोस्</button></div>`).join('')}`;
}
function svcSeed(s) {
    if (!Array.isArray(s.docs)) s.docs = docList(s).map(t => ({ t: t.replace(/\s*\*$/, ''), r: /\*$/.test(t) }));
    return s.docs
}
function edSvc() {
    const rows = C.svc.map((it, i) => {
        const docs = svcSeed(it);
        return `<div class="ed-row" style="display:block"><div class="ed-fields">${[['i', 'आइकन (इमोजी)'], ['n', 'सेवाको नाम'], ['d', 'सेवा पृष्ठमा देखिने छोटो विवरण', 1]].map(([k, l, long]) => `<div${long ? ' class="w"' : ''}>${inp('svc', i, k, l, long, it[k])}</div>`).join('')}</div>
        <div style="margin-top:10px;border-top:1px dashed var(--bd);padding-top:10px"><b>निवेदकले राख्नुपर्ने कागजात (${docs.length} वटा)</b>
        ${docs.map((d, j) => `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0"><input data-dk="${i}:${j}" value="${E(d.t)}" placeholder="कागजातको नाम" style="flex:1;min-width:200px"><label style="font-weight:400;white-space:nowrap"><input type="checkbox" data-dr="${i}:${j}"${d.r ? ' checked' : ''} style="width:auto"> अनिवार्य</label><button class="btn-d" data-ddel="${i}:${j}">✕ हटाउनुहोस्</button></div>`).join('') || '<p class="ed-empty">कुनै कागजात छैन।</p>'}
        <button class="btn-s" data-dadd="${i}">+ कागजात थप्नुहोस्</button></div>
        <div class="ed-side" style="margin-top:10px"><button class="btn-d" data-del="svc:${i}">सेवा हटाउनुहोस्</button></div></div>`
    }).join('');
    return `<h3 class="ed-h">सेवाहरू र चाहिने कागजात</h3><p style="color:var(--mu);font-size:.9rem">यहाँ राखेका कागजात नै निवेदकले त्यो सिफारिस छान्दा अपलोड गर्नुपर्ने ट्याबका रूपमा देखिन्छन्।</p>${rows || '<p class="ed-empty">अहिले कुनै वस्तु छैन।</p>'}<button class="btn-add" data-add="svc">+ नयाँ सेवा थप्नुहोस्</button>`
}
$('ed').addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.dk) { const [i, j] = t.dataset.dk.split(':'); C.svc[+i].docs[+j].t = t.value; persist() }
});
$('ed').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.dr) { const [i, j] = t.dataset.dr.split(':'); C.svc[+i].docs[+j].r = t.checked; persist() }
});
$('ed').addEventListener('click', e => {
    const b = e.target.closest('[data-dadd],[data-ddel]');
    if (!b) return;
    if (b.dataset.dadd !== undefined) { svcSeed(C.svc[+b.dataset.dadd]).push({ t: '', r: false }) }
    else { const [i, j] = b.dataset.ddel.split(':'); svcSeed(C.svc[+i]).splice(+j, 1) }
    persist(); renderEd(); renderForm(true)
});
const EDF = {
    videos: () => listEd('videos', 'भिडियोहरू (YouTube लिङ्क)', [['t', 'शीर्षक'], ['u', 'YouTube लिङ्क']]),
    budget: () => listEd('budget', 'बजेट, योजना तथा प्रतिवेदन (PDF)', [['t', 'शीर्षक'], ['d', 'मिति / वर्ष']], {
        file: 1
    }),
    design: edDesign,
    apps: edApps,
    backup: edBackup,
    slides: () => listEd('slides', 'स्लाइडरहरू', [['t', 'शीर्षक'], ['d', 'विवरण', 1]], {
        img: 1
    }),
    notices: () => listEd('notices', 'सूचनाहरू (माथिको सूचना पट्टी र सूचना पृष्ठ)', [['t', 'शीर्षक'], ['d', 'मिति']], {
        file: 1
    }),
    news: () => listEd('news', 'ताजा समाचार', [['t', 'शीर्षक'], ['d', 'मिति']], {
        file: 1
    }),
    hl: () => listEd('hl', 'हाइलाइटहरू', [['t', 'शीर्षक'], ['d', 'मिति']]),
    pubs: () => listEd('pubs', 'प्रकाशन (PDF/DOC फाइल)', [['t', 'शीर्षक']], {
        file: 1
    }),
    gal: edGal,
    team: () => listEd('team', 'हाम्रो समूहका सदस्यहरू', [['n', 'नाम'], ['r', 'पद'], ['p', 'फोन'], ['e', 'इमेल']], {
        img: 1
    }),
    svc: edSvc,
    contact: edContact,
    users: edUsers
};
function renderEd() {
    if (!CU) {
        $('ed').innerHTML = '';
        return
    }
    if (!can(ADM.tab)) {
        const f = TABS.find( ([k]) => can(k));
        ADM.tab = f ? f[0] : '';
        renderTabs()
    }
    if (!ADM.tab) {
        $('ed').innerHTML = '<div class="ok">तपाईंलाई कुनै सम्पादन अधिकार दिइएको छैन।</div>';
        return
    }
    $('ed').innerHTML = EDF[ADM.tab]();
}
function done(k) {
    persist();
    refresh(k);
    renderEd()
}

const readImg = (file, cb) => {
    const r = new FileReader();
    r.onload = () => {
        const im = new Image();
        im.onload = () => {
            const s = Math.min(1, 1000 / Math.max(im.width, im.height));
            const c = document.createElement('canvas');
            c.width = Math.round(im.width * s);
            c.height = Math.round(im.height * s);
            const x = c.getContext('2d');
            x.fillStyle = '#fff';
            x.fillRect(0, 0, c.width, c.height);
            x.drawImage(im, 0, 0, c.width, c.height);
            cb(c.toDataURL('image/jpeg', 0.8))
        }
        ;
        im.src = r.result
    }
    ;
    r.readAsDataURL(file)
}
;
const readFile = (file, cb) => {
    if (file.size > 1.5e6) {
        alert('फाइल १.५ MB भन्दा सानो हुनुपर्छ।');
        return
    }
    const r = new FileReader();
    r.onload = () => cb({
        name: file.name,
        data: r.result
    });
    r.readAsDataURL(file)
}
;

$('ed').addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'asrch') {
        AQ = t.value;
        $('apl').innerHTML = appRows();
        return
    }
    if (t.dataset.o) {
        C.contact[t.dataset.k] = t.value;
        persist();
        refresh('contact');
        return
    }
    if (t.dataset.key) {
        C[t.dataset.key][+t.dataset.i][t.dataset.k] = t.value;
        persist();
        refresh(t.dataset.key)
    }
}
);
$('ed').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.apst !== undefined) {
        const a = getApps();
        a[+t.dataset.apst].st = t.value;
        saveApps(a);
        return
    }
    if (t.dataset.dimg) {
        readImg(t.files[0], d => {
            C[t.dataset.dimg] = d;
            done('design')
        }
        );
        return
    }
    if (!t.files || !t.files[0])
        return;
    if (t.dataset.restore !== undefined) {
        const r = new FileReader();
        r.onload = async () => {
            try {
                const d = JSON.parse(r.result);
                if (!d.content)
                    throw new Error();
                if (!confirm('सबै डाटा यो ब्याकअप फाइलबाट बदल्ने हो?'))
                    return;
                const j = await BPStore.api('/restore', 'POST', d);
                if (!j.ok) {
                    alert(j.error || 'पुनर्स्थापना हुन सकेन।');
                    return
                }
                await BPStore.boot();
                C = load();
                usLoad();
                renderAll();
                renderEd();
                alert('पुनर्स्थापना भयो।');
            } catch (err) {
                alert('यो फाइल मिलेन।')
            }
        }
        ;
        r.readAsText(t.files[0]);
        return
    }
    if (t.dataset.img) {
        const [k,i] = t.dataset.img.split(':');
        readImg(t.files[0], d => {
            C[k][+i].img = d;
            done(k)
        }
        )
    } else if (t.dataset.file) {
        const [k,i] = t.dataset.file.split(':');
        readFile(t.files[0], f => {
            C[k][+i].file = f;
            done(k)
        }
        )
    } else if (t.dataset.gadd !== undefined) {
        const i = +t.dataset.gadd
          , files = [...t.files];
        let n = 0;
        const next = () => {
            if (n >= files.length) {
                done('gal');
                return
            }
            readImg(files[n++], d => {
                C.gal[i].imgs.push(d);
                next()
            }
            )
        }
        ;
        next()
    }
}
);
$('ed').addEventListener('click', e => {
    const b = e.target.closest('[data-add],[data-del],[data-clrf],[data-gdel],[data-appdel],[data-backup],[data-dclr],[data-letter]');
    if (!b)
        return;
    if (b.dataset.letter !== undefined) {
        openLetter(+b.dataset.letter);
        return
    }
    if (b.dataset.dclr) {
        C[b.dataset.dclr] = '';
        done('design');
        return
    }
    if (b.dataset.backup) {
        location.href = '/api/backup';
        return
    }
    if (b.dataset.appdel !== undefined) {
        if (!confirm('यो निवेदन हटाउने हो?'))
            return;
        const a = getApps();
        a.splice(+b.dataset.appdel, 1);
        saveApps(a);
        renderEd();
        return
    }
    if (b.dataset.add) {
        const k = b.dataset.add;
        C[k].push(clone(NEW[k]));
        done(k);
        return
    }
    if (b.dataset.del) {
        const [k,i] = b.dataset.del.split(':');
        if (!confirm('हटाउने हो?'))
            return;
        C[k].splice(+i, 1);
        done(k);
        return
    }
    if (b.dataset.clrf) {
        const [k,i] = b.dataset.clrf.split(':');
        C[k][+i].file = null;
        done(k);
        return
    }
    if (b.dataset.gdel) {
        const [i,p] = b.dataset.gdel.split(':');
        C.gal[+i].imgs.splice(+p, 1);
        done('gal');
        return
    }
}
);

/* ---------- Nepali date (वि.सं.) ---------- */
const BSY = [{
    y: 2083,
    s: Date.UTC(2026, 3, 14),
    m: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30]
}, {
    y: 2084,
    s: Date.UTC(2027, 3, 14),
    m: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30]
}];
const BSM = ['बैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कार्तिक', 'मंसिर', 'पौष', 'माघ', 'फागुन', 'चैत'];
const BSD = ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहिबार', 'शुक्रबार', 'शनिबार'];
const nd = n => String(n).replace(/\d/g, c => '०१२३४५६७८९'[c]);
function bsDate() {
    const p = new Intl.DateTimeFormat('en-CA',{
        timeZone: 'Asia/Kathmandu'
    }).format(new Date()).split('-').map(Number);
    const t = Date.UTC(p[0], p[1] - 1, p[2]);
    for (const Y of BSY) {
        let off = Math.round((t - Y.s) / 864e5);
        if (off < 0 || off >= Y.m.reduce( (a, b) => a + b, 0))
            continue;
        let mi = 0;
        while (off >= Y.m[mi]) {
            off -= Y.m[mi];
            mi++
        }
        return nd(off + 1) + ' ' + BSM[mi] + ' ' + nd(Y.y) + ', ' + BSD[new Date(t).getUTCDay()];
    }
    return '';
}
function showDate() {
    try {
        $('bs').textContent = bsDate();
        $('en').textContent = new Date().toLocaleDateString('en-GB', {
            timeZone: 'Asia/Kathmandu',
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        })
    } catch (e) {}
}
/* ---------- opening popup / advertisement ---------- */
function showPopup() {
    const p = C.popup;
    if (!p || !p.on || (!p.img && !p.t && !p.d))
        return;
    if (location.hash === '#dash' || $('popv'))
        return;
    if (p.freq === 'session') {
        try {
            if (sessionStorage.getItem('bp_pop') === '1')
                return;
            sessionStorage.setItem('bp_pop', '1')
        } catch (e) {}
    }
    const o = document.createElement('div');
    o.id = 'popv';
    o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:44px 16px 16px';
    const w = document.createElement('div');
    w.style.cssText = 'position:relative;width:min(640px,100%)';
    const b = document.createElement('div');
    b.style.cssText = 'background:#fff;color:#111;border-radius:6px;max-height:calc(100vh - 70px);overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.4)';
    const close = () => {
        o.remove();
        document.removeEventListener('keydown', esc)
    }
    ;
    const esc = e => {
        if (e.key === 'Escape')
            close()
    }
    ;
    const x = document.createElement('button');
    x.textContent = 'X';
    x.setAttribute('aria-label', 'बन्द गर्नुहोस्');
    x.style.cssText = 'position:absolute;top:-36px;right:0;border:0;background:transparent;color:#e5e7eb;font:700 22px/1 Arial,sans-serif;cursor:pointer;padding:4px 6px';
    x.onclick = close;
    const ok = /^https?:\/\//.test(p.link || '');
    if (p.t || p.d) {
        const t = document.createElement('div');
        t.style.cssText = 'padding:16px 20px 8px';
        if (p.t) {
            const h = document.createElement('h3');
            h.textContent = p.t;
            h.style.margin = '0 0 6px';
            t.appendChild(h)
        }
        if (p.d) {
            const q = document.createElement('p');
            q.textContent = p.d;
            q.style.margin = '0';
            t.appendChild(q)
        }
        b.appendChild(t)
    }
    if (p.img) {
        const im = document.createElement('img');
        im.alt = p.t || '';
        im.src = p.img;
        im.style.cssText = 'display:block;width:100%;height:auto';
        if (ok) {
            const a = document.createElement('a');
            a.href = p.link;
            a.target = '_blank';
            a.rel = 'noopener';
            a.appendChild(im);
            b.appendChild(a)
        } else
            b.appendChild(im)
    } else if (ok) {
        const a = document.createElement('a');
        a.href = p.link;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'थप जानकारी →';
        a.style.cssText = 'display:inline-block;margin:0 20px 16px';
        b.appendChild(a)
    }
    w.appendChild(b);
    w.appendChild(x);
    o.appendChild(w);
    o.addEventListener('click', e => {
        if (e.target === o)
            close()
    }
    );
    document.addEventListener('keydown', esc);
    document.body.appendChild(o);
}
/* ---------- सर्भरबाट आउने सूचनाहरू ---------- */
BPStore.on( (kind, detail) => {
    if (kind === 'error') {
        alert(detail);
        return
    }
    if (kind === 'login') {
        if (CU) {
            adLogout();
            msg('ae', 'सेसन समाप्त भयो। फेरि लगइन गर्नुहोस्।')
        }
        return
    }
    if (detail === 'bp_users' && (kind === 'merged' || kind === 'reverted')) {
        usLoad();
        if (CU) {
            CU = US.find(v => v.id === CU.id) || CU;
            renderEd()
        }
    }
    if (detail === 'bp_apps' && (kind === 'merged' || kind === 'reverted') && CU)
        renderEd();
    if (detail === 'bp_content' && kind === 'reverted') {
        C = load();
        renderAll();
        if (CU)
            renderEd()
    }
}
);
/* ---------- start ---------- */
renderAll();
showDate();
setInterval(showDate, 3600000);
setInterval(tick, 5000);
setInterval( () => go(si + 1), 7000);
route();
showPopup();

/* ===== Site search + NEP/ENG language switch (public page) ===== */
(function() {
    const TR = {
        "विष्णुपुर गाउँपालिका": "Bishnupur Rural Municipality",
        "वडा कार्यालय, वडा नं. ७, नेपाल": "Ward Office, Ward No. 7, Nepal",
        "विष्णुपुर गाउँपालिका, वडा नं. ७": "Bishnupur Rural Municipality, Ward No. 7",
        "महत्त्वपूर्ण सूचना": "Important Notice",
        "वि.सं:": "B.S.:",
        "हाम्रो बारेमा": "About Us",
        "परिचय": "Introduction",
        "वडा समिति": "Ward Committee",
        "हाम्रो समूह": "Our Team",
        "नीतिहरू": "Policies",
        "राष्ट्रिय नीतिहरू": "National Policies",
        "वार्षिक नीति तथा कार्यक्रम": "Annual Policy & Programme",
        "बजेट तथा योजना": "Budget & Plans",
        "ऐन, नियम तथा निर्देशिका": "Acts, Rules & Guidelines",
        "सेवाहरू": "Services",
        "जन्म / मृत्यु / विवाह दर्ता": "Birth / Death / Marriage Registration",
        "सबै सेवाहरू": "All Services",
        "गतिविधिहरू": "Activities",
        "प्रकाशनहरू": "Publications",
        "मिडिया केन्द्र": "Media Centre",
        "फोटोहरू": "Photos",
        "भिडियोहरू": "Videos",
        "सूचनाहरू": "Notices",
        "सूचना": "Notice",
        "ड्यासबोर्ड": "Dashboard",
        "अनलाइन निवेदन": "Online Application",
        "बारम्बार सोधिने प्रश्नहरू": "Frequently Asked Questions",
        "सुझाव र गुनासो": "Suggestions & Complaints",
        "सम्पर्क ठेगाना": "Contact Address",
        "← गृह पृष्ठ": "← Home",
        "हाम्रा सेवाहरू": "Our Services",
        "नागरिकता सिफारिस": "Citizenship Recommendation",
        "नाता प्रमाणित": "Relationship Verification",
        "जन्म दर्ता": "Birth Registration",
        "मृत्यु दर्ता": "Death Registration",
        "विवाह दर्ता": "Marriage Registration",
        "सम्बन्ध विच्छेद दर्ता": "Divorce Registration",
        "बसाइँसराइ सिफारिस": "Migration Recommendation",
        "घर जग्गा नामसारी": "Land & House Ownership Transfer",
        "चारित्रिक प्रमाणित": "Character Certificate",
        "आर्थिक अवस्था सिफारिस": "Economic Status Recommendation",
        "बाटो/घर कायम सिफारिस": "Road / House Verification Recommendation",
        "अन्य सिफारिस": "Other Recommendation",
        "सामाजिक सुरक्षा": "Social Security",
        "फोटो, जन्मदर्ता/बाबुआमाको नागरिकता": "Photo, birth certificate / parents' citizenship",
        "सम्बन्ध खुल्ने कागज, नागरिकता प्रतिलिपि": "Document showing relationship, copy of citizenship",
        "अस्पतालको प्रमाणपत्र, बाबुआमाको नागरिकता": "Hospital certificate, parents' citizenship",
        "मृतकको नागरिकता, सूचकको नागरिकता": "Deceased's citizenship, informant's citizenship",
        "दुवैको नागरिकता, फोटो, साक्षी": "Both citizenships, photo, witness",
        "अदालतको फैसला, नागरिकता": "Court decision, citizenship",
        "नागरिकता, पुरानो ठेगानाको प्रमाण": "Citizenship, proof of previous address",
        "लालपुर्जा, नागरिकता, तिरो रसिद": "Land ownership certificate, citizenship, tax receipt",
        "नागरिकता प्रतिलिपि, फोटो": "Copy of citizenship, photo",
        "नागरिकता, आम्दानीको विवरण": "Citizenship, income details",
        "जग्गाधनी प्रमाण, नक्सा": "Land ownership proof, map",
        "आवश्यकता विवरणमा लेख्नुहोस्": "Write your requirement in the details",
        "व्यक्तिगत घटना दर्ता": "Individual Event Registration",
        "अनलाइन घटना दर्ता (निवेदन)": "Online Event Registration (Application)",
        "नेतृत्व": "Leadership",
        "पूरा नाम(नेपाली मा मात्र) *": "Full Name *",
        "मोबाइल नं. *": "Mobile No. *",
        "सेवा / निवेदनको प्रकार *": "Service / Application Type *",
        "सिफारिसको प्रकार *": "Recommendation Type *",
        "नागरिकता नं.": "Citizenship No.",
        "जन्म मिति (वि.सं.)": "Date of Birth (B.S.)",
        "वडा नं.": "Ward No.",
        "स्थायी ठेगाना": "Permanent Address",
        "थप विवरण": "Additional Details",
        "निवेदन पठाउनुहोस्": "Submit Application",
        "भत्ताको प्रकार *": "Allowance Type *",
        "बैंकको नाम": "Bank Name",
        "बैंक खाता नं.": "Bank Account No.",
        "ज्येष्ठ नागरिक": "Senior Citizen",
        "एकल महिला": "Single Woman",
        "अपाङ्गता भएका व्यक्ति": "Persons with Disabilities",
        "दलित": "Dalit",
        "लोपोन्मुख आदिवासी जनजाति": "Endangered Indigenous Peoples",
        "प्रयोगकर्ता नाम": "Username",
        "पासवर्ड": "Password",
        "लग इन": "Log In",
        "लग आउट": "Log Out",
        "प्रशासक वा प्रयोगकर्ता, दुवै खाताबाट यहाँबाट लगइन गर्न सकिन्छ।": "Admins and users can both log in here.",
        "पहिलो लगइनपछि पासवर्ड अवश्य परिवर्तन गर्नुहोस्।": "Please change your password after the first login.",
        "हाम्रो मिशन": "Our Mission",
        "लक्ष्य": "Goal",
        "ध्येय": "Objective",
        "दूरदृष्टि": "Vision",
        "वडावासीलाई छिटो, सरल र पारदर्शी सेवा उपलब्ध गराउने।": "To provide fast, simple and transparent services to ward residents.",
        "वडा कार्यालयलाई डिजिटल, नागरिकमैत्री र जवाफदेही संस्थाको रूपमा स्थापित गर्ने।": "To establish the ward office as a digital, citizen-friendly and accountable institution.",
        "सुशासन र समृद्ध वडा।": "Good governance and a prosperous ward.",
        "हाइलाइटहरू": "Highlights",
        "ताजा समाचार": "Latest News",
        "प्रकाशन": "Publications",
        "फोटोहरू": "Photos",
        "सिफारिसका लागि के चाहिन्छ?": "What is needed for a recommendation?",
        "सेवा छानेपछि चाहिने कागजातको सूची देखिन्छ।": "After selecting a service, the list of required documents is shown.",
        "निवेदन दिएपछि के गर्ने?": "What to do after applying?",
        "दर्ता नं. लिएर मूल कागजात सहित वडा कार्यालयमा आउनुहोस्।": "Take your registration number and visit the ward office with the original documents.",
        "महत्त्वपूर्ण लिङ्कहरू": "Important Links",
        "कार्यालय समय": "Office Hours",
        "प्रधानमन्त्री तथा मन्त्रिपरिषद्को कार्यालय": "Office of the Prime Minister and Council of Ministers",
        "© विष्णुपुर गाउँपालिका, वडा कार्यालय • सर्वाधिकार सुरक्षित": "© Bishnupur Rural Municipality, Ward Office • All rights reserved",
        "जाडो (कात्तिक १६ देखि माघ १५)": "Winter (Kartik 16 – Magh 15)",
        "गर्मी (माघ १६ देखि कात्तिक १५)": "Summer (Magh 16 – Kartik 15)",
        "सोमबार - शुक्रबार (९:०० - ४:००) बजे": "Monday – Friday (9:00 – 4:00)",
        "सोमबार - शुक्रबार (९:०० - ५:००) बजे": "Monday – Friday (9:00 – 5:00)",
        "सोमबार - शुक्रबार (९:०० - ४:००)": "Monday – Friday (9:00 – 4:00)",
        "सोमबार - शुक्रबार (९:०० - ५:००)": "Monday – Friday (9:00 – 5:00)",
        "💬 कुराकानी": "💬 Chat",
        "वडा कार्यालयसँग कुराकानी": "Chat with the Ward Office",
        "पठाउ": "Send",
        "नमस्ते लेख्नुहोस्…": "Type hello…",
        "कार्यालय समय": "Office Hours",
        "सिफारिस कसरी लिने?": "How to get a recommendation?",
        "सम्पर्क नम्बर": "Contact number",
        "खोज्नुहोस्...": "Search...",
        "खोज्नुहोस्": "Search",
        "खोज": "Search",
        "मेनु": "Menu",
        "थप मेनु": "More menu",
        "अघिल्लो": "Previous",
        "अर्को": "Next",
        "अक्षर ठूलो/सानो": "Increase/decrease text size",
        "अनलाइन निवेदन सेवा सुरु": "Online application service launched",
        "अब घरबाटै सिफारिसका लागि निवेदन दिन सकिन्छ।": "You can now apply for recommendations from home.",
        "सामाजिक सुरक्षा भत्ता वितरण कार्यक्रम सम्पन्न": "Social security allowance distribution programme completed",
        "वडा कार्यालयले भत्ता वितरण कार्यक्रम सञ्चालन गर्‍यो।": "The ward office conducted the allowance distribution programme.",
        "वडास्तरीय योजना छनोट कार्यशाला": "Ward-level Plan Selection Workshop",
        "योजना तथा कार्यक्रम छलफलमा वडावासीको सहभागिता।": "Ward residents' participation in plan and programme discussions.",
        "फोटो यहाँ राख्नुहोस्": "Place photo here",
        "वडा कार्यालयको महत्त्वपूर्ण सूचना यहाँ राख्नुहोस्": "Place the ward office's important notice here",
        "सामाजिक सुरक्षा भत्ता सम्बन्धी सूचना": "Notice on social security allowance",
        "सूची दर्ता सम्बन्धी सूचना": "Notice on list registration",
        "बोलपत्र स्वीकृत गर्ने आशयको सूचना": "Notice of intent to accept bid",
        "वडा कार्यालयको वार्षिक प्रतिवेदन आ.व. २०८२/८३": "Ward Office Annual Report FY 2082/83",
        "वडास्तरीय योजना छनोट कार्यशाला सम्पन्न": "Ward-level plan selection workshop completed",
        "वडास्तरीय विकास योजना प्रकाशन": "Ward-level development plan published",
        "सामाजिक सुरक्षा भत्ता सम्बन्धी जानकारी": "Information on social security allowance",
        "नागरिक वडापत्र सार्वजनिक": "Citizen's Charter made public",
        "वार्षिक प्रतिवेदन आ.व. २०८२/८३": "Annual Report FY 2082/83",
        "वडा विकास योजना": "Ward Development Plan",
        "नागरिक वडापत्र": "Citizen's Charter",
        "वार्षिक बजेट तथा कार्यक्रम": "Annual Budget & Programme",
        "सामाजिक सुरक्षा भत्ता वितरण": "Social security allowance distribution",
        "वडा कार्यालय भ्रमण": "Ward office visit",
        "सरसफाइ अभियान": "Cleanliness campaign",
        "नाम राख्नुहोस्": "Enter name",
        "वडा अध्यक्ष": "Ward Chairperson",
        "वडा सचिव": "Ward Secretary",
        "सूचना अधिकारी": "Information Officer",
        "वडा सदस्य": "Ward Member",
        "⬇ डाउनलोड": "⬇ Download",
        "फाइल खोल्नुहोस्": "Open file",
        "अहिले कुनै वस्तु छैन।": "Nothing here yet.",
        "फोटोहरू": "Photos",
        "कुनै नतिजा भेटिएन": "No results found",
        "नतिजा": "Results",
        "सेवा": "Service",
        "समाचार": "News",
        "हाइलाइट": "Highlight",
        "भिडियो": "Video",
        "फोटो एल्बम": "Photo album",
        "समूह": "Team",
        "पृष्ठ": "Page",
        "सम्पर्क": "Contact",
        "प्रश्नोत्तर": "FAQ",
        "स्लाइड": "Slide",
        "योजना छनोट कार्यशाला": "Plan Selection Workshop",
        "अहिले कुनै विवरण छैन।": "Nothing available yet.",
        "अहिले कुनै भिडियो छैन।": "No videos yet.",
        "सङ्घीय मामिला तथा सामान्य प्रशासन मन्त्रालय": "Ministry of Federal Affairs and General Administration",
        "नेपाल सरकार पोर्टल": "Government of Nepal Portal",
        "भाषा बदल्नुहोस् / Switch language": "भाषा बदल्नुहोस् / Switch language",
        "विष्णुपुर गाउँपालिका – वडा कार्यालय": "Bishnupur Rural Municipality – Ward Office"
    };
    const MON = {
        "बैशाख": "Baisakh",
        "जेठ": "Jestha",
        "असार": "Asar",
        "साउन": "Shrawan",
        "भदौ": "Bhadra",
        "असोज": "Ashwin",
        "कात्तिक": "Kartik",
        "मंसिर": "Mangsir",
        "पौष": "Poush",
        "माघ": "Magh",
        "फागुन": "Falgun",
        "चैत": "Chaitra"
    };
    const DAY = {
        "आइतबार": "Sunday",
        "सोमबार": "Monday",
        "मंगलबार": "Tuesday",
        "बुधबार": "Wednesday",
        "बिहीबार": "Thursday",
        "शुक्रबार": "Friday",
        "शनिबार": "Saturday"
    };
    const DIG = '०१२३४५६७८९';
    const nd = s => s.replace(/[०-९]/g, c => DIG.indexOf(c));
    const hasMon = new RegExp('(' + Object.keys(MON).join('|') + ')');
    function tr(s) {
        const k = s.trim();
        if (!k)
            return null;
        if (Object.prototype.hasOwnProperty.call(TR, k))
            return TR[k];
        if (hasMon.test(k) && /[०-९]/.test(k)) {
            let r = k;
            Object.keys(MON).forEach(m => {
                r = r.split(m).join(MON[m])
            }
            );
            Object.keys(DAY).forEach(d => {
                r = r.split(d).join(DAY[d])
            }
            );
            return nd(r)
        }
        let m = k.match(/^\((\d+) फोटोहरू\)$/);
        if (m)
            return '(' + m[1] + ' photos)';
        m = k.match(/^([📍📞✉]\s*)(.+)$/u);
        if (m && TR[m[2]])
            return m[1] + TR[m[2]];
        return null;
    }
    let lang = 'ne';
    try {
        lang = localStorage.getItem('bp_lang') === 'en' ? 'en' : 'ne'
    } catch (e) {}
    const TN = new WeakMap();
    // text node -> {o:original,t:translated}
    const SKIP = {
        SCRIPT: 1,
        STYLE: 1,
        TEXTAREA: 1,
        NOSCRIPT: 1
    };
    let obs = null
      , timer = 0;
    function trNodes() {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode: n => SKIP[n.parentNode.nodeName] ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
        });
        const list = [];
        while (w.nextNode())
            list.push(w.currentNode);
        list.forEach(n => {
            const rec = TN.get(n)
              , v = n.nodeValue;
            if (lang === 'en') {
                const src = (rec && v === rec.t) ? rec.o : v;
                const t = tr(src);
                if (t != null) {
                    const lead = src.match(/^\s*/)[0]
                      , trail = src.match(/\s*$/)[0];
                    const out = lead + t + trail;
                    if (out !== v)
                        n.nodeValue = out;
                    TN.set(n, {
                        o: src,
                        t: out
                    })
                }
            } else if (rec && v === rec.t) {
                n.nodeValue = rec.o;
                TN.delete(n)
            }
        }
        );
    }
    const AT = ['placeholder', 'aria-label', 'alt', 'title'];
    function trAttrs() {
        document.querySelectorAll('[placeholder],[aria-label],[alt],[title]').forEach(el => {
            const st = el.__bpa || (el.__bpa = {});
            AT.forEach(a => {
                if (!el.hasAttribute(a))
                    return;
                const v = el.getAttribute(a)
                  , rec = st[a];
                if (lang === 'en') {
                    const src = (rec && v === rec.t) ? rec.o : v;
                    const t = tr(src);
                    if (t != null) {
                        if (t !== v)
                            el.setAttribute(a, t);
                        st[a] = {
                            o: src,
                            t
                        }
                    }
                } else if (rec && v === rec.t) {
                    el.setAttribute(a, rec.o);
                    delete st[a]
                }
            }
            );
        }
        );
    }
    function applyLang() {
        if (obs)
            obs.disconnect();
        trNodes();
        trAttrs();
        document.documentElement.lang = lang === 'en' ? 'en' : 'ne';
        document.title = lang === 'en' ? TR["विष्णुपुर गाउँपालिका – वडा कार्यालय"] : "विष्णुपुर गाउँपालिका – वडा कार्यालय";
        const b = document.getElementById('langBtnPub');
        if (b)
            b.textContent = (lang === 'en' ? 'ENG' : 'NEP') + ' ▾';
        if (obs)
            obs.observe(document.body, {
                childList: true,
                subtree: true,
                characterData: true
            });
    }
    function schedule() {
        clearTimeout(timer);
        timer = setTimeout(applyLang, 60)
    }
    obs = new MutationObserver( () => {
        if (lang === 'en')
            schedule()
    }
    );
    window.toggleSiteLang = function() {
        lang = lang === 'en' ? 'ne' : 'en';
        try {
            localStorage.setItem('bp_lang', lang)
        } catch (e) {}
        applyLang();
        renderResults();
    }
    ;

    /* ---------- search ---------- */
    const sr = document.querySelector('.sr');
    const box = document.createElement('div');
    box.id = 'sres';
    box.setAttribute('role', 'listbox');
    box.style.display = 'none';
    sr.appendChild(box);
    let hits = [];
    function buildIndex() {
        const r = [];
        const add = (g, t, sub, h, fn) => {
            if (t && String(t).trim())
                r.push({
                    g,
                    t: String(t),
                    sub: sub ? String(sub) : '',
                    h,
                    fn
                })
        }
        ;
        C.svc.forEach( (s, i) => add('सेवा', s.n, s.d, '#sewa', () => pk(i)));
        TILES.forEach( (t, i) => add('सेवा', t[1], '', '#sewa', () => tile(i)));
        C.notices.filter(n => n.st !== 'ड्राफ्ट').forEach(n => add('सूचना', n.t, n.d, '#suchana'));
        C.news.filter(n => n.st !== 'ड्राफ्ट').forEach(n => add('समाचार', n.t, n.d, '#suchana'));
        C.hl.forEach(n => add('हाइलाइट', n.t, n.d, '#hl'));
        C.pubs.forEach(n => add('प्रकाशन', n.t, '', '#pub'));
        C.budget.forEach(n => add('बजेट तथा योजना', n.t, n.d, '#bud'));
        C.videos.forEach(n => add('भिडियो', n.t, '', '#vid'));
        C.gal.forEach(n => add('फोटो एल्बम', n.t, '', '#gal'));
        C.team.forEach(n => add('समूह', n.n, n.r, '#team'));
        C.slides.forEach(n => add('स्लाइड', n.t, n.d, '#home'));
        document.querySelectorAll('#faq p').forEach(p => {
            const b = p.querySelector('b');
            if (!b || !b.firstChild)
                return;
            const ot = n => {
                const r = TN.get(n);
                return r ? r.o : n.nodeValue
            }
            ;
            const kids = [...p.childNodes].filter(n => n.nodeType === 3);
            const ans = kids.length ? ot(kids[kids.length - 1]).trim() : '';
            add('प्रश्नोत्तर', ot(b.firstChild), ans, '#faq')
        }
        );
        const c = C.contact;
        add('सम्पर्क', c.addr, '', '#contact');
        add('सम्पर्क', c.email, '', '#contact');
        add('सम्पर्क', c.phone, '', '#contact');
        [['अनलाइन निवेदन', '#apply', () => pk()], ['हाम्रो मिशन', '#about'], ['हाम्रो समूह', '#team'], ['सम्पर्क ठेगाना', '#contact']].forEach(x => add('पृष्ठ', x[0], '', x[1], x[2]));
        return r;
    }
    function hay(h) {
        return [h.t, h.sub, TR[h.t] || '', TR[h.sub] || '', tr(h.t) || '', tr(h.sub) || ''].join(' ').toLowerCase();
    }
    function find(q) {
        const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
        if (!toks.length)
            return [];
        return buildIndex().filter(h => {
            const s = hay(h);
            return toks.every(t => s.includes(t))
        }
        ).slice(0, 12);
    }
    const esc = s => String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
    function renderResults() {
        const q = $('q').value.trim();
        if (!q) {
            box.style.display = 'none';
            box.innerHTML = '';
            hits = [];
            return
        }
        hits = find(q);
        box.innerHTML = hits.length ? hits.map( (h, i) => `<button type="button" role="option" data-i="${i}"><span class="g">${esc(h.g)}</span><b>${esc(h.t)}</b>${h.sub ? `<small>${esc(h.sub)}</small>` : ''}</button>`).join('') : '<div class="none">कुनै नतिजा भेटिएन</div>';
        box.style.display = 'block';
        if (lang === 'en')
            schedule();
    }
    function openHit(h) {
        box.style.display = 'none';
        if (h.fn) {
            h.fn();
            return
        }
        const id = h.h.slice(1);
        if (location.hash === '#' + id) {
            route();
            const el = $(id);
            if (el)
                el.scrollIntoView({
                    behavior: 'smooth'
                })
        } else
            location.hash = id;
    }
    window.srch = function(e) {
        e.preventDefault();
        renderResults();
        if (hits.length === 1 || hits.length > 1)
            openHit(hits[0]);
        return false
    }
    ;
    $('q').addEventListener('input', renderResults);
    $('q').addEventListener('focus', () => {
        if ($('q').value.trim())
            renderResults()
    }
    );
    box.addEventListener('click', e => {
        const b = e.target.closest('button[data-i]');
        if (b)
            openHit(hits[+b.dataset.i])
    }
    );
    document.addEventListener('click', e => {
        if (!sr.contains(e.target))
            box.style.display = 'none'
    }
    );
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape')
            box.style.display = 'none'
    }
    );

    applyLang();
}
)();
