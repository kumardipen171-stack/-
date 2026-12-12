/* auth.js — admin/login.html को लगइन, प्रारम्भिक खाता र पासवर्ड पुन: प्राप्ति (सर्भर API) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var resetToken = null;

  function lm(id, t, ok) {
    var m = $(id);
    m.style.display = t ? 'block' : 'none';
    m.textContent = t || '';
    m.style.background = ok ? '#e8fadf' : '';
    m.style.color = ok ? '#4ea81b' : '';
  }
  window.goSite = function () { location.href = '/index.html'; };

  window.fpView = function (v) {
    ['login', 'forgot', 'reset', 'setup'].forEach(function (k) {
      $('v' + k.charAt(0).toUpperCase() + k.slice(1)).style.display = k === v ? 'block' : 'none';
    });
    ['lmsg', 'fmsg', 'rmsg', 'smsg'].forEach(function (id) { lm(id, ''); });
    if (v !== 'reset') { $('fn1').value = ''; $('fn2').value = ''; resetToken = null; }
    if (v === 'forgot') { $('fu').value = $('lu').value.trim(); setTimeout(function () { ($('fu').value ? $('fph') : $('fu')).focus(); }, 30); }
    if (v === 'login') { ['fph', 'fem'].forEach(function (id) { $(id).value = ''; }); }
  };

  window.doLogin = function () {
    var u = $('lu').value.trim(), p = $('lp').value;
    if (!u || !p) { lm('lmsg', 'प्रयोगकर्ता नाम र पासवर्ड भर्नुहोस्।'); return; }
    BPStore.api('/auth/login', 'POST', { u: u, p: p }).then(function (j) {
      if (j.ok) { location.href = '/admin/dashboard.html'; return; }
      if (j.needs_setup) { fpView('setup'); return; }
      lm('lmsg', j.error || 'लगइन असफल भयो।');
    });
  };

  window.doSetup = function () {
    var u = $('su').value.trim(), p1 = $('sw1').value, p2 = $('sw2').value;
    if (p1 !== p2) { lm('smsg', 'दुवै पासवर्ड मिलेन।'); return; }
    BPStore.api('/auth/setup', 'POST', {
      u: u, p: p1, name: $('sn').value, pos: $('sp').value, ph: $('sph').value, em: $('sem').value
    }).then(function (j) {
      if (j.ok) { location.href = '/admin/dashboard.html'; return; }
      lm('smsg', j.error || 'खाता बनाउन सकिएन।');
    });
  };

  window.fpVerify = function () {
    var u = $('fu').value.trim(), ph = $('fph').value, em = $('fem').value.trim();
    if (!u || !ph || !em) { lm('fmsg', 'प्रयोगकर्ता नाम, मोबाइल नं. र इमेल तीनै भर्नुहोस्।'); return; }
    BPStore.api('/auth/forgot-verify', 'POST', { u: u, ph: ph, em: em }).then(function (j) {
      if (!j.ok) { lm('fmsg', j.error || 'प्रमाणित हुन सकेन।'); return; }
      var keep = u;
      fpView('reset');
      resetToken = j.token;
      $('lu').value = keep;
      $('fn1').focus();
    });
  };

  window.fpSave = function () {
    if (!resetToken) { fpView('forgot'); return; }
    var a = $('fn1').value, b = $('fn2').value;
    if (a.length < 6) { lm('rmsg', 'पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ।'); return; }
    if (a !== b) { lm('rmsg', 'दुवै पासवर्ड मिलेन।'); return; }
    BPStore.api('/auth/forgot-reset', 'POST', { token: resetToken, p: a }).then(function (j) {
      if (!j.ok) { lm('rmsg', j.error || 'पासवर्ड परिवर्तन भएन।'); return; }
      var u = $('lu').value;
      fpView('login');
      $('lu').value = u; $('lp').value = '';
      lm('lmsg', 'पासवर्ड परिवर्तन भयो ✔ अब नयाँ पासवर्डले लग-इन गर्नुहोस्।', true);
      $('lp').focus();
    });
  };

  ['fu', 'fph', 'fem'].forEach(function (id) { $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') fpVerify(); }); });
  ['fn1', 'fn2'].forEach(function (id) { $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') fpSave(); }); });
  ['lu', 'lp'].forEach(function (id) { $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') doLogin(); }); });
  ['su', 'sn', 'sp', 'sph', 'sem', 'sw1', 'sw2'].forEach(function (id) { $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') doSetup(); }); });

  BPStore.api('/session').then(function (j) {
    if (j.ok && j.user) { location.replace('/admin/dashboard.html'); return; }
    if (j.ok && j.needs_setup) { fpView('setup'); return; }
    var q = location.search;
    if (/idle=1/.test(q)) lm('lmsg', 'निष्क्रिय रहेकाले सुरक्षाको लागि स्वतः लग आउट भयो। फेरि लग-इन गर्नुहोस्।');
  });
})();
