/* प्रशासन ड्यासबोर्डको JavaScript (store.js र common.js पछि लोड हुन्छ) */
const EMO={"bx-home-alt-2": "🏠", "bx-group": "👥", "bx-file": "📄", "bx-calendar-check": "📅", "bx-notification": "🔔", "bx-task": "✅", "bx-wallet": "💰", "bx-user": "👤", "bx-folder": "📁", "bx-bar-chart-alt-2": "📊", "bx-user-circle": "👤", "bx-cog": "⚙️", "bx-buildings": "🏛️", "bx-menu": "☰", "bx-user-plus": "➕", "bx-baby-carriage": "👶", "bx-plus-medical": "➕", "bx-heart": "❤️", "bx-transfer": "🔄", "bx-id-card": "🪪", "bx-search": "🔍", "bx-bell": "🔔", "bx-expand": "⛶"};
const $=id=>document.getElementById(id);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const J=(k,d)=>{try{const v=JSON.parse(BPStore.get(k));return v==null?d:v}catch(e){return d}};
const W=(k,v)=>{try{const ok=BPStore.set(k,JSON.stringify(v));if(k==='bp_users'&&Array.isArray(v))v.forEach(u=>{delete u.p});return ok!==false}catch(e){alert('सेभ गर्न सकिएन।');return false}};
const ST=['नयाँ','प्रक्रियामा','स्वीकृत','अस्वीकृत'];
const BSY=[{y:2083,s:Date.UTC(2026,3,14),m:[31,31,32,31,31,31,30,29,30,29,30,30]},{y:2084,s:Date.UTC(2027,3,14),m:[31,31,32,31,31,30,30,30,29,30,30,30]}];
const BSM=['बैशाख','जेठ','असार','साउन','भदौ','असोज','कार्तिक','मंसिर','पौष','माघ','फागुन','चैत'];
const ndg=n=>String(n).replace(/\d/g,c=>'०१२३४५६७८९'[c]);
function bsParts(t){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kathmandu'}).format(new Date(t)).split('-').map(Number);const u=Date.UTC(p[0],p[1]-1,p[2]);for(const Y of BSY){let off=Math.round((u-Y.s)/864e5);if(off<0||off>=Y.m.reduce((x,y)=>x+y,0))continue;let k=0;while(off>=Y.m[k]){off-=Y.m[k];k++}return{y:Y.y,m:k,d:off+1}}return null}
const dt=t=>{if(!t)return'';try{const b=bsParts(t);if(b)return ndg(b.y)+' '+BSM[b.m]+' '+ndg(b.d)}catch(e){}return new Date(t).toLocaleDateString('ne-NP')};
const pill=s=>`<span class="pill ${s==='स्वीकृत'?'approved':s==='अस्वीकृत'?'rejected':'pending'}">${E(s||'नयाँ')}</span>`;
const act=(ic,t,d)=>`<div class="activity"><div class="activity-icon">${T3(ic==='bx-bell'?'notices':ic==='bx-file'?'recommendations':'dashboard',36)}</div><div><b>${E(t)}</b><small>${E(d)}</small></div></div>`;

let CT=J('bp_content',{});
let US=J('bp_users',[]);
US.forEach(u=>{if(Array.isArray(u.perms)){const mp={content:['notices','media','site','employees'],docs:['budget','documents'],media:['media','site'],design:['site'],apps:['recommendations','events']},o={dashboard:'view'};u.perms.forEach(k=>(mp[k]||[]).forEach(p=>o[p]='edit'));u.perms=o}});
let APPS=J('bp_apps',[]);
const NVF0=[{k:'rn',l:'निवेदकको नाम',t:'text',r:1,core:1},{k:'rp',l:'मोबाइल',t:'tel'},{k:'re',l:'इमेल',t:'email'},{k:'ra',l:'ठेगाना',t:'text'},{k:'rs',l:'सेवा',t:'service',core:1},{k:'rd',l:'थप विवरण',t:'text'}];
let NVF=J('bp_nvfields',null);if(!Array.isArray(NVF)||!NVF.length)NVF=JSON.parse(JSON.stringify(NVF0));let REPS=J('bp_reps',[]);let CHAL=J('bp_chalani',[]);(function(){let ch=false;CHAL.forEach(c=>{const v=String(c.no).trim();if(/^\d+$/.test(v)&&+v>=1001){const n=+v-1000;c.no=n<10?'0'+n:String(n);ch=true}});if(ch)W('bp_chalani',CHAL)})();
function nextAppId(p,list){let m=0;list.forEach(a=>{const r=new RegExp('^'+p+'-(\\d{1,4})$').exec(String(a.id));if(r)m=Math.max(m,+r[1])});const n=m+1;return p+'-'+(n<10?'0'+n:n)}
(function(){const old=APPS.filter(a=>/^(BP|SS)-\d{5,}$/.test(String(a.id))).sort((x,y)=>(x.t||0)-(y.t||0));if(!old.length)return;old.forEach(a=>{const nid=nextAppId(a.id.slice(0,2),APPS);CHAL.forEach(c=>{if(c.app===a.id)c.app=nid});a.id=nid});W('bp_apps',APPS);W('bp_chalani',CHAL)})();
let CIT=J('bp_citizens',[]);
let PLANS=J('bp_plans',[]);
let ME=null;
const DEFC=()=>{try{return parent.BP_DEF||{}}catch(e){return{}}};
const ARR=k=>Array.isArray(CT[k])?CT[k]:JSON.parse(JSON.stringify(DEFC()[k]||[]));
const save=(k,v)=>{CT[k]=v;return W('bp_content',CT)};
const saveApps=()=>W('bp_apps',APPS);


function recWarn(){}
/* लगइन / पासवर्ड भुलेमा प्रक्रिया अब admin/login.html (js/auth.js) मा छ */
function goSite(){location.href='/index.html'}
async function logout(why){
 try{await BPStore.flushAll()}catch(e){}
 try{await BPStore.api('/auth/logout','POST',{})}catch(e){}
 ME=null;location.href='/admin/login.html'+(why?('?'+why+'=1'):'');
}
/* auto logout when idle: admin 30 min, other users 10 min */
let IDLE_LAST=Date.now(),IDLE_T=0;
const idleLimit=()=>(ME&&ME.r==='admin'?30:10)*60000;
function idleTouch(){IDLE_LAST=Date.now()}
['mousemove','mousedown','keydown','scroll','touchstart','click'].forEach(ev=>addEventListener(ev,idleTouch,true));
function idleCheck(){
 if(!ME)return;
 if(Date.now()-IDLE_LAST>=idleLimit()){closeModal();logout('idle')}
}
function idleStart(){IDLE_LAST=Date.now();if(!IDLE_T)IDLE_T=setInterval(idleCheck,5000)}


/* navigation */
document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>show(a.dataset.page)));
$('hamb').onclick=()=>$('sidebar').classList.toggle('open');
$('ov').onclick=()=>$('sidebar').classList.remove('open');

const LOGO_SVG='';
const avatarSVG=n=>{const ch=E(String(n||'?').trim().charAt(0)),hue=[...String(n||'')].reduce((a,c)=>a+c.charCodeAt(0),0)%360;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="hsl(${hue},55%,50%)"/><text x="50" y="64" text-anchor="middle" font-size="46" font-weight="700" fill="#fff" font-family="Noto Sans Devanagari,sans-serif">${ch}</text></svg>`};
const svgURL=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
['loginLogo'].forEach(id=>{const el=$(id);if(el)el.style.display='none'});
/* renderers */
function dash(){
 $('s1').textContent=CIT.length;$('s2').textContent=APPS.length;$('s3').textContent=PLANS.length;$('s4').textContent=ARR('notices').filter(n=>n.st!=='ड्राफ्ट').length;
 $('recent').innerHTML=APPS.slice(-5).reverse().map(a=>`<tr><td>${E(a.id)}</td><td><strong>${E(a.n)}</strong></td><td>${E(a.s)}</td><td>${dt(a.t)}</td><td>${pill(a.st)}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">कुनै निवेदन छैन</td></tr>';
 const items=APPS.slice(-3).reverse().map(a=>act('bx-file',`${a.n} — ${a.s}`,'निवेदन दर्ता भयो')).concat(ARR('notices').slice(-2).reverse().map(n=>act('bx-bell',n.t,'सूचना प्रकाशित')));
 $('acts').innerHTML=items.join('')||'<div class="empty">कुनै गतिविधि छैन</div>';
 bell();
}
function bellData(){const seen=+(localStorage.getItem('bp_bell_seen')||0);const p=APPS.filter(a=>a.st!=='स्वीकृत'&&a.st!=='अस्वीकृत');return{p,n:p.filter(a=>(a.t||0)>seen).length}}
function bell(){try{const c=$('bellCnt');if(!c)return;const d=bellData();c.textContent=d.n>9?'9+':d.n;c.style.display=d.n?'grid':'none';$('bellBtn').classList.toggle('ring',d.n>0);$('bellBox').innerHTML='<div class="bh">🔔 सूचना ('+d.p.length+' नयाँ निवेदन)</div>'+(d.p.slice(-8).reverse().map(a=>`<div class="bi" onclick="bellGo()"><b>${E(a.n)}</b> — ${E(a.s)}<small>${dt(a.t)} · नयाँ निवेदन आएको छ</small></div>`).join('')||'<div class="be">कुनै नयाँ सन्देश छैन</div>')}catch(e){}}
function bellToggle(e){e.stopPropagation();const b=$('bellBox');b.classList.toggle('open');if(b.classList.contains('open')){try{localStorage.setItem('bp_bell_seen',Math.max(0,...APPS.map(a=>a.t||0)))}catch(x){}bell()}}
function bellGo(){$('bellBox').classList.remove('open');show('recommendations')}
document.addEventListener('click',e=>{const b=$('bellBox');if(b&&!e.target.closest('.bellw'))b.classList.remove('open')});
setInterval(()=>{try{if(!ME)return;const x=J('bp_apps',APPS);if(JSON.stringify(x)!==JSON.stringify(APPS)){APPS=x;bell();syncCit();renderCit();dash();renderRecs();renderEvents()}}catch(e){}},4000);
function nextChalNo(){const n=CHAL.map(c=>/^\d+$/.test(String(c.no).trim())?parseInt(c.no,10):0).filter(x=>x>=1&&x<1001);const v=n.length?Math.max(...n)+1:1;return v<10?'0'+v:String(v)}
function chDt(c,a){const v=String(c&&c.dt||'').trim();return v&&!/^\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4}$/.test(v)?v:dt((a&&(a.at||a.t))||Date.now())}
function autoChal(a){
 if(CHAL.some(c=>c.app===a.id))return;
 const ex=a.extra||{};
 CHAL.push({app:a.id,no:nextChalNo(),dt:dt(Date.now()),mt:'',md:'',sub:a.s||'',addr:ex.addr||a.ad||'',to:''});
 W('bp_chalani',CHAL);
}
function setSt(i,v){
 if(v==='स्वीकृत'&&APPS[i].st!=='स्वीकृत'&&!vwAll(APPS[i])){alert('पहिले सबै संलग्न फाइल हेर्नुहोस्। त्यसपछि मात्र स्वीकृत/सिफारिस गर्न मिल्छ।');renderRecs();return}
 if(v==='स्वीकृत'){
  let k=0;const AR=REPS.filter(x=>x.on!==false);
  if(AR.length>1){k=(parseInt(prompt('सिफारिसमा सही गर्ने प्रतिनिधिको नम्बर:\n'+AR.map((x,j)=>(j+1)+'. '+x.n).join('\n'),'1'))||0)-1;if(!AR[k]){renderRecs();return}}
  if(AR[k])APPS[i].rep=AR[k];
 }
 APPS[i].st=v;
 if(v==='स्वीकृत'||v==='अस्वीकृत'){APPS[i].by=ME?ME.u:'';APPS[i].at=Date.now()}
 if(v==='स्वीकृत'&&APPS[i].chal!==false)autoChal(APPS[i]);
 else{delete APPS[i].rj}
 saveApps();renderRecs();dash();renderEvents();
}
/* रुजु: प्रतिनिधिले (प्रतिनिधि नभए कर्मचारीले) रुजु गरेपछि मात्र निवेदकलाई इमेल/SMS जान्छ */
function rujju(i){
 const a=APPS[i];if(!a||a.st!=='स्वीकृत')return;
 let who='';
 const AR=REPS.filter(x=>x.on!==false);
 if(AR.length||a.rep){
  let r=a.rep;
  if(!r){const k=(parseInt(prompt('रुजु गर्ने प्रतिनिधिको नम्बर:\n'+AR.map((x,j)=>(j+1)+'. '+x.n).join('\n'),'1'))||0)-1;if(!AR[k])return;r=AR[k];a.rep=r}
  if(!confirm('प्रतिनिधि '+r.n+' ले यो सिफारिस रुजु गरेको पुष्टि गर्नुहुन्छ?'))return;
  who=r.n+' (प्रतिनिधि)';
 }else{
  if(!confirm('प्रतिनिधि थपिएको छैन। कर्मचारीको तर्फबाट रुजु गर्ने हो?'))return;
  who=(ME&&(ME.name||ME.u)||'कर्मचारी')+' (कर्मचारी)';
 }
 a.rj={by:who,at:Date.now()};
 saveApps();renderEvents();renderRecs();
 const g=gx(a);
 if(g.em)recMail(i);else if(a.p)recSms(i);else alert('रुजु भयो। निवेदकको इमेल/मोबाइल नभएकाले सन्देश पठाइएन।');
}
function delApp(i){if(!confirm('यो निवेदन हटाउने हो?'))return;APPS.splice(i,1);saveApps();renderAll()}
/* निवेदक / म्यानुअल दर्ता भएका व्यक्तिलाई स्वतः नागरिक व्यवस्थापनमा थप्ने */
function syncCit(){
 let ch=false,ap=false;
 APPS.forEach(a=>{
  if(!a||a.cs||!a.n)return;
  const ex=a.extra||{},cz=(ex.cz||'').trim(),ad=(ex.addr||a.ad||ex.ad||'').trim(),ph=(a.p||'').trim(),nm=a.n.trim();
  let c=CIT.find(x=>(cz&&x.c&&x.c.trim()===cz)||(!cz&&x.n.trim()===nm&&(x.p||'').trim()===ph));
  if(c){if(!c.c&&cz){c.c=cz;ch=true}if(!c.a&&ad){c.a=ad;ch=true}if(!c.p&&ph){c.p=ph;ch=true}}
  else{CIT.push({n:nm,c:cz,a:ad,p:ph,src:'निवेदन '+a.id,g:(ex.form&&(ex.form.ap_gen||ex.form.gen))||'',w:String(ex.wd||'').trim(),at:a.t||Date.now()});ch=true}
  a.cs=1;ap=true;
 });
 if(ch)W('bp_citizens',CIT);
 if(ap)saveApps();
}
function addCit(){const n=$('c_n').value.trim();if(!n){alert('नाम भर्नुहोस्');return}CIT.push({n,c:$('c_c').value.trim(),a:$('c_a').value.trim(),p:$('c_p').value.trim(),g:$('c_g').value,w:$('c_w').value.trim(),at:Date.now()});W('bp_citizens',CIT);['c_n','c_c','c_a','c_p','c_w','c_g'].forEach(x=>$(x).value='');renderCit();dash()}
function delCit(i){if(!confirm('हटाउने हो?'))return;CIT.splice(i,1);W('bp_citizens',CIT);renderCit();dash()}
function renderNotices(){$('noticeList').innerHTML=listItems('notices',0,true);$('newsList').innerHTML=listItems('news',0,true)}
async function addNews(key,tid,did,iid,fid){
 const t=$(tid).value.trim();if(!t){alert('शीर्षक भर्नुहोस्');return}
 const item={t,d:$(did).value.trim(),file:null,img:''};const se=$(tid.charAt(0)+'_st');if(se)item.st=se.value;
 const fi=$(iid).files[0],ff=$(fid).files[0];
 if(fi){const d=await readImgW(fi,900);if(!d)return;item.img=d}
 if(ff){const d=await readFileP(ff);if(!d)return;item.file=d}
 const arr=ARR(key).slice();arr.push(item);
 if(save(key,arr)){[tid,did,iid,fid].forEach(x=>$(x).value='');if(se)se.selectedIndex=0;renderNotices();dash()}
}
function renderBudget(){
 const tot=PLANS.reduce((s,p)=>s+(+p.a||0),0);
 $('budStats').innerHTML=[['कुल योजना रकम',`रु. ${tot.toLocaleString('en-US')}`,'green','bx-wallet'],['योजना संख्या',PLANS.length,'blue','bx-task'],['प्रकाशित प्रतिवेदन',ARR('budget').length,'purple','bx-file']]
  .map(([l,v,c,ic])=>`<div class="card stat tilt"><div><div class="stat-label">${l}</div><div class="stat-num">${v}</div></div><div class="stat-icon ${c}"><i>${EMO[ic]||'📌'}</i></div></div>`).join('');
 $('budList').innerHTML=listItems('budget',0,true);
}
function addPlan(){const t=$('pl_t').value.trim();if(!t){alert('योजनाको नाम भर्नुहोस्');return}PLANS.push({t,a:$('pl_a').value,x:$('pl_x').value,s:$('pl_s').value});W('bp_plans',PLANS);['pl_t','pl_a','pl_x'].forEach(x=>$(x).value='');renderPlans();renderBudget();dash()}
function delPlan(i){if(!confirm('हटाउने हो?'))return;PLANS.splice(i,1);W('bp_plans',PLANS);renderPlans();renderBudget();dash()}
function renderDocs(){$('docList').innerHTML=listItems('pubs',0,true)}

/* generic content actions */
function addItem(key,tid,did){
 const t=$(tid).value.trim();if(!t){alert('शीर्षक भर्नुहोस्');return}
 const arr=ARR(key).slice();arr.push({t,d:did?$(did).value.trim():''});
 if(save(key,arr)){$(tid).value='';if(did)$(did).value='';renderNotices();renderBudget();renderDocs();renderSite();dash()}
}
function addFile(key,tid,did,fid){
 const t=$(tid).value.trim();if(!t){alert('शीर्षक भर्नुहोस्');return}
 const f=$(fid).files[0];
 const finish=file=>{
  const arr=ARR(key).slice();arr.push({t,d:did?$(did).value.trim():'',file});
  if(save(key,arr)){$(tid).value='';if(did)$(did).value='';$(fid).value='';renderBudget();renderDocs();dash()}
 };
 if(!f){finish(null);return}
 if(f.size>1.5e6){alert('फाइल १.५ MB भन्दा सानो हुनुपर्छ');return}
 const r=new FileReader();r.onload=()=>finish({name:f.name,data:r.result});r.readAsDataURL(f);
}
function delItem(key,i){
 if(!confirm('हटाउने हो?'))return;
 const arr=ARR(key).slice();arr.splice(i,1);save(key,arr);
 if(key==='notices'||key==='news')renderNotices();
 if(key==='budget')renderBudget();
 if(key==='pubs')renderDocs();
 if(key==='team')renderEmp();
 dash();renderMedia();renderSite();
}
function attList(a){const e=a.extra||{};const out=(e.files||[]).map(f=>({label:f.label,name:f.name,data:f.data}));(e.nata||[]).forEach(p=>[['photo','फोटो'],['czf','नागरिकता (अगाडि)'],['czb','नागरिकता (पछाडि)']].forEach(([k,l])=>{if(p[k])out.push({label:p.n+' ('+p.rel+') — '+l,name:p[k].name,data:p[k].data})}));(e.members||[]).forEach(m=>{if(m.file)out.push({label:'अन्य: '+m.n+(m.rel?' ('+m.rel+')':'')+' नागरिकता',name:m.file.name,data:m.file.data})});return out}
function vwAll(a){const n=attList(a).length;return (a.vw||[]).filter(k=>k<n).length>=n}
function vkBox(a,i){const n=attList(a).length;if(!n)return '';const seen=(a.vw||[]).filter(k=>k<n).length,ok=seen>=n,done=a.st==='स्वीकृत';return `<br><label style="display:flex;gap:6px;align-items:center;margin-top:6px;font-size:.85em;${ok||done?'cursor:pointer':'opacity:.6'}"><input type="checkbox" style="width:auto"${done?' checked':''}${ok&&!done?'':' disabled'} onchange="setVk(${i})"> सबै कागजात हेरेँ — स्वीकृत गर्ने</label>${ok?'':`<small class="muted">पहिले सबै फाइल खोल्नुहोस् (${seen}/${n})</small>`}`}
function setVk(i){const a=APPS[i];if(!a||!vwAll(a)){renderRecs();return}setSt(i,'स्वीकृत')}
function dlAttach(i,k){const a=APPS[i],f=attList(a)[k];if(!f)return;
 a.vw=a.vw||[];const first=a.vw.indexOf(k)<0;if(first){a.vw.push(k);saveApps()}
 const old=document.getElementById('attViewer');if(old)old.remove();
 const m=(String(f.data).match(/^data:([^;,]+)/)||[])[1]||'',isImg=/^image\//.test(m);
 const w=document.createElement('div');w.id='attViewer';w.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;padding:12px';
 const bar=document.createElement('div');bar.style.cssText='color:#fff;font-weight:600;margin-bottom:8px;display:flex;gap:12px;align-items:center;max-width:100%';
 const t=document.createElement('span');t.textContent=a.n+' — '+f.label;const c=document.createElement('button');c.textContent='✕ बन्द गर्नुहोस्';c.className='btn danger';
 const close=()=>{w.remove();document.removeEventListener('keydown',esc);if(first)renderRecs()};const esc=e=>{if(e.key==='Escape')close()};
 c.onclick=close;document.addEventListener('keydown',esc);w.addEventListener('click',e=>{if(e.target===w)close()});
 bar.appendChild(t);bar.appendChild(c);w.appendChild(bar);
 let v;if(isImg){v=document.createElement('img');v.src=f.data;v.style.cssText='max-width:100%;max-height:calc(100vh - 70px);object-fit:contain;background:#fff'}
 else{v=document.createElement('iframe');v.src=f.data;v.style.cssText='width:min(960px,100%);flex:1;border:0;background:#fff'}
 w.appendChild(v);document.body.appendChild(w)}
function viewAll(i){const a=APPS[i],L=attList(a);if(!L.length)return;
 a.vw=a.vw||[];let first=false;L.forEach((f,k)=>{if(a.vw.indexOf(k)<0){a.vw.push(k);first=true}});if(first)saveApps();
 const old=document.getElementById('attViewer');if(old)old.remove();
 const w=document.createElement('div');w.id='attViewer';w.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;padding:12px';
 const bar=document.createElement('div');bar.style.cssText='color:#fff;font-weight:600;margin-bottom:8px;display:flex;gap:12px;align-items:center;max-width:100%';
 const t=document.createElement('span');t.textContent=a.n+' — सबै कागजात ('+L.length+')';const c=document.createElement('button');c.textContent='✕ बन्द गर्नुहोस्';c.className='btn danger';
 const close=()=>{w.remove();document.removeEventListener('keydown',esc);if(first)renderRecs()};const esc=e=>{if(e.key==='Escape')close()};
 c.onclick=close;document.addEventListener('keydown',esc);w.addEventListener('click',e=>{if(e.target===w)close()});
 bar.appendChild(t);bar.appendChild(c);w.appendChild(bar);
 const sc=document.createElement('div');sc.style.cssText='width:min(960px,100%);flex:1;overflow-y:auto;background:#222;padding:10px;border-radius:8px';
 L.forEach((f,k)=>{const box=document.createElement('div');box.style.cssText='margin-bottom:18px;text-align:center';
  const h=document.createElement('div');h.textContent=(k+1)+'. '+f.label;h.style.cssText='color:#fff;font-weight:600;margin-bottom:6px';box.appendChild(h);
  const m=(String(f.data).match(/^data:([^;,]+)/)||[])[1]||'';let v;
  if(/^image\//.test(m)){v=document.createElement('img');v.src=f.data;v.style.cssText='max-width:100%;background:#fff'}
  else{v=document.createElement('iframe');v.src=f.data;v.style.cssText='width:100%;height:80vh;border:0;background:#fff'}
  box.appendChild(v);sc.appendChild(box)});
 w.appendChild(sc);document.body.appendChild(w)}
function dlAttachNamed(i,k){const a=APPS[i],f=attList(a)[k];if(!f)return;if(!(a.vw||[]).includes(k)){alert('पहिले यो फाइल हेर्नुहोस्।');return}
 const m=String(f.name||'').match(/\.[A-Za-z0-9]+$/),mt=(String(f.data).match(/^data:([^;,]+)/)||[])[1]||'',ext=m?m[0]:(mt==='application/pdf'?'.pdf':mt==='image/png'?'.png':mt.indexOf('image/')===0?'.jpg':'');
 const nm=(a.n+' - '+f.label).replace(/[\\/:*?"<>|]+/g,'_')+ext;
 const x=document.createElement('a');x.href=f.data;x.download=nm;document.body.appendChild(x);x.click();x.remove()}
function dlf(key,i){const f=ARR(key)[i].file;if(!f)return;const a=document.createElement('a');a.href=f.data;a.download=f.name;document.body.appendChild(a);a.click();a.remove()}
function addEmp(){
 const n=$('e_n').value.trim();if(!n){alert('नाम भर्नुहोस्');return}
 const base={n,r:$('e_r').value.trim(),p:$('e_p').value.trim(),e:$('e_e').value.trim(),ac:$('e_ac')?$('e_ac').value:'सक्रिय',img:''};
 const f=$('e_i').files[0];
 const finish=()=>{const arr=ARR('team').slice();arr.push(base);if(save('team',arr)){['e_n','e_r','e_p','e_e'].forEach(x=>$(x).value='');$('e_i').value='';renderEmp()}};
 if(!f){finish();return}
 const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{
  const s=Math.min(1,600/Math.max(im.width,im.height));const c=document.createElement('canvas');
  c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
  base.img=c.toDataURL('image/jpeg',0.8);finish()};im.src=r.result};r.readAsDataURL(f);
}

/* ---------- रिपोर्ट ---------- */
let RTAB='all',REPCUR=null;
const RTABS=[['all','सबै रिपोर्ट'],['cit','१. नागरिक'],['app','२. निवेदन तथा सिफारिस'],['plan','३. योजना तथा बजेट'],['evt','४. घटना दर्ता'],['not','५. सूचना तथा समाचार'],['stf','६. कर्मचारी तथा प्रयोगकर्ता']];
const rn=n=>(+n||0).toLocaleString('en-US');
const asc=v=>String(v==null?'':v).replace(/[०-९]/g,c=>'०१२३४५६७८९'.indexOf(c));
const appOfCit=c=>{const m=/निवेदन\s+(\S+)/.exec(c.src||'');return m?APPS.find(x=>x.id===m[1]):null};
function gOf(c){let g=c.g;if(!g){const a=appOfCit(c),f=(a&&a.extra&&a.extra.form)||{};g=f.ap_gen||f.gen||f.child_gen||''}return g==='पुरुष'||g==='महिला'?g:'अन्य / नखुलेको'}
function wOf(c){let w=c.w;if(!w){const a=appOfCit(c);w=(a&&a.extra&&a.extra.wd)||''}w=asc(w).trim();return w||'नखुलेको'}
const wLab=k=>k==='नखुलेको'?k:'वडा '+ndg(k);
const wSort=(a,b)=>(isNaN(+a)?999:+a)-(isNaN(+b)?999:+b);
function cAt(c){if(c.at)return c.at;const a=appOfCit(c);return a&&a.t?a.t:0}
function mKey(t){const b=bsParts(t);if(b)return[b.y*100+b.m,BSM[b.m]+' '+ndg(b.y)];const d=new Date(t);return[d.getFullYear()*100+d.getMonth(),d.toLocaleDateString('ne-NP',{month:'long',year:'numeric'})]}
const tm=t=>{try{return new Date(t).toLocaleTimeString('en-GB',{timeZone:'Asia/Kathmandu',hour:'2-digit',minute:'2-digit'})}catch(e){return''}};
const isDraft=x=>x&&x.st==='ड्राफ्ट';
function evtOf(a){const n=String(a.s||'');if(/विच्छेद/.test(n))return 3;if(/जन्म/.test(n))return 0;if(/मृत्यु/.test(n))return 1;if(/विवाह/.test(n))return 2;if(/बसाइँ|बसाई/.test(n))return 4;return -1}
const EVN=['जन्म दर्ता','मृत्यु दर्ता','विवाह दर्ता','सम्बन्ध विच्छेद दर्ता','बसाइँसराइ'];
const isPend=a=>a.st!=='स्वीकृत'&&a.st!=='अस्वीकृत';

function repCit(){
 const now=Date.now(),by={},cn={'पुरुष':0,'महिला':0,'अन्य / नखुलेको':0};
 const rows=CIT.map(c=>({c,g:gOf(c),w:wOf(c),at:cAt(c)}));
 rows.forEach(r=>{cn[r.g]++;const b=by[r.w]=by[r.w]||{t:0,'पुरुष':0,'महिला':0,'अन्य / नखुलेको':0};b.t++;b[r.g]++});
 const wk=Object.keys(by).sort(wSort);
 const nw=rows.filter(r=>r.at&&now-r.at<=30*864e5).sort((a,b)=>b.at-a.at);
 const wr=wk.map(k=>[wLab(k),by[k].t,by[k]['पुरुष'],by[k]['महिला'],by[k]['अन्य / नखुलेको']]);
 if(wk.length)wr.push(['जम्मा',rows.length,cn['पुरुष'],cn['महिला'],cn['अन्य / नखुलेको']]);
 return{title:'नागरिक व्यवस्थापन रिपोर्ट',
  cards:[['कुल नागरिक',rn(CIT.length),'purple','bx-group'],['पुरुष',rn(cn['पुरुष']),'blue','bx-user'],['महिला',rn(cn['महिला']),'orange','bx-user'],['अन्य / नखुलेको',rn(cn['अन्य / नखुलेको']),'green','bx-user'],['नयाँ दर्ता (पछिल्लो ३० दिन)',rn(nw.length),'green','bx-user-plus']],
  tables:[{h:'वडा अनुसार नागरिक विवरण',head:['वडा','कुल','पुरुष','महिला','अन्य / नखुलेको'],rows:wr},
   {h:'नयाँ दर्ता भएका नागरिक (पछिल्लो ३० दिन)',head:['नाम','नागरिकता नं.','वडा','दर्ता मिति'],rows:nw.map(r=>[r.c.n,r.c.c||'',wLab(r.w),dt(r.at)])}],
  xt:[{h:'नागरिक पूर्ण सूची',head:['क्र.सं.','नाम','नागरिकता नं.','लिङ्ग','वडा','ठेगाना','सम्पर्क','दर्ता मिति'],rows:rows.map((r,i)=>[i+1,r.c.n,r.c.c||'',r.g,wLab(r.w),r.c.a||'',r.c.p||'',r.at?dt(r.at):''])}],
  note:'Excel / PDF मा नागरिकको पूर्ण सूची पनि समावेश हुन्छ। लिङ्ग / वडा नखुलेका पुराना नागरिकलाई "नागरिक व्यवस्थापन → सम्पादन" बाट थप्न सकिन्छ।'};
}
function repApp(){
 const A=APPS,ap=A.filter(a=>a.st==='स्वीकृत').length,rj=A.filter(a=>a.st==='अस्वीकृत').length,pd=A.filter(isPend).length;
 const mo={},sv={};
 A.forEach(a=>{const[k,l]=mKey(a.t||Date.now());const m=mo[k]=mo[k]||{l,t:0,a:0,p:0,r:0};m.t++;if(a.st==='स्वीकृत')m.a++;else if(a.st==='अस्वीकृत')m.r++;else m.p++;
  const s=a.s||'अन्य';const v=sv[s]=sv[s]||{t:0,a:0,p:0,r:0};v.t++;if(a.st==='स्वीकृत')v.a++;else if(a.st==='अस्वीकृत')v.r++;else v.p++});
 const mr=Object.keys(mo).sort((a,b)=>a-b).map(k=>[mo[k].l,mo[k].t,mo[k].a,mo[k].p,mo[k].r]);
 return{title:'निवेदन तथा सिफारिस रिपोर्ट',
  cards:[['कुल निवेदन',rn(A.length),'purple','bx-file'],['स्वीकृत निवेदन',rn(ap),'green','bx-task'],['बाँकी निवेदन',rn(pd),'orange','bx-calendar-check'],['अस्वीकृत निवेदन',rn(rj),'blue','bx-file']],
  tables:[{h:'स्थिति अनुसार निवेदन',head:['स्थिति','संख्या'],rows:ST.map(x=>[x,A.filter(a=>(a.st||'नयाँ')===x).length]).concat([['जम्मा',A.length]])},
   {h:'महिनाअनुसार निवेदन रिपोर्ट',head:['महिना','कुल','स्वीकृत','बाँकी','अस्वीकृत'],rows:mr},
   {h:'सेवा अनुसार निवेदन',head:['सेवा','कुल','स्वीकृत','बाँकी','अस्वीकृत'],rows:Object.keys(sv).map(k=>[k,sv[k].t,sv[k].a,sv[k].p,sv[k].r])}],
  note:'"बाँकी" मा स्थिति नयाँ तथा प्रक्रियामा रहेका निवेदन गनिन्छन्।'};
}
function repPlan(){
 const P=PLANS,done=P.filter(p=>p.s==='सम्पन्न'),on=P.filter(p=>p.s==='कार्यान्वयनमा'),left=P.filter(p=>p.s!=='सम्पन्न'&&p.s!=='कार्यान्वयनमा');
 const bud=P.reduce((x,p)=>x+(+p.a||0),0),sp=P.reduce((x,p)=>x+(+p.x||0),0);
 const sum=a=>a.reduce((x,p)=>x+(+p.a||0),0);
 const rows=P.map((p,i)=>[i+1,p.t,rn(p.a),rn(p.x),rn((+p.a||0)-(+p.x||0)),p.s||'']);
 if(P.length)rows.push(['','जम्मा',rn(bud),rn(sp),rn(bud-sp),'']);
 return{title:'योजना तथा बजेट रिपोर्ट',
  cards:[['कुल योजनाहरू',rn(P.length),'purple','bx-task'],['सम्पन्न योजना',rn(done.length),'green','bx-task'],['चालु योजना',rn(on.length),'blue','bx-task'],['बाँकी योजना',rn(left.length),'orange','bx-task'],['कुल बजेट (रु.)',rn(bud),'green','bx-wallet'],['कुल खर्च (रु.)',rn(sp),'orange','bx-wallet']],
  tables:[{h:'स्थिति अनुसार योजना',head:['स्थिति','योजना संख्या','बजेट (रु.)'],rows:[['सम्पन्न',done.length,rn(sum(done))],['चालु (कार्यान्वयनमा)',on.length,rn(sum(on))],['बाँकी (योजनाबद्ध)',left.length,rn(sum(left))]]},
   {h:'योजना सूची',head:['क्र.सं.','योजना','बजेट (रु.)','खर्च (रु.)','बाँकी रकम (रु.)','स्थिति'],rows}],
  note:'खर्च रकम "योजना" पेजमा योजना सम्पादन गरेर राख्न सकिन्छ।'};
}
function repEvt(){
 const cnt=EVN.map(()=>({t:0,a:0,p:0,r:0})),mo={};
 APPS.forEach(a=>{const e=evtOf(a);if(e<0)return;const c=cnt[e];c.t++;if(a.st==='स्वीकृत')c.a++;else if(a.st==='अस्वीकृत')c.r++;else c.p++;
  const[k,l]=mKey(a.t||Date.now());const m=mo[k]=mo[k]||{l,v:EVN.map(()=>0)};m.v[e]++});
 const mr=Object.keys(mo).sort((a,b)=>a-b).map(k=>[mo[k].l].concat(mo[k].v,[mo[k].v.reduce((x,y)=>x+y,0)]));
 return{title:'घटना दर्ता रिपोर्ट',
  cards:[['जन्म दर्ता',rn(cnt[0].t),'green','bx-baby-carriage'],['मृत्यु दर्ता',rn(cnt[1].t),'orange','bx-file'],['विवाह दर्ता',rn(cnt[2].t),'purple','bx-heart'],['सम्बन्ध विच्छेद दर्ता',rn(cnt[3].t),'blue','bx-file'],['बसाइँसराइ',rn(cnt[4].t),'green','bx-transfer']],
  tables:[{h:'घटना अनुसार दर्ता',head:['घटना','कुल','स्वीकृत','बाँकी','अस्वीकृत'],rows:EVN.map((n,i)=>[n,cnt[i].t,cnt[i].a,cnt[i].p,cnt[i].r])},
   {h:'महिनाअनुसार घटना दर्ता',head:['महिना'].concat(EVN,['जम्मा']),rows:mr}],
  note:'सेवाको नाममा जन्म / मृत्यु / विवाह / विच्छेद / बसाइँ भएका निवेदनबाट गणना गरिएको हो।'};
}
function repNot(){
 const N=ARR('notices'),W2=ARR('news'),pn=N.filter(x=>!isDraft(x)),dn=N.filter(isDraft),pw=W2.filter(x=>!isDraft(x));
 const rows=[];N.forEach(x=>rows.push(['सूचना',x.t,isDraft(x)?'ड्राफ्ट':'प्रकाशित',x.d||'']));W2.forEach(x=>rows.push(['समाचार',x.t,isDraft(x)?'ड्राफ्ट':'प्रकाशित',x.d||'']));
 rows.forEach((r,i)=>r.unshift(i+1));
 return{title:'सूचना तथा समाचार रिपोर्ट',
  cards:[['प्रकाशित सूचना',rn(pn.length),'green','bx-notification'],['ड्राफ्ट सूचना',rn(dn.length),'orange','bx-notification'],['वेबसाइटमा प्रकाशित समाचार',rn(pw.length),'blue','bx-file']],
  tables:[{h:'सूचना तथा समाचार सूची (प्रकाशित मिति सहित)',head:['क्र.सं.','प्रकार','शीर्षक','अवस्था','प्रकाशित मिति'],rows}],
  note:'ड्राफ्ट सूचना / समाचार वेबसाइटमा देखिँदैनन्। अवस्था "सूचना तथा समाचार" पेजमा थप्दा वा सम्पादन गर्दा बदल्न सकिन्छ।'};
}
function repStf(){
 const T=ARR('team'),act=T.filter(m=>m.ac!=='निष्क्रिय'),ad=US.filter(u=>u.r==='admin'),LG=J('bp_loginlog',[]).slice().reverse();
 const ok=LG.filter(l=>l.ok).length;
 return{title:'कर्मचारी तथा प्रयोगकर्ता रिपोर्ट',
  cards:[['कुल कर्मचारी',rn(T.length),'purple','bx-user'],['सक्रिय कर्मचारी',rn(act.length),'green','bx-user'],['Admin प्रयोगकर्ता',rn(ad.length),'blue','bx-user-circle'],['कुल प्रयोगकर्ता',rn(US.length),'orange','bx-user'],['लग-इन (सफल / कुल)',rn(ok)+' / '+rn(LG.length),'green','bx-id-card']],
  tables:[{h:'कर्मचारी सूची',head:['क्र.सं.','नाम','पद','फोन','इमेल','अवस्था'],rows:T.map((m,i)=>[i+1,m.n,m.r||'',m.p||'',m.e||'',m.ac==='निष्क्रिय'?'निष्क्रिय':'सक्रिय'])},
   {h:'Admin प्रयोगकर्ता',head:['नाम','प्रयोगकर्ता नाम','पद','अवस्था'],rows:ad.map(u=>[u.name||u.u,u.u,u.pos||'',u.st==='inactive'?'निष्क्रिय':'सक्रिय'])},
   {h:'Login History (पछिल्लो १०० प्रयास)',head:['मिति','समय','प्रयोगकर्ता नाम','नाम','नतिजा'],rows:LG.slice(0,100).map(l=>[dt(l.at),tm(l.at),l.u,l.n||'',l.ok?'सफल':'असफल'+(l.w?' ('+l.w+')':'')])}],
  note:'Login History यो अपडेटपछिका लग-इनबाट मात्र सुरु हुन्छ।'};
}
const REPM={cit:repCit,app:repApp,plan:repPlan,evt:repEvt,not:repNot,stf:repStf};
const repTbl=t=>`<div class="card"><div class="card-head"><h3>${E(t.h)}</h3></div><div class="tablewrap"><table><thead><tr>${t.head.map(h=>`<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map(v=>`<td>${E(v)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${t.head.length}" class="empty">विवरण छैन</td></tr>`}</tbody></table></div></div>`;
function repTab(k){RTAB=k;renderReports()}
function repModels(){return RTAB==='all'?Object.keys(REPM).map(k=>REPM[k]()):[REPM[RTAB]()]}
function renderReports(){
 if(!$('repTabs'))return;
 $('repTabs').innerHTML=RTABS.map(([k,l])=>`<button class="${k===RTAB?'btn':'btn light'}" onclick="repTab('${k}')">${l}</button>`).join('');
 const ms=REPCUR=repModels(),all=RTAB==='all';
 $('repBody').innerHTML=ms.map(m=>(all?`<h2 style="margin:26px 0 10px;color:var(--heading)">${E(m.title)}</h2>`:'')+`<div class="grid stats">${m.cards.map(([l,v,c,ic])=>`<div class="card stat tilt"><div><div class="stat-label">${E(l)}</div><div class="stat-num">${E(v)}</div></div><div class="stat-icon ${c}"><i>${EMO[ic]||'📌'}</i></div></div>`).join('')}</div>`+m.tables.concat(m.xt||[]).map(repTbl).join('')+(m.note?`<p class="muted" style="margin:4px 4px 16px">${E(m.note)}</p>`:'')).join('');
}
function repDoc(ms){
 const css='@page{size:A4;margin:14mm}body{font-family:Mangal,"Nirmala UI","Noto Sans Devanagari",sans-serif;color:#000}h1,h2,h3,p.c{text-align:center;margin:2pt 0}h1{font-size:19pt}h2{font-size:15pt;margin-top:16pt}h3{font-size:13pt;text-align:left;margin:14pt 0 4pt}table{border-collapse:collapse;width:100%;margin-bottom:10pt}td,th{border:1px solid #000;padding:3pt 6pt;font-size:10.5pt;text-align:left;vertical-align:top}th{background:#e8eefb}.pb{page-break-before:always}';
 const one=(m,i)=>{
  const body=m.cards.length?`<table><tr>${m.cards.map(c=>`<th>${E(c[0])}</th>`).join('')}</tr><tr>${m.cards.map(c=>`<td>${E(c[1])}</td>`).join('')}</tr></table>`:'';
  const tabs=m.tables.concat(m.xt||[]).map(t=>`<h3>${E(t.h)}</h3><table><tr>${t.head.map(h=>`<th>${E(h)}</th>`).join('')}</tr>${t.rows.map(r=>`<tr>${r.map(v=>`<td>${E(v)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${t.head.length}">विवरण छैन</td></tr>`}</table>`).join('');
  return `<div${i?' class="pb"':''}><h2>${E(m.title)}</h2>${body}${tabs}</div>`};
 return{css,html:`<h1>विष्णुपुर गाउँपालिका</h1><p class="c"><b>७ नं. वडा कार्यालय</b> — मिति: ${E(dt(Date.now()))}</p>`+ms.map(one).join('')};
}
const repName=()=>'report-'+RTAB+'-'+new Date().toISOString().slice(0,10);
function repXls(){
 const d=repDoc(repModels());
 const h='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>'+d.css+'</style></head><body>'+d.html+'</body></html>';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+h],{type:'application/vnd.ms-excel;charset=utf-8'}));a.download=repName()+'.xls';document.body.appendChild(a);a.click();a.remove();
}
function repPdf(){
 const d=repDoc(repModels());
 const w=window.open('','_blank');if(!w){alert('पप-अप अनुमति दिनुहोस्, त्यसपछि फेरि थिच्नुहोस्।');return}
 w.document.open();w.document.write('<!DOCTYPE html><html lang="ne"><head><meta charset="utf-8"><title>रिपोर्ट</title><style>'+d.css+'</style></head><body>'+d.html+'</body></html>');w.document.close();
 setTimeout(()=>{try{w.focus();w.print()}catch(e){}},500);
}
/* लगइन लग अब सर्भरले आफैँ राख्छ */

/* reports and backup */
function csv(kind){
 let rows,name;
 if(kind==='apps'){name='nivedan.csv';rows=[['दर्ता नं.','नाम','मोबाइल','सेवा','मिति','स्थिति'],...APPS.map(a=>[a.id,a.n,a.p,a.s,dt(a.t),a.st||'नयाँ'])]}
 if(kind==='citizens'){name='nagarik.csv';rows=[['नाम','नागरिकता','ठेगाना','सम्पर्क'],...CIT.map(c=>[c.n,c.c,c.a,c.p])]}
 if(kind==='plans'){name='yojana.csv';rows=[['योजना','रकम','स्थिति'],...PLANS.map(p=>[p.t,p.a,p.s])]}
 const txt='\uFEFF'+rows.map(r=>r.map(v=>`"${String(v==null?'':v).replace(/"/g,'""')}"`).join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();a.remove();
}
function wipeAll(){
 if(!isAdmin()){alert('केवल प्रशासकले मात्र सफा गर्न सक्छन्।');return}
 if(!confirm('पहिले ब्याकअप फाइल डाउनलोड हुनेछ। त्यसपछि सबै फोटो, निवेदन, नागरिक, योजना, चलानी, प्रतिनिधि र सामग्री मेटिनेछन्। प्रयोगकर्ता खाता सुरक्षित रहन्छ। जारी राख्ने?'))return;
 backup();
 if(!confirm('साँच्चै सबै डाटा मेटाउने हो? यो फिर्ता हुँदैन।'))return;
 const v=prompt('पुष्टिका लागि "मेटाउनुहोस्" टाइप गर्नुहोस्');
 if(v!=='मेटाउनुहोस्'){alert('रद्द गरियो। कुनै डाटा मेटिएन।');return}
 const D=DEFC();
 CT={svc:JSON.parse(JSON.stringify(D.svc||[])),contact:JSON.parse(JSON.stringify(D.contact||{})),popup:{on:false,img:'',t:'',d:'',link:'',freq:'always'},
   notices:[],news:[],hl:[],pubs:[],budget:[],slides:[],gal:[],team:[],videos:[],logo:'',banner:'',office:''};
 W('bp_content',CT);
 APPS=[];saveApps();
 CIT=[];W('bp_citizens',CIT);
 PLANS=[];W('bp_plans',PLANS);
 CHAL=[];W('bp_chalani',CHAL);
 REPS=[];W('bp_reps',REPS);
 US.forEach(u=>{delete u.photo});W('bp_users',US);
 try{localStorage.removeItem('bp_bell_seen')}catch(e){}
 renderAll();
 alert('सबै डाटा सफा भयो। ✔\nअब साइट खोल्नुहोस् वा रिफ्रेस गर्नुहोस्।');
}
function backup(){location.href='/api/backup'}
$('restoreF').addEventListener('change',e=>{
 const f=e.target.files[0];if(!f)return;
 const r=new FileReader();r.onload=async()=>{try{
  const d=JSON.parse(r.result);if(!d.content)throw 0;
  if(!confirm('सबै डाटा यो फाइलबाट बदल्ने हो?'))return;
  const j=await BPStore.api('/restore','POST',d);
  if(!j.ok){alert(j.error||'पुनर्स्थापना हुन सकेन।');return}
  alert('पुनर्स्थापना भयो।');location.reload();
 }catch(err){alert('यो फाइल मिलेन।')}};r.readAsText(f);
});


function letterOf(a,word,opt){
 const O=Object.assign({wm:1,seal:1,detail:1,form:1,att:1,house:1,sig:1,photos:1,thumbs:1},opt||{});
 const ex=a.extra||{};
 const ch=CHAL.find(x=>x.app===a.id)||{},r=a.rep||{};
 const dots=v=>v?E(v):'..............................';
 const sub=ch.sub||a.s||'';
 const addr=ch.addr||ex.addr||'';
 let emb=window.EMB_DATA||'';
 const img=(src,st)=>src?`<img src="${src}" style="${st}">`:'';
 const info=[['निवेदकको नाम थर',a.n],['मोबाइल नं.',a.p],['नागरिकता नं.',ex.cz],['जन्म मिति (वि.सं.)',ex.dob],['वडा नं.',ex.wd],['स्थायी ठेगाना',ex.addr],['भत्ताको प्रकार',ex.ty],['बैंकको नाम',ex.bank],['बैंक खाता नं.',ex.ac]].concat(ex.custom||[]).concat((ex.nata||[]).map((p,k)=>['नाता प्रमाणित व्यक्ति '+(k+1),p.n+' — निवेदकको '+p.rel+(p.ph?' (मो. '+p.ph+')':'')])).filter(x=>x[1]);
 const infoRows=info.map(([k,v])=>`<tr><td class="k">${E(k)}</td><td>: ${E(v)}</td></tr>`).join('');
 const fk=new Set(ex.fileKeys||[]),FM=ex.form||{};let formRows='';
 (ex.view||[]).forEach(sc=>{const rows=(sc[1]||[]).filter(f=>!fk.has(f[0])&&FM[f[0]]).map(f=>`<tr><td class="k">${E(f[1])}</td><td>: ${E(FM[f[0]])}</td></tr>`).join('');if(rows)formRows+=`<tr><td colspan="2" class="th" style="padding-top:6pt">${E(sc[0])}</td></tr>`+rows});
 const atts=attList(a).map(f=>f.label).filter(Boolean);
 const attRows=atts.length?`<tr><td colspan="2" class="th" style="padding-top:6pt">संलग्न कागजात</td></tr>`+atts.map((t,k)=>`<tr><td colspan="2">${k+1}. ${E(t)}</td></tr>`).join(''):'';
 const wm=emb?`<img src="${emb}" class="wm" style="position:absolute;left:50%;top:38%;width:420px;height:auto;margin-left:-210px;opacity:.07;z-index:-1;mso-position-horizontal:center;mso-position-horizontal-relative:page;mso-position-vertical:center;mso-position-vertical-relative:page">`:'';
 const sig=`<table class="nb" style="margin-top:26pt"><tr><td style="width:58%">&nbsp;</td><td style="text-align:center">`+
  (r.sig?img(r.sig,'height:62px')+'<br>':'<br><br><br>')+
  `${E(r.n||'')}<br><span style="font-size:10.5pt">(${E(r.po||'')})</span>`+
  (r.stamp?'<br>'+img(r.stamp,'height:58px;margin-top:4px'):'')+
  `</td></tr></table>`;
 const css=`@page{size:A4;margin:16mm 18mm}body{font-family:'Mangal','Nirmala UI','Noto Sans Devanagari',sans-serif;font-size:12pt;line-height:1.7;color:#000;position:relative}table{width:100%;border-collapse:collapse}td,th{padding:2pt 6pt;vertical-align:top;border:0}td.k{width:34%;font-weight:bold}h1{font-size:20pt;margin:0;font-weight:600}h2{font-size:17pt;margin:0;font-weight:600}.c{text-align:center}.sub{text-align:center;font-weight:bold;font-size:13pt;margin:10pt 0}.sub span{text-decoration:underline}.th{font-weight:bold;text-decoration:underline}.ind{text-indent:36pt;text-align:justify}@media print{.noprint{display:none}}`;
 const head=word?'<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">':'<!DOCTYPE html><html lang="ne">';
 const btn=(word||O.nobtn)?'':'<div class="noprint" style="margin-top:24px;text-align:center"><button onclick="print()" style="padding:8px 18px;font-size:15px;cursor:pointer">PDF / प्रिन्ट गर्नुहोस्</button></div>';
 const hdr=`<table class="nb"><tr><td style="width:18%">${img(emb,'height:110px')}</td><td class="c" style="width:64%"><h1>विष्णुपुर गाउँपालिका</h1><h2>७ नं. वडा कार्यालय</h2><div>विष्णुपुर, सप्तरी</div><div>मधेश प्रदेश, नेपाल</div></td><td style="width:18%">&nbsp;</td></tr></table>`;
 const meta=`<table class="nb"><tr><td style="width:36%;font-weight:bold">पत्र संख्या : ${E(a.id)}<br>चलानी नं. : ${dots(ch.no)}</td><td class="c" style="width:28%">${O.seal?img(r.seal,'height:105px'):''}</td><td style="width:36%;text-align:right;font-weight:bold">मिति : ${E(chDt(ch,a))} गते</td></tr></table>`;
 const tp=`<table class="nb"><tr><td class="th">क्र.स.</td><td class="th">उक्त घरको ठेगाना</td><td class="th">सिट नं.</td><td class="th">कि.नं.</td><td class="th">क्षेत्रफल</td><td class="th">घर / बाटोको प्रकार</td></tr><tr><td>१</td><td>${dots(addr)}</td><td>${dots('')}</td><td>${dots('')}</td><td>${dots('')}</td><td>${dots('')}</td></tr></table>`;
 if(a.s==='नाता प्रमाणित'||sub==='नाता प्रमाणित'){
  const isImg=p=>p&&p.data&&/^data:image\//.test(p.data);
  const ap=((ex.files||[]).find(f=>/फोटो/.test(f.label||'')&&isImg(f))||null);
  const nt=ex.nata||[];
  const ppl=[{n:a.n,rel:'निवेदक',ph:ap}].concat(nt.map(p=>({n:p.n,rel:p.rel,ph:p.photo})));
  const ward=ex.wd?E(ex.wd):'......';
  const cb='border:1px solid #000;padding:4pt 6pt;vertical-align:top';
  const rows=ppl.map((p,k)=>`<tr><td style="${cb};text-align:center;width:9%">${['१','२','३','४','५','६','७','८','९','१०'][k]||k+1}</td><td style="${cb}">${E(p.n)}</td><td style="${cb};width:28%">${E(p.rel)}</td></tr>`).join('');
  const ntab=`<table border="1" cellspacing="0" cellpadding="4" style="width:100%;border-collapse:collapse;margin-top:6pt"><tr><td style="${cb};text-align:center;font-weight:bold;width:9%">क्र.सं.</td><td style="${cb};text-align:center;font-weight:bold">नाता सम्बन्ध कायम रहेको व्यक्तिको नाम</td><td style="${cb};text-align:center;font-weight:bold;width:28%">नाता</td></tr>${rows}</table>`;
  const box=(w,h,t)=>`<table align="center" border="1" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:0 auto;border:1px solid #000"><tr><td width="${w}" height="${h}" align="center" valign="middle" style="width:${w}px;height:${h}px;text-align:center;vertical-align:middle;font-size:9pt;color:#444">${t}</td></tr></table>`;
  const phCell=p=>`<td style="border:0;padding:4pt 2pt;text-align:center;vertical-align:top;width:20%">${box(86,108,isImg(p.ph)?`<img src="${p.ph.data}" width="86" height="108" style="width:86px;height:108px;display:block">`:'फोटो')}<div style="font-size:9.5pt;margin-top:3pt;text-align:center">${E(p.n)}</div></td>`;
  let prow='';for(let k=0;k<ppl.length;k+=5){const ch5=ppl.slice(k,k+5);prow+='<tr>'+ch5.map(phCell).join('')+(ch5.length<5?'<td colspan="'+(5-ch5.length)+'" style="border:0"></td>':'')+'</tr>'}
  const photos=`<table cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;margin-top:10pt;table-layout:fixed">${prow}</table>`;
  const thumbs=`<table cellspacing="0" cellpadding="0" style="width:100%;margin-top:12pt"><tr><td style="width:46%;vertical-align:top"><b>निवेदक / सम्बन्धित व्यक्तिहरूको दस्तखत :</b> ................................</td><td style="vertical-align:top"><b>ल्याप्चे सहिछाप</b><table cellspacing="0" cellpadding="3" style="width:auto"><tr><td style="border:0">${box(64,80,'दायाँ')}</td><td style="border:0">${box(64,80,'बायाँ')}</td></tr></table></td></tr></table>`;
  return head+`<head><meta charset="utf-8"><title>सिफारिस ${E(a.id)}</title><style>${css}</style></head><body>`+(O.wm?wm:'')+hdr+meta+
   `<div class="sub" style="font-size:16pt"><span>नाता प्रमाणित प्रमाणपत्र</span></div>`+
   `<p>श्री/श्रीमती/सुश्री <b>${E(a.n)}</b>, विष्णुपुर गाउँपालिका वडा नं. ${ward}${addr?', '+E(addr):''} ।</p>`+
   `<p class="ind">देहायका व्यक्तिहरूसँग देहाय बमोजिमको नाता सम्बन्ध रहेकोले सो नाता सम्बन्ध प्रमाणित गरिपाउँ भनी विष्णुपुर गाउँपालिका वडा नं. ${ward} को वडा कार्यालयमा मिति ${E(dt(a.t))} मा दिनुभएको निवेदन उपर आवश्यक जाँचबुझ गर्दा तपाईंका देहाय बमोजिमका व्यक्तिहरूसँग देहाय बमोजिमको नाता कायम रहेको देखिएकोले नाता प्रमाणित गरी यो प्रमाणपत्र दिइएको छ ।</p>`+
   ntab+(O.thumbs?thumbs:'')+(O.photos?photos:'')+(O.sig?sig:'')+btn+`</body></html>`;
 }
 return head+`<head><meta charset="utf-8"><title>सिफारिस ${E(a.id)}</title><style>${css}</style></head><body>`+(O.wm?wm:'')+
 hdr+meta+
 `<div class="sub"><span>विषय : ${E(sub)} सम्बन्धमा ।</span></div>`+
 `<p style="font-weight:bold">श्री ${ch.to?E(ch.to)+' ज्यू,':'यो जस संग सम्बन्ध राख्दछ ।'}</p>`+
 `<p class="ind">उपरोक्त सम्बन्धमा ${ch.md||ch.mt?'यस कार्यालयको '+dots(ch.md)+' मिति, '+dots(ch.mt)+' को निर्णय बमोजिम ':''}${addr?E(addr)+' बस्ने ':''}<b>श्री ${E(a.n)}</b> को ${E(sub)} सम्बन्धी निवेदन प्राप्त भई आवश्यक जाँचबुझ गर्दा तपसिल अनुसार रहेको व्यहोरा सिफारिस साथ अनुरोध गरिन्छ ।</p>`+
 `<p class="th" style="margin-bottom:2pt">तपसिल :</p><table class="nb">${O.detail?infoRows:''}${O.form?formRows:''}${O.att?attRows:''}</table>`+
 (O.house?tp:'')+(O.sig?sig:'')+btn+`</body></html>`;
}
function recDocOK(){}
const LOPT_K='bp_lopt';
function lopt(){try{return JSON.parse(localStorage.getItem(LOPT_K)||'{}')}catch(e){return{}}}
function letterPreview(i){
 const x=APPS[i];if(!x)return;
 const w=window.open('','_blank');if(!w){alert('पपअप ब्लक भएको छ। कृपया अनुमति दिनुहोस्।');return}
 const com=[['wm','वाटरमार्क (लोगो)'],['seal','गोलो छाप'],['sig','प्रतिनिधिको सही / छाप']];
 const items=x.s==='नाता प्रमाणित'?[['photos','सबैको फोटो'],['thumbs','दस्तखत / ल्याप्चे सहिछाप']].concat(com):[['detail','निवेदकको विवरण'],['form','फारमका अन्य विवरण'],['att','संलग्न कागजातको सूची'],['house','घर/बाटो ठेगाना तालिका']].concat(com);
 w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>पत्र हेर्नुहोस् — '+E(x.id)+'</title><style>body{margin:0;font-family:Mukta,"Noto Sans Devanagari",sans-serif;background:#555}#bar{position:sticky;top:0;background:#fff;padding:8px 12px;border-bottom:1px solid #ccc;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}#bar label,#bar b{display:none}#pv{width:100%;height:calc(100vh - 62px);border:0;background:#fff;display:block}button{padding:7px 14px;cursor:pointer}</style></head><body><div id="bar"><b>पत्रमा के देखाउने:</b>'+items.map(([k,l])=>'<label><input type="checkbox" data-k="'+k+'"> '+l+'</label>').join('')+'<button id="bp">🖨️ PDF / प्रिन्ट</button><button id="bw">📄 Word</button></div><iframe id="pv"></iframe></body></html>');
 w.document.close();
 const D=w.document,sv=lopt();
 D.querySelectorAll('input[data-k]').forEach(c=>{c.checked=true});
 const get=()=>{const o={};D.querySelectorAll('input[data-k]').forEach(c=>{o[c.dataset.k]=c.checked?1:0});return o};
 const upd=()=>{const o=get();try{localStorage.setItem(LOPT_K,JSON.stringify(Object.assign(lopt(),o)))}catch(e){}D.getElementById('pv').srcdoc=letterOf(x,false,Object.assign({nobtn:1},o))};
 D.querySelectorAll('input[data-k]').forEach(c=>c.addEventListener('change',upd));
 D.getElementById('bp').onclick=()=>{const f=D.getElementById('pv');f.contentWindow.focus();f.contentWindow.print()};
 D.getElementById('bw').onclick=()=>dlFile('letter-'+x.id+'.doc','application/msword',letterOf(x,true,get()));
 upd();
}
const LALL={photos:1,thumbs:1,detail:1,form:1,att:1,house:1,wm:1,seal:1,sig:1};
function openLetter(i){
 const x=APPS[i];if(!x)return;
 const f=document.createElement('iframe');
 f.style.cssText='position:fixed;left:-9999px;top:0;width:210mm;height:297mm;border:0';
 f.onload=()=>setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){alert('प्रिन्ट खुलेन')}setTimeout(()=>f.remove(),60000)},400);
 f.srcdoc=letterOf(x,false,Object.assign({nobtn:1},LALL));
 document.body.appendChild(f);
}
function wordLetter(i){
 const x=APPS[i];if(!x)return;
 dlFile('letter-'+x.id+'.doc','application/msword',letterOf(x,true,Object.assign({},LALL)));
}

/* ---------- चलानी (dispatch register) ---------- */
function chalOpts(){
 const cur=$('ch_app')?$('ch_app').value:'';
 const ok=APPS.filter(a=>a.st==='स्वीकृत');
 $('ch_app').innerHTML=ok.map(a=>`<option value="${E(a.id)}">${E(a.id)} — ${E(a.n)} (${E(a.s)})</option>`).join('')||'<option value="">स्वीकृत सिफारिस छैन</option>';
 if(cur)$('ch_app').value=cur;
}
function chalFill(){
 const a=APPS.find(x=>x.id===$('ch_app').value);if(!a)return;
 const ex=a.extra||{};
 if(!$('ch_addr').value)$('ch_addr').value=ex.addr||'';
 if(!$('ch_sub').value)$('ch_sub').value=a.s||'';
}
function addChal(){
 const app=$('ch_app').value;if(!app){alert('पहिले स्वीकृत सिफारिस छान्नुहोस्।');return}
 const v=k=>$(k).value.trim();
 const idx=CHAL.findIndex(c=>c.app===app);
 if(idx>=0&&!confirm('यो सिफारिसको चलानी पहिल्यै छ। बदल्ने हो?'))return;
 const rec={app,no:v('ch_no')||(idx>=0?CHAL[idx].no:nextChalNo()),dt:v('ch_dt'),mt:v('ch_mt'),md:v('ch_md'),sub:v('ch_sub'),addr:v('ch_addr'),to:v('ch_to')};
 if(idx>=0)CHAL[idx]=rec;else CHAL.push(rec);
 W('bp_chalani',CHAL);
 ['ch_no','ch_dt','ch_mt','ch_md','ch_sub','ch_addr','ch_to'].forEach(x=>$(x).value='');
 renderChal();
}
function delChal(i){if(!confirm('हटाउने हो?'))return;CHAL.splice(i,1);W('bp_chalani',CHAL);renderChal()}
function renderChal(){
 chalOpts();
 $('chRows').innerHTML=CHAL.map((c,i)=>{const a=APPS.find(x=>x.id===c.app)||{n:'—'};return `<tr><td><strong>${E(c.no)}</strong></td><td>${E(chDt(c,a))}</td><td>${E(c.mt)}${c.md?'<br><small>'+E(c.md)+'</small>':''}</td><td>${E(c.sub)}</td><td>${E(c.addr)}</td><td>${E(c.to)}</td><td>${E(c.app)}<br><small>${E(a.n)}</small></td><td class="act"><button class="btn light" onclick="chalWord('${E(c.app)}')">Word</button> <button class="btn light" onclick="chalPdf('${E(c.app)}')">PDF</button> <button class="btn danger" onclick="delChal(${i})">हटाउनुहोस्</button></td></tr>`}).join('')||'<tr><td colspan="8" class="empty">चलानी दर्ता छैन</td></tr>';
}
function chalWord(id){const i=APPS.findIndex(x=>x.id===id);if(i>=0)wordLetter(i)}
function chalPdf(id){const i=APPS.findIndex(x=>x.id===id);if(i>=0)openLetter(i)}
function showChal(id){show('chalani');renderChal();$('ch_app').value=id;chalFill();const f=$('chalForm');if(f)f.scrollIntoView({behavior:'smooth',block:'start'})}

/* theme (day / night) */
function toggleTheme(){
 const d=document.body.classList.toggle('dark');
 localStorage.setItem('bp_theme',d?'dark':'light');
 setThemeIcon();
}

/* language (नेपाली / English) */
let LANG=localStorage.getItem('bp_lang')||'ne';
const EN={
"ड्यासबोर्ड":"Dashboard","नागरिक व्यवस्थापन":"Citizen Management","निवेदन / सिफारिस":"Applications / Recommendations","घटना दर्ता":"Event Registration","सूचना तथा समाचार":"Notices & News","कार्यालय व्यवस्थापन":"Office Management","योजना":"Plans","बजेट तथा प्रतिवेदन":"Budget & Reports","कर्मचारी विवरण":"Staff Details","कागजात (PDF)":"Documents (PDF)","रिपोर्ट":"Reports","प्रणाली":"System","प्रयोगकर्ता":"Users","ब्याकअप तथा सेटिङ":"Backup & Settings","मुख्य मेनु":"Main Menu","वडा पोर्टल":"Ward Portal","प्रशासन":"Admin","लगइन":"Login","लग आउट":"Logout","प्रशासन लगइन":"Admin Login","प्रयोगकर्ता नाम":"Username","पासवर्ड":"Password","प्रशासक वा प्रयोगकर्ता खाताबाट लगइन गर्नुहोस्।":"Login with an admin or user account.",
"ड्यासबोर्ड /":"Dashboard /","नागरिक /":"Citizens /","निवेदन /":"Applications /","दर्ता /":"Registration /","सामग्री /":"Content /","कार्यालय /":"Office /","रिपोर्ट /":"Reports /","प्रणाली /":"System /",
"Overview":"Overview","नागरिक":"Citizens","निवेदन":"Applications","घटना":"Events","सूचना":"Notices","बजेट":"Budget","कर्मचारी":"Staff","कागजात":"Documents","प्रयोगकर्ता ":"Users ",
"कुल नागरिक":"Total Citizens","कुल निवेदन":"Total Applications","प्रकाशित सूचना":"Published Notices","कुल योजना रकम":"Total Plan Amount","योजना संख्या":"Plan Count","प्रकाशित प्रतिवेदन":"Published Reports",
"हालैका निवेदन":"Recent Applications","सबै हेर्नुहोस्":"View All","हालका गतिविधि":"Recent Activity",
"दर्ता नं.":"Reg. No.","निवेदक":"Applicant","सेवा":"Service","मिति":"Date","स्थिति":"Status","नाम":"Name","नागरिकता नं.":"Citizenship No.","ठेगाना":"Address","सम्पर्क":"Contact","हटाउनुहोस्":"Delete","सेभ गर्नुहोस्":"Save","थप्नुहोस्":"Add","पूरा नाम(नेपाली मा मात्र) *":"Full Name *","सम्पर्क नं.":"Contact No.","नयाँ नागरिक थप्नुहोस्":"Add New Citizen","नागरिक सूची":"Citizen List","निवेदन सूची":"Application List","पत्र (PDF)":"Letter (PDF)",
"नयाँ":"New","प्रक्रियामा":"In Progress","स्वीकृत":"Approved","अस्वीकृत":"Rejected",
"योजना सूची":"Plan List","योजनाको नाम *":"Plan Name *","रकम (रु.)":"Amount (Rs.)","नयाँ योजना":"New Plan","योजनाबद्ध":"Planned","कार्यान्वयनमा":"In Progress","सम्पन्न":"Completed",
"प्रकाशित बजेट / प्रतिवेदन":"Published Budget / Reports","शीर्षक *":"Title *","वर्ष / मिति":"Year / Date","प्रकाशित गर्नुहोस्":"Publish","डाउनलोड":"Download",
"कर्मचारी सूची":"Staff List","नयाँ कर्मचारी":"New Staff","नाम *":"Name *","पद":"Designation","फोन":"Phone","इमेल":"Email","फोटो":"Photo",
"कागजातहरू":"Documents","नयाँ कागजात":"New Document","PDF फाइल":"PDF File","अपलोड गर्नुहोस्":"Upload",
"रिपोर्ट डाउनलोड":"Download Reports","निवेदन रिपोर्ट":"Applications Report","नागरिक रिपोर्ट":"Citizens Report","योजना रिपोर्ट":"Plans Report",
"खाताहरू":"Accounts","नयाँ खाता":"New Account","भूमिका":"Role","प्रशासक (पूर्ण)":"Admin (Full)","प्रयोगकर्ता (सीमित)":"User (Limited)",
"ब्याकअप":"Backup","ब्याकअप डाउनलोड":"Download Backup","पुनर्स्थापना":"Restore",
"लोगो":"Logo","ब्यानर":"Banner","वेबसाइट डिजाइन":"Website Design",
"नयाँ निवेदन":"New Application","दर्ता गर्नुहोस्":"Register","फाइल चयन गर्नुहोस्":"Choose file"
};
function walkText(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode()){if(n.parentNode&&!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName))out.push(n)}return out}
const ORIG=new WeakMap();
function applyLang(){
 const en=LANG==='en';
 walkText().forEach(n=>{
  const cur=n.nodeValue;if(!cur.trim())return;
  let o=ORIG.get(n);
  if(!(o!==undefined&&(cur===o||cur===T(o)))){if(!HAS.test(cur))return;o=cur;ORIG.set(n,cur)}
  const nv=en?T(o):o;if(cur!==nv)n.nodeValue=nv;
 });
 document.querySelectorAll('[placeholder],[title]').forEach(el=>{['placeholder','title'].forEach(a=>{
  if(!el.hasAttribute(a))return;const k='_o'+a,cur=el.getAttribute(a);
  if(!(el[k]!==undefined&&(cur===el[k]||cur===T(el[k])))){if(!HAS.test(cur))return;el[k]=cur}
  const nv=en?T(el[k]):el[k];if(cur!==nv)el.setAttribute(a,nv);
 })});
}
const HAS=/[\u0900-\u097F]/;
const GLX={'विष्णुपुर गाउँपालिका':'Bishnupur Rural Municipality','वडा नं.':'Ward No.','वडा कार्यालय':'Ward Office','वडा':'Ward','प्रशासन':'Admin','ड्यासबोर्ड':'Dashboard','नागरिक':'Citizens','नागरिकता नं.':'Citizenship No.','नागरिकता':'Citizenship','व्यवस्थापन':'Management','निवेदन':'Application','निवेदक':'Applicant','निवेदकको':'Applicant','दर्ता':'Registration','सेवा':'Service','सेवाको':'Service','तथा':'&','कागजात':'Documents','अनलाइन':'Online','घटना':'Event','फारम':'Form','सिफारिस':'Recommendation','चलानी':'Dispatch','प्रतिनिधि':'Representatives','सूचना':'Notices','समाचार':'News','फोटो':'Photo','स्लाइडर':'Slider','वेबसाइट':'Website','सामग्री':'Content','योजना':'Plan','योजनाहरू':'Plans','बजेट':'Budget','प्रतिवेदन':'Report','कर्मचारी':'Staff','विवरण':'Details','रिपोर्ट':'Reports','मेरो प्रोफाइल':'My Profile','मेरो':'My','प्रोफाइल':'Profile','प्रयोगकर्ता':'User','प्रयोगकर्ता नाम':'Username','ब्याकअप':'Backup','सेटिङ':'Settings','खोज्नुहोस्':'Search','सबै':'All','हेर्नुहोस्':'View','थप्नुहोस्':'Add','थप':'Add','नयाँ':'New','हटाउनुहोस्':'Delete','सम्पादन':'Edit','सेभ गर्नुहोस्':'Save','रद्द गर्नुहोस्':'Cancel','दर्ता गर्नुहोस्':'Register','डाउनलोड':'Download','अपलोड':'Upload','प्रकाशित':'Published','प्रकाशित गर्नुहोस्':'Publish','सूची':'List','नाम':'Name','पूरा नाम':'Full Name','ठेगाना':'Address','सम्पर्क':'Contact','मोबाइल':'Mobile','इमेल':'Email','मिति':'Date','स्थिति':'Status','पद':'Designation','फोन':'Phone','रकम':'Amount','कुल':'Total','हालैका':'Recent','हालका':'Recent','गतिविधि':'Activity','अवस्था':'Status','एक नजरमा':'at a glance','कार्यालयको':'Office','कार्यालय':'Office','मुख्य मेनु':'Main Menu','प्रणाली':'System','सम्पन्न':'Completed','स्वीकृत':'Approved','अस्वीकृत':'Rejected','प्रक्रियामा':'In Progress','लग आउट':'Logout','लग-इन':'Login','पासवर्ड':'Password','फाइल':'File','खण्ड':'Section','फिल्ड':'Field','अनिवार्य':'Required','ऐच्छिक':'Optional','प्रकार':'Type','छान्नुहोस्':'Select','शीर्षक':'Title','वर्ष':'Year','जन्म':'Birth','मृत्यु':'Death','विवाह':'Marriage','नाता प्रमाणित':'Relationship Certificate','बसाइँसराइ':'Migration','सामाजिक सुरक्षा':'Social Security','घर जग्गा नामसारी':'Land Transfer','खाता':'Account','भूमिका':'Role','अनुमति':'Permission','जिल्ला':'District','प्रशासक':'Admin','वडा सचिव':'Ward Secretary','हेर्न मात्र':'View only','परिवर्तन':'Change','गर्नुहोस्':'','फेरि':'Again','लेख्नुहोस्':'Enter','केही भेटिएन':'No results found','पठाउ':'Send','स्वागत':'Welcome','सबै हेर्नुहोस्':'View All','पेज':'Page'};
const GLRE=new RegExp('(?<![\u0900-\u0963\u0970-\u097F])('+Object.keys(GLX).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')).join('|')+')(?![\u0900-\u0963\u0970-\u097F])','g');
function T(s){
 const k=s.trim();if(!k||!HAS.test(s))return s;
 if(EN[k]!==undefined)return s.replace(k,EN[k]);
 return s.replace(GLRE,m=>GLX[m]).replace(/[०-९]/g,c=>'०१२३४५६७८९'.indexOf(c)).replace(/ {2,}/g,' ');
}
function toggleLang(){
 LANG=LANG==='ne'?'en':'ne';localStorage.setItem('bp_lang',LANG);
 $('langBtn').textContent=LANG==='ne'?'English':'नेपाली';
 applyLang();
}
let LANG_BUSY=false;
new MutationObserver(()=>{if(LANG_BUSY)return;LANG_BUSY=true;applyLang();applyRO();LANG_BUSY=false}).observe(document.body,{childList:true,subtree:true,characterData:true});

/* ---------- roles and permissions ---------- */
const PERM_PAGES=[['dashboard','ड्यासबोर्ड'],['citizens','नागरिक व्यवस्थापन'],['recommendations','निवेदन / सिफारिस'],['events','सिफारिस तथा चलानी'],['notices','सूचना तथा समाचार'],['media','फोटो तथा स्लाइडर'],['site','वेबसाइट सामग्री'],['plans','योजना'],['budget','बजेट तथा प्रतिवेदन'],['employees','कर्मचारी विवरण'],['documents','कागजात (PDF)'],['reports','रिपोर्ट'],['rep','प्रतिनिधि']];
const SERVICES=['नागरिकता सिफारिस','नाता प्रमाणित','जन्म दर्ता','मृत्यु दर्ता','विवाह दर्ता','सामाजिक सुरक्षा','घर जग्गा नामसारी','बसाइँसराइ सिफारिस'];
const ROLES=[['admin','प्रशासक'],['secretary','वडा सचिव'],['staff','कर्मचारी'],['viewer','हेर्न मात्र (Viewer)']];
const ROLE_PRESET={
 staff:{dashboard:'view',citizens:'edit',recommendations:'edit',events:'edit',chalani:'edit',notices:'view',plans:'view',budget:'view',employees:'view',documents:'view',reports:'view'},
 secretary:{dashboard:'view',citizens:'edit',recommendations:'edit',events:'edit',chalani:'edit',notices:'edit',media:'edit',site:'view',plans:'edit',budget:'edit',employees:'edit',documents:'edit',reports:'edit'},
 viewer:{dashboard:'view',citizens:'view',recommendations:'view',events:'view',chalani:'view',notices:'view',media:'view',site:'view',plans:'view',budget:'view',employees:'view',documents:'view',reports:'view'}
};
function applyPreset(){const r=$('m_r').value;if(ROLE_PRESET[r])PERM_PAGES.forEach(([k])=>{$('pm_'+k).value=ROLE_PRESET[r][k]||'none'})}
function resetPw(i){
 if(!isAdmin())return;const x=US[i];if(!x)return;const t=Math.random().toString(36).slice(2,8);x.p=t;x.mustChange=true;W('bp_users',US);alert(x.u+' को अस्थायी पासवर्ड: '+t+'\nअर्को लगइनमा नयाँ पासवर्ड राख्नुपर्छ।')}
function lvl(p){
 if(p==='chalani')p='events';if(p==='nvlist')p='recommendations';if(p==='svcs'||p==='fdesign')p='site';
 if(!ME)return'none';
 if(ME.r==='admin')return'edit';
 if(p==='profile')return'edit';
 if(p==='users'||p==='settings'||p==='portals')return'none';
 const P=ME.perms||{};return P[p]||(p==='chalani'?P.events:0)||(p==='dashboard'?'view':'none');
}
function applyRO(){
 if(!ME)return;
 document.querySelectorAll('.page').forEach(sec=>{
  const k=sec.id.slice(2),ro=lvl(k)==='view';
  sec.classList.toggle('ro',ro);
  sec.querySelectorAll('input,select,textarea,button').forEach(el=>{if(el.id==='rq'||el.id==='cq'||el.classList.contains('tsearch'))return;if(el.disabled!==ro)el.disabled=ro});
 });
 document.querySelectorAll('.nav a').forEach(a=>{a.style.display=lvl(a.dataset.page)==='none'?'none':''});
 if(typeof syncNavGroups==='function')syncNavGroups();
}
function show(p){
 if(ME&&ME.mustChange&&p!=='profile'){if(p!=='dashboard')alert('पहिले प्रोफाइल पेजमा नयाँ पासवर्ड राखेर सेभ गर्नुहोस्। त्यसपछि मात्र अन्य पेज खुल्छन्।');p='profile'}
 if(lvl(p)==='none')return;
 document.querySelectorAll('.page').forEach(s=>s.classList.toggle('show',s.id==='p-'+p));
 document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('active',a.dataset.page===p));
 if(typeof syncNavGroups==='function')syncNavGroups(true);
 $('sidebar').classList.remove('open');window.scrollTo(0,0);
 if(p==='profile'){renderProfile();renderProfileCard()}
 if(p==='reports')renderReports();
}
function startSession(x){
 ME=x;idleStart();
 setAvatar();$('me').textContent=x.name||x.u;$('role').textContent=x.r==='admin'?'प्रशासक':(x.pos||'प्रयोगकर्ता');
 renderAll();applyRO();show('dashboard');recWarn();if(ME.mustChange){show('profile');alert('अस्थायी पासवर्ड भएकाले नयाँ पासवर्ड राख्नुहोस्।')}
}
function setAvatar(){
 const a=$('av');
 a.innerHTML=ME&&ME.photo?`<img src="${ME.photo}" alt="">`:E(((ME&&(ME.name||ME.u))||'A').charAt(0).toUpperCase());
}
function readImgP(f){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{
 const s=Math.min(1,600/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',0.8))};im.src=r.result};r.readAsDataURL(f)})}
function readFileP(f){return new Promise(res=>{if(f.size>1.5e6){alert('फाइल १.५ MB भन्दा सानो हुनुपर्छ।');res(null);return}const r=new FileReader();r.onload=()=>res({name:f.name,data:r.result});r.readAsDataURL(f)})}

/* ---------- profile (every user, own account) ---------- */
function renderProfile(){if(!ME)return;$('pf_u').value=ME.u||'';$('pf_name').value=ME.name||'';$('pf_pos').value=ME.pos||'';$('pf_ph').value=ME.ph||'';$('pf_em').value=ME.em||'';if(ME.mustChange){$('pf_msg').style.color='#ff3e1d';$('pf_msg').textContent='⚠ अस्थायी पासवर्ड छ। नयाँ पासवर्ड राखेर सेभ गर्नुहोस्, अन्यथा अन्य पेज खुल्दैनन्।'}}
async function saveProfile(){
 if(!ME)return;
 const msgEl=$('pf_msg');
 const fail=m=>{msgEl.style.color='#ff3e1d';msgEl.textContent=m};
 const okm=m=>{msgEl.style.color='#4ea81b';msgEl.textContent=m};
 const pw=$('pf_pw').value;
 /* 1) new password is stored first, so contact-field errors can never lose it */
 if(pw){
  if(pw.length<6){fail('पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ।');return}
  if(pw==='admin123'){fail('यो पासवर्ड सुरक्षित छैन, अर्को राख्नुहोस्।');return}
  ME.p=pw;ME.mustChange=false;
 }
 /* 2) profile details */
 const un=$('pf_u').value.trim(), em=$('pf_em').value.trim(), ph=$('pf_ph').value.trim();
 const errs=[];
 if(!/^[A-Za-z0-9_.-]{3,30}$/.test(un))errs.push('User ID मा ३–३० अक्षर (a–z, 0–9, _ . -) मात्र हुनुपर्छ');
 else if(US.some(x=>x!==ME&&x.u===un))errs.push('यो User ID पहिल्यै छ');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))errs.push('मान्य इमेल भर्नुहोस्');
 if(!/^9\d{9}$/.test(ph))errs.push('मान्य मोबाइल नं. (१० अंक) भर्नुहोस्');
 if(errs.length){
  W('bp_users',US);
  $('pf_pw').value='';
  fail(errs.join(' · ')+(pw?' — ✔ नयाँ पासवर्ड सेभ भयो':''));
  return
 }
 ME.u=un;ME.name=$('pf_name').value.trim();ME.pos=$('pf_pos').value.trim();ME.ph=ph;ME.em=em;
 const f=$('pf_ph_f').files[0];if(f){const d=await readImgP(f);if(d)ME.photo=d}
 W('bp_users',US);
 $('me').textContent=ME.name||ME.u;$('role').textContent=ME.r==='admin'?'प्रशासक':(ME.pos||'प्रयोगकर्ता');setAvatar();
 $('pf_pw').value='';$('pf_ph_f').value='';
 okm(pw?'✔ पासवर्ड र प्रोफाइल सेभ भयो':'✔ प्रोफाइल सेभ भयो');
 renderProfileCard();recWarn();
}

/* ---------- users (admin only) ---------- */
const isAdmin=()=>!!ME&&ME.r==='admin';
/* ---------- external portals: link + username/password (admin only) ---------- */
let PT=J('bp_portals',null);
if(!Array.isArray(PT))PT=['घटना दर्ता','सामाजिक सुरक्षा','मालपोत / भूमि कर','पालिकाको वेबसाइट','वडाको वेबसाइट'].map(n=>({n,url:'',us:'',pw:'',nt:''}));
const ptUrl=u=>{u=String(u||'').trim();if(!u)return'';if(!/^[a-z][a-z0-9+.-]*:/i.test(u))u='https://'+u;return /^https?:[/][/]/i.test(u)?u:''};
const NA='<span class="muted">—</span>';
var _ptSel='all';
function buildPortalNav(){
 const g=document.getElementById('ngOnline');if(!g)return;
 const sub=g.querySelector('.ngsub');
 sub.querySelectorAll('.ptdyn').forEach(a=>a.remove());
 const hide=lvl('portals')==='none';
 PT.forEach((x,i)=>{
  const a=document.createElement('a');a.className='ptdyn';a.dataset.page='portals';a.dataset.portal=String(i);
  a.textContent=x.n;a.title=x.n;a.style.display=hide?'none':'';
  a.addEventListener('click',()=>{show('portals');_ptSel=String(i);renderPortals();syncNavGroups(true)});
  sub.appendChild(a);
 });
 syncNavGroups();
}
function renderPortals(){
 const tb=$('ptRows');if(!tb)return;
 if(!isAdmin()){tb.innerHTML='';return}
 if(_ptSel!=='all'&&!PT[+_ptSel])_ptSel='all';
 const sel=_ptSel==='all'?-1:+_ptSel;
 const tt=$('ptTitle');if(tt)tt.textContent=sel>=0?PT[sel].n:'पोर्टलहरूको सूची';
 const q=(($('ptq')||{}).value||'').trim().toLowerCase();
 const rows=PT.map((x,i)=>[x,i]).filter(([x,i])=>(sel<0||i===sel)&&(!q||(x.n+' '+x.url+' '+x.us).toLowerCase().includes(q)));
 tb.innerHTML=rows.length?rows.map(([x,i])=>{
  const ok=!!ptUrl(x.url);
  return `<tr><td><strong>${E(x.n)}</strong>${x.nt?`<br><small class="muted">${E(x.nt)}</small>`:''}</td>`+
  `<td>${x.url?E(x.url):NA}</td>`+
  `<td>${x.us?E(x.us)+` <button class="btn light" onclick="ptCopy(${i},'us',this)">कपी</button>`:NA}</td>`+
  `<td>${x.pw?`<span class="pwv">••••••</span> <button class="btn light" onclick="ptShow(this,${i})">👁</button> <button class="btn light" onclick="ptCopy(${i},'pw',this)">कपी</button>`:NA}</td>`+
  `<td class="act"><button class="btn" ${ok?'':'disabled'} onclick="ptOpen(${i})">खोल्नुहोस्</button><button class="btn light" onclick="portalModal(${i})">सम्पादन</button><button class="btn danger" onclick="delPortal(${i})">हटाउनुहोस्</button></td></tr>`}).join('')
  :'<tr><td colspan="5" class="muted">कुनै पोर्टल भेटिएन।</td></tr>';
}
function ptOpen(i){if(!isAdmin())return;const u=ptUrl((PT[i]||{}).url);if(u)window.open(u,'_blank','noopener,noreferrer')}
function ptShow(btn,i){
 const sp=btn.parentNode.querySelector('.pwv'),x=PT[i];if(!sp||!x)return;
 const on=btn.dataset.s==='1';sp.textContent=on?'••••••':x.pw;btn.dataset.s=on?'0':'1';btn.textContent=on?'👁':'🙈';
}
function ptCopy(i,k,btn){
 const x=PT[i];if(!x)return;const v=x[k]||'';
 const done=()=>{const t=btn.textContent;btn.textContent='✔ भयो';setTimeout(()=>{btn.textContent=t},1200)};
 const fb=()=>{const a=document.createElement('textarea');a.value=v;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove();done()};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(done,fb);else fb();
}
function portalModal(i){
 if(!isAdmin())return;
 const x=i==null?{n:'',url:'',us:'',pw:'',nt:''}:PT[i];
 const f=(id,l,v)=>`<div class="field"><label>${l}</label><input id="${id}" value="${E(v)}" autocomplete="off"></div>`;
 openModal(i==null?'नयाँ पोर्टल थप्नुहोस्':'पोर्टल सम्पादन',
  `<div class="formgrid">${f('pt_n','पोर्टलको नाम *',x.n)}${f('pt_u','वेबसाइट लिङ्क (URL)',x.url)}${f('pt_us','युजरनेम',x.us)}${f('pt_pw','पासवर्ड',x.pw)}<div class="field" style="grid-column:1/-1"><label>कैफियत</label><input id="pt_nt" value="${E(x.nt)}"></div></div>`,
  ()=>{
   const n=$('pt_n').value.trim();if(!n){alert('पोर्टलको नाम आवश्यक छ।');return}
   const raw=$('pt_u').value.trim();if(raw&&!ptUrl(raw)){alert('मान्य वेबसाइट लिङ्क राख्नुहोस् (जस्तै https://example.gov.np)।');return}
   const r={n,url:raw,us:$('pt_us').value.trim(),pw:$('pt_pw').value,nt:$('pt_nt').value.trim()};
   if(i==null)PT.push(r);else PT[i]=r;
   if(W('bp_portals',PT)){closeModal();renderPortals();buildPortalNav()}
  });
}
function delPortal(i){
 if(!isAdmin()||!PT[i])return;
 if(!confirm('"'+PT[i].n+'" हटाउने हो?'))return;
 PT.splice(i,1);_ptSel='all';W('bp_portals',PT);renderPortals();buildPortalNav();
}
function renderUsers(){
 if(!isAdmin()){$('usRows').innerHTML='';return}
 $('usRows').innerHTML=US.map((u,i)=>`<tr><td><strong>${E(u.u)}</strong></td><td>${E(u.name||'')}</td><td>${E(u.pos||'')}</td><td>${E(u.ph||'')}<br><small>${E(u.em||'')}</small></td><td><span class="pill ${u.r==='admin'?'approved':'pending'}">${(ROLES.find(x=>x[0]===(u.r==='user'?'staff':u.r))||['','कर्मचारी'])[1]}</span></td><td><span class="pill ${u.st==='inactive'?'rejected':'approved'}">${u.st==='inactive'?'निष्क्रिय':'सक्रिय'}</span></td><td><span class="pwv" data-pw="${i}">••••••</span> <button class="btn light" onclick="togglePw(this,${i})">👁 हेर्नुहोस्</button></td><td class="act"><button class="btn light" onclick="userModal(${i})">सम्पादन</button><button class="btn light" onclick="resetPw(${i})">पासवर्ड रिसेट</button>${u.u===(ME&&ME.u)?'':`<button class="btn danger" onclick="delUser(${i})">हटाउनुहोस्</button>`}</td></tr>`).join('');
}
function togglePw(btn,i){
 alert('सुरक्षाका लागि पासवर्ड सर्भरमा इन्क्रिप्ट (hash) गरेर राखिन्छ, देखाउन मिल्दैन।\nपासवर्ड बिर्सिएमा "पासवर्ड रिसेट" प्रयोग गर्नुहोस्।');
}
function userModal(i){
 if(!isAdmin())return;
 const u=i==null?{u:'',r:'staff',name:'',pos:'',ph:'',em:'',perms:{}}:US[i];
 const permRows=PERM_PAGES.map(([k,l])=>`<div class="field"><label>${l}</label><select id="pm_${k}" class="sel">${[['none','नपाउने'],['view','हेर्न मात्र'],['edit','एडिट गर्न पाउने']].map(([v,t])=>`<option value="${v}"${((u.perms||{})[k]||(k==='dashboard'?'view':'none'))===v?' selected':''}>${t}</option>`).join('')}</select></div>`).join('');
 const row=(id,l,v,t)=>`<div class="field"><label>${l}</label><input id="${id}" type="${t||'text'}" value="${E(v||'')}"></div>`;
 openModal(i==null?'नयाँ प्रयोगकर्ता':'प्रयोगकर्ता सम्पादन',
 `<div class="formgrid">
  ${row('m_u','प्रयोगकर्ता नाम (User ID) *',u.u)}
  ${row('m_p',i==null?'पासवर्ड *':'नयाँ पासवर्ड (खाली भए परिवर्तन हुँदैन)','','password')}
  ${row('m_name','पूरा नाम',u.name)}${row('m_pos','पद',u.pos)}${row('m_ph','मोबाइल नं. *',u.ph)}${row('m_em','इमेल *',u.em)}
  <div class="field"><label>भूमिका</label><select id="m_r" class="sel" onchange="applyPreset()">${ROLES.map(([v,t])=>`<option value="${v}"${(u.r===v||(u.r==='user'&&v==='staff'))?' selected':''}>${t}</option>`).join('')}</select></div>
  <div class="field"><label>स्थिति</label><select id="m_st" class="sel"><option value="active"${u.st!=='inactive'?' selected':''}>सक्रिय</option><option value="inactive"${u.st==='inactive'?' selected':''}>निष्क्रिय</option></select></div>
 </div>
 <h3 style="margin:18px 0 8px;color:var(--heading)">अधिकार: कुन पेजमा के गर्न पाउने</h3>
 <div class="formgrid">${permRows}</div>`,
 ()=>saveUser(i));
}
function validUser(i){const g=id=>($(id)?$(id).value.trim():'');
 const un=g('m_u'),em=g('m_em'),ph=g('m_ph');
 if(!un)return'प्रयोगकर्ता नाम (User ID) भर्नुहोस्';
 if(!/^[A-Za-z0-9_.-]{3,30}$/.test(un))return'User ID मा ३–३० अक्षर (a–z, 0–9, _ . -) मात्र हुनुपर्छ';
 if(US.some((x,j)=>x.u===un&&j!==i))return'यो User ID पहिल्यै छ';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return'मान्य इमेल भर्नुहोस्';
 if(!/^9\d{9}$/.test(ph))return'मान्य मोबाइल नं. (१० अंक, ९ बाट सुरु) भर्नुहोस्';
 return''}
function saveUser(i){
 if(!isAdmin()){alert('केवल प्रशासकले प्रयोगकर्ता परिवर्तन गर्न सक्छन्।');return}
 const vErr=validUser(i);if(vErr){alert(vErr);return}
 const g=id=>($(id)?$(id).value.trim():'');
 const perms={};PERM_PAGES.forEach(([k])=>perms[k]=$('pm_'+k).value);
 const pw=$('m_p').value,role=g('m_r');
 if(i==null){
  const uname=g('m_u');
  if(!uname||!pw){alert('प्रयोगकर्ता नाम र पासवर्ड भर्नुहोस्');return}
  if(pw.length<6){alert('पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ।');return}
  if(US.some(x=>x.u===uname)){alert('यो नाम पहिल्यै छ');return}
  US.push({u:uname,p:pw,r:role,name:g('m_name'),pos:g('m_pos'),ph:g('m_ph'),em:g('m_em'),st:g('m_st'),perms,mustChange:false});
 }else{
  const x=US[i];x.u=$('m_u').value.trim();
  if(x.r==='admin'&&role!=='admin'&&US.filter(y=>y.r==='admin').length<2){alert('कम्तीमा एक प्रशासक रहनै पर्छ');return}
  if(pw&&pw.length<6){alert('पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ।');return}
  if(pw)x.p=pw;x.r=role;x.name=g('m_name');x.pos=g('m_pos');x.ph=g('m_ph');x.em=g('m_em');x.perms=perms;x.st=g('m_st');
 }
 W('bp_users',US);closeModal();renderUsers();applyRO();
}
function delUser(i){
 if(!isAdmin())return;
 const t=US[i];
 if(t.r==='admin'&&US.filter(x=>x.r==='admin').length<2){alert('कम्तीमा एक प्रशासक रहनै पर्छ');return}
 if(!confirm(t.u+' लाई हटाउने हो?'))return;
 US.splice(i,1);W('bp_users',US);renderUsers();
}

/* ---------- generic edit dialog (every tab) ---------- */
function openModal(title,body,onSave){
 $('mdl').innerHTML=`<div class="mbox"><div class="card-head"><h3>${title}</h3><button class="btn light" onclick="closeModal()">बन्द गर्नुहोस्</button></div>${body}<p><button class="btn" id="mSave">सेभ गर्नुहोस्</button></p></div>`;
 $('mdl').style.display='flex';
 $('mSave').onclick=()=>onSave();
}
function closeModal(){$('mdl').style.display='none';$('mdl').innerHTML=''}
$('mdl').addEventListener('click',e=>{if(e.target.id==='mdl')closeModal()});
const FIELDS={
 citizens:[['n','पूरा नाम'],['c','नागरिकता नं.'],['a','ठेगाना'],['p','सम्पर्क'],['g','लिङ्ग','select',['','पुरुष','महिला','अन्य']],['w','वडा नं.']],
 plans:[['t','योजनाको नाम'],['a','रकम (रु.)'],['x','खर्च रकम (रु.)'],['s','स्थिति','select',['योजनाबद्ध','कार्यान्वयनमा','सम्पन्न']]],
 notices:[['t','शीर्षक'],['d','मिति'],['st','अवस्था','select',['प्रकाशित','ड्राफ्ट']],['img','फोटो (ऐच्छिक)','img'],['file','PDF फाइल (ऐच्छिक)','file']],
 news:[['t','शीर्षक'],['d','मिति'],['st','अवस्था','select',['प्रकाशित','ड्राफ्ट']],['img','फोटो (ऐच्छिक)','img'],['file','PDF फाइल (ऐच्छिक)','file']],
 hl:[['t','शीर्षक'],['d','मिति']],
 svc:[['i','आइकन (इमोजी)'],['n','सेवाको नाम'],['d','चाहिने कागजात']],
 videos:[['t','शीर्षक'],['u','YouTube लिङ्क']],
 slides:[['t','शीर्षक'],['d','विवरण'],['img','फोटो','img']],
 budget:[['t','शीर्षक'],['d','वर्ष / मिति'],['file','PDF फाइल','file']],
 pubs:[['t','शीर्षक'],['file','PDF फाइल','file']],
 team:[['n','नाम'],['r','पद'],['p','फोन'],['e','इमेल'],['ac','अवस्था','select',['सक्रिय','निष्क्रिय']],['img','फोटो','img']],
 apps:[['n','निवेदकको नाम'],['p','मोबाइल'],['s','सेवा','select',SERVICES],['cz','नागरिकता नं.'],['dob','जन्म मिति'],['wd','वडा नं.'],['addr','ठेगाना'],['dt','थप विवरण']]
};
const XK=['cz','dob','wd','addr','dt'];
function getList(k){return k==='citizens'?CIT:k==='plans'?PLANS:k==='apps'?APPS:ARR(k)}
function setList(k,v){
 if(k==='citizens'){CIT=v;return W('bp_citizens',CIT)}
 if(k==='plans'){PLANS=v;return W('bp_plans',PLANS)}
 if(k==='apps'){APPS=v;return saveApps()}
 return save(k,v);
}
function editItem(k,i){
 const list=getList(k),it=list[i];if(!it)return;
 const F=FIELDS[k],isApp=k==='apps',ex=isApp?(it.extra||{}):{};
 const val=f=>isApp&&XK.includes(f[0])?(ex[f[0]]||''):(it[f[0]]==null?'':it[f[0]]);
 const html=F.map(f=>{
  const id='m_'+f[0];
  if(f[2]==='select')return `<div class="field"><label>${f[1]}</label><select id="${id}" class="sel">${f[3].map(o=>`<option${o===val(f)?' selected':''}>${E(o)}</option>`).join('')}</select></div>`;
  if(f[2]==='file'||f[2]==='img'){const cur=it[f[0]]?(it[f[0]].name||'फोटो छ'):'छैन';return `<div class="field"><label>${f[1]}</label><input id="${id}" type="file" accept="${f[2]==='img'?'image/*':'application/pdf'}"><small class="muted">हाल: ${E(cur)}</small></div>`}
  return `<div class="field"><label>${f[1]}</label><input id="${id}" value="${E(val(f))}"></div>`;
 }).join('');
 openModal('सम्पादन',`<div class="formgrid">${html}</div>`,async()=>{
  const list2=getList(k),t=list2[i];if(!t)return;
  const tgt=isApp?(t.extra=t.extra||{}):t;
  for(const f of F){
   const el=$('m_'+f[0]);if(!el)continue;
   if(f[2]==='file'||f[2]==='img'){
    if(el.files&&el.files[0]){const d=f[2]==='img'?await readImgW(el.files[0],k==='slides'?1400:600):await readFileP(el.files[0]);if(d)t[f[0]]=d}
    continue;
   }
   if(isApp&&XK.includes(f[0]))tgt[f[0]]=el.value.trim();else t[f[0]]=el.value.trim();
  }
  setList(k,list2);closeModal();renderAll();
 });
}

/* ---------- lists and tables ---------- */
function listItems(key,id,withFile){
 const arr=ARR(key);
 return arr.map((x,i)=>`<div class="activity" style="align-items:center">${x.img?`<img class="thumb" src="${x.img}" alt="">`:''}<div style="flex:1"><b>${E(x.t)}</b><small>${E(x.d||'')}${x.file?' · 📎 PDF':''}${x.st==='ड्राफ्ट'?' · 📝 ड्राफ्ट':''}</small></div><div class="act">${withFile&&x.file?`<button class="btn light" onclick="dlf('${key}',${i})">⬇ डाउनलोड</button>`:''}<button class="btn light" onclick="editItem('${key}',${i})">सम्पादन</button><button class="btn danger" onclick="delItem('${key}',${i})">हटाउनुहोस्</button></div></div>`).join('')||'<div class="empty">अहिले कुनै वस्तु छैन</div>';
}
function renderCit(){
 const q=($('cq').value||'').toLowerCase();
 $('citRows').innerHTML=CIT.map((c,i)=>({c,i})).filter(({c})=>!q||[c.n,c.c].join(' ').toLowerCase().includes(q)).map(({c,i})=>`<tr><td><strong>${E(c.n)}</strong>${c.src?`<br><small class="muted">${E(c.src)}</small>`:''}</td><td>${E(c.c)}</td><td>${E(c.a)}</td><td>${E(c.p)}</td><td class="act"><button class="btn light" onclick="editItem('citizens',${i})">सम्पादन</button><button class="btn danger" onclick="delCit(${i})">हटाउनुहोस्</button></td></tr>`).join('')||'<tr><td colspan="5" class="empty">कुनै नागरिक छैन</td></tr>';
}
function renderRecs(){
 const q=($('rq').value||'').toLowerCase();
 const rows=APPS.map((a,i)=>({a,i})).filter(({a})=>!q||[a.id,a.n,a.s,a.p].join(' ').toLowerCase().includes(q)).reverse();
 $('recRows').innerHTML=rows.map(({a,i})=>`<tr><td>${E(a.id)}</td><td><strong>${E(a.n)}</strong><br><small>${E(a.p)}</small>${((a.extra&&a.extra.custom)||[]).map(c=>`<br><small class="muted">${E(c[0])}: ${E(c[1])}</small>`).join('')}${attList(a).length>0?`<br><button type="button" class="btn light" style="margin:4px 0" onclick="viewAll(${i})">👁 सबै फाइल एकैसाथ हेर्नुहोस् (${attList(a).length})</button>`:''}${(a.extra&&a.extra.members&&a.extra.members.length)?`<br><small>अन्य व्यक्ति: ${a.extra.members.length} जना</small>`:""}</td><td>${E(a.s)}${a.extra&&a.extra.ty?` (${E(a.extra.ty)})`:''}</td><td>${dt(a.t)}</td><td><select class="sel" onchange="setSt(${i},this.value)">${ST.map(s=>`<option${s===(a.st||'नयाँ')?' selected':''}${s==='स्वीकृत'&&a.st!=='स्वीकृत'&&!vwAll(a)?' disabled':''}>${s}</option>`).join('')}</select>${a.st==='स्वीकृत'?'':`<br><label style="display:flex;gap:6px;align-items:center;margin-top:6px;font-size:.85em;cursor:pointer"><input type="checkbox" style="width:auto"${a.chal!==false?' checked':''} onchange="APPS[${i}].chal=this.checked;saveApps()"> चलानी पनि गर्ने</label>`}${a.by?`<br><small class="muted">${E(a.by)} · ${a.at?dt(a.at)+' '+new Date(a.at).toLocaleTimeString('ne-NP',{hour:'2-digit',minute:'2-digit'}):''}</small>`:''}</td><td class="act">${a.st==='स्वीकृत'?`<button class="btn ok" onclick="openLetter(${i})">पत्र (PDF)</button> <button class="btn light" onclick="wordLetter(${i})">पत्र (Word)</button>`:''}<button class="btn light" onclick="formView(${i})">फारम विवरण</button><button class="btn light" onclick="editItem('apps',${i})">सम्पादन</button><button class="btn danger" onclick="delApp(${i})">हटाउनुहोस्</button></td></tr>`).join('')||'<tr><td colspan="6" class="empty">कुनै निवेदन फेला परेन</td></tr>';
 nvSvcFill();
}
function addRecord(){
 const g=k=>{const f=NVF.find(x=>x.k===k);return f&&!f.h?nvVal(f):''};
 const n=g('rn');if(!n){alert('निवेदकको नाम भर्नुहोस्');return}
 for(const f of NVF){if(f.r&&!f.h&&!nvVal(f)){alert(f.l+' भर्नुहोस्');return}}
 const custom=NVF.filter(f=>f.k[0]==='x'&&!f.h).map(f=>[f.l,nvVal(f)]).filter(x=>x[1]);
 APPS.push({id:nextAppId('BP',APPS),n,p:g('rp'),em:g('re'),ad:g('ra'),s:g('rs'),t:Date.now(),st:'नयाँ',extra:{dt:g('rd'),addr:g('ra'),custom}});
 saveApps();NVF.forEach(f=>{const e=$(nvId(f));if(e&&f.t!=='service')e.value=''});renderAll();
}
function toggleChal(i,on){const a=APPS[i];if(!a)return;if(on){a.chal=true;autoChal(a)}else{const k=CHAL.findIndex(x=>x.app===a.id);if(k>=0){if(!confirm('यो सिफारिसको चलानी हटाउने हो?')){renderSif();return}CHAL.splice(k,1);W('bp_chalani',CHAL)}a.chal=false}saveApps();renderEvents()}
function renderEvents(){renderSif();renderReg();renderRep();renderChal()}
const gx=a=>({em:a.em||(a.extra&&a.extra.em)||'',ad:a.ad||(a.extra&&a.extra.ad)||''});
function renderSif(){
 $('evRows').innerHTML=APPS.map((a,i)=>({a,i})).filter(({a})=>a.st==='स्वीकृत').reverse().map(({a,i})=>{const g=gx(a),c=CHAL.find(x=>x.app===a.id);
  const rj=a.rj?`<span class="pill approved">रुजु भयो</span><br><small class="muted">${E(a.rj.by)}</small>`:`<button class="btn ok" onclick="rujju(${i})">✅ रुजु गर्नुहोस्</button>`;
  return `<tr><td>${E(a.id)}</td><td><strong>${E(a.n)}</strong><br><small>${E(a.p||'')} ${E(g.em)}</small></td><td>${E(a.s)}</td><td><label style="display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" style="width:auto"${c?' checked':''} onchange="toggleChal(${i},this.checked)"><strong>${E(c?c.no:'चलानी')}</strong></label></td><td>${E((a.rep||{}).n||'—')}</td><td>${rj}</td><td>${dt(a.at||a.t)}</td><td class="act"><button class="btn light" ${a.rj?'':'disabled'} title="रुजु गरेपछि मात्र खुल्छ" onclick="recWord(${i})">Word</button><button class="btn light" ${a.rj?'':'disabled'} title="रुजु गरेपछि मात्र खुल्छ" onclick="recPdf(${i})">PDF</button><button class="btn light" onclick="recMail(${i})">✉️ इमेल</button><button class="btn light" onclick="recSms(${i})">💬 SMS</button><button class="btn light" onclick="showChal('${a.id}')">📮 चलानी</button></td></tr>`}).join('')||'<tr><td colspan="8" class="empty">स्वीकृत सिफारिस छैन</td></tr>'}
function recDoc(a){return letterOf(a,true)}
function dlFile(n,m,t){const x=document.createElement('a');x.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:m}));x.download=n;x.click()}
const recWord=i=>{if(!APPS[i].rj){alert('पहिले रुजु गर्नुहोस्। रुजु नभई Word बन्दैन।');return}dlFile(APPS[i].n+'-सिफारिस.doc','application/msword',recDoc(APPS[i]))};
function recPdf(i){if(!APPS[i].rj){alert('पहिले रुजु गर्नुहोस्। रुजु नभई PDF बन्दैन।');return}const w=window.open('','_blank');if(!w){alert('Pop-up अनुमति दिनुहोस्');return}w.document.write(recDoc(APPS[i]));w.document.close();setTimeout(()=>w.print(),500)}
function openLink(u){const x=document.createElement('a');x.href=u;x.target='_blank';x.click()}
function recMail(i){const a=APPS[i],g=gx(a);if(!a.rj){alert('पहिले रुजु गर्नुहोस्। रुजु नभई इमेल पठाइँदैन।');return}if(!g.em){alert('यस निवेदकको इमेल छैन');return}recWord(i);openLink('mailto:'+g.em+'?subject='+encodeURIComponent('सिफारिस पत्र — '+a.id)+'&body='+encodeURIComponent('नमस्कार '+a.n+',\nतपाईंको निवेदन स्वीकृत भयो। सिफारिस पत्र (Word) डाउनलोड भएको फाइल यस इमेलमा संलग्न गर्नुहोस्।\n— वडा कार्यालय'))}
function recSms(i){const a=APPS[i];if(!a.rj){alert('पहिले रुजु गर्नुहोस्। रुजु नभई SMS पठाइँदैन।');return}if(!a.p){alert('यस निवेदकको मोबाइल छैन');return}openLink('sms:'+a.p+'?body='+encodeURIComponent('नमस्कार '+a.n+', तपाईंको निवेदन ('+a.id+') स्वीकृत भयो। सिफारिस पत्र वडा कार्यालयबाट लिनुहोस्। — वडा कार्यालय'))}
function addReg(){}
function renderReg(){}

/* ---- निवेदन / चलानी: Excel, PDF हेर्ने, प्रिन्ट ---- */
function listData(kind){
 if(kind==='chal'){
  const h=['चलानी नं.','मिति','दर्ता नं.','निवेदक','बैठक / निर्णय','बैठक मिति','विषय','ठेगाना','कहाँ जान्छ'];
  return{t:'चलानी सूची',h,r:CHAL.map(c=>{const a=APPS.find(x=>x.id===c.app)||{};return[c.no,c.dt,c.app,a.n||'',c.mt,c.md,c.sub,c.addr,c.to]})};
 }
 const h=['दर्ता नं.','नाम','मोबाइल','इमेल','ठेगाना','सेवा','मिति','स्थिति'];
 return{t:'निवेदन सूची',h,r:APPS.map(a=>{const g=gx(a);return[a.id,a.n,a.p||'',g.em,g.ad||(a.extra&&a.extra.addr)||'',a.s,dt(a.t),a.st||'नयाँ']})};
}
function listHtml(kind,tools){
 const d=listData(kind);
 return '<html><head><meta charset="utf-8"><title>'+d.t+'</title><style>body{font-family:Mukta,"Noto Sans Devanagari",Arial,sans-serif;padding:18px}h2{text-align:center;margin:0 0 4px}p{text-align:center;margin:0 0 14px;color:#555}table{border-collapse:collapse;width:100%;font-size:13px}th,td{border:1px solid #444;padding:5px 7px;text-align:left}th{background:#eee}.bar{margin-bottom:12px;text-align:center}@media print{.bar{display:none}}</style></head><body>'
 +(tools?'<div class="bar"><button onclick="window.print()">🖨️ प्रिन्ट / PDF बनाउनुहोस्</button></div>':'')
 +'<h2>'+E(document.title||'वडा कार्यालय')+'</h2><p>'+d.t+' — '+dt(Date.now())+'</p><table><thead><tr>'+d.h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'
 +(d.r.map(x=>'<tr>'+x.map(y=>'<td>'+E(String(y==null?'':y))+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="'+d.h.length+'">केही छैन</td></tr>')+'</tbody></table></body></html>';
}
function viewList(kind,doPrint){
 const w=window.open('','_blank');if(!w){alert('Pop-up अनुमति दिनुहोस्');return}
 w.document.write(listHtml(kind,true));w.document.close();
 if(doPrint)setTimeout(()=>w.print(),500);
}
function xlsList(kind){
 const d=listData(kind);
 dlFile((kind==='chal'?'चलानी-सूची':'निवेदन-सूची')+'.xls','application/vnd.ms-excel','<html><head><meta charset="utf-8"></head><body><table border="1"><tr>'+d.h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+d.r.map(x=>'<tr>'+x.map(y=>'<td>'+E(String(y==null?'':y))+'</td>').join('')+'</tr>').join('')+'</table></body></html>');
}
function xlsReg(){xlsList('apps')}
function xlsReg_old(){const h=['दर्ता नं.','नाम','मोबाइल','इमेल','ठेगाना','सेवा','मिति','स्थिति'];const r=APPS.map(a=>{const g=gx(a);return [a.id,a.n,a.p||'',g.em,g.ad,a.s,dt(a.t),a.st||'नयाँ']});dlFile('निवेदन-दर्ता.xls','application/vnd.ms-excel','<html><head><meta charset="utf-8"></head><body><table border="1"><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+r.map(x=>'<tr>'+x.map(y=>'<td>'+E(String(y))+'</td>').join('')+'</tr>').join('')+'</table></body></html>')}
function addRep(){const n=$('r_n').value.trim();if(!n){alert('नाम भर्नुहोस्');return}const rd=id=>new Promise(ok=>{const f=$(id).files[0];if(!f)return ok('');const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(f)});Promise.all([rd('r_s'),rd('r_st'),rd('r_se')]).then(([sig,stamp,seal])=>{REPS.push({n,po:$('r_po').value.trim(),a:$('r_a').value.trim(),p:$('r_p').value.trim(),sig,stamp,seal});W('bp_reps',REPS);['r_n','r_po','r_a','r_p','r_s','r_st','r_se'].forEach(x=>$(x).value='');renderRep()})}
const rdRaw=f=>new Promise(ok=>{if(!f)return ok(null);const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(f)});
function editRep(i){
 const r=REPS[i];if(!r)return;
 const im=(k,l)=>`<div class="field"><label>${l}</label>${r[k]?`<img src="${r[k]}" style="height:44px;display:block;margin-bottom:6px;background:#fff;border:1px solid #ddd;padding:2px">`:'<small class="muted">हाल: छैन</small>'}<input id="er_${k}" type="file" accept="image/*">${r[k]?`<label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="erd_${k}" style="width:auto"> यो फोटो हटाउने</label>`:''}</div>`;
 openModal('प्रतिनिधि सम्पादन',`<div class="formgrid"><div class="field"><label>नाम *</label><input id="er_n" value="${E(r.n)}"></div><div class="field"><label>पद</label><input id="er_po" value="${E(r.po)}"></div><div class="field"><label>ठेगाना</label><input id="er_a" value="${E(r.a)}"></div><div class="field"><label>मोबाइल</label><input id="er_p" value="${E(r.p)}"></div>${im('sig','हस्ताक्षर (फोटो)')}${im('stamp','नाम/पदको छाप (फोटो)')}${im('seal','कार्यालयको गोलो छाप (फोटो)')}</div><p class="muted">नयाँ फोटो छान्नुभएन भने पुरानै रहन्छ।</p>`,async()=>{
  const n=$('er_n').value.trim();if(!n){alert('नाम भर्नुहोस्');return}
  const old=r.n;
  r.n=n;r.po=$('er_po').value.trim();r.a=$('er_a').value.trim();r.p=$('er_p').value.trim();
  for(const k of ['sig','stamp','seal']){
   const d=$('erd_'+k);if(d&&d.checked)r[k]='';
   const f=$('er_'+k).files[0];if(f){const x=await rdRaw(f);if(x)r[k]=x}
  }
  REPS[i]=r;if(!W('bp_reps',REPS))return;
  APPS.forEach(a=>{if(a.rep&&a.rep.n===old&&a.st==='स्वीकृत'&&!a.rj)a.rep=r});saveApps();
  closeModal();renderRep();renderEvents();
 });
}
function renderRep(){$('repRows').innerHTML=REPS.map((r,i)=>`<tr><td><strong>${E(r.n)}</strong></td><td>${E(r.po)}</td><td>${E(r.a)}</td><td>${E(r.p)}</td><td>${r.sig?`<img src="${r.sig}" style="height:36px">`:'—'}</td><td>${r.stamp?`<img src="${r.stamp}" style="height:36px">`:'—'}</td><td>${r.seal?`<img src="${r.seal}" style="height:36px">`:'—'}</td><td><label style="display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" style="width:auto"${r.on!==false?' checked':''} onchange="REPS[${i}].on=this.checked;W('bp_reps',REPS);renderRep()">${r.on!==false?'हो':'होइन'}</label></td><td class="act"><button class="btn light" onclick="editRep(${i})">सम्पादन</button><button class="btn danger" onclick="if(confirm('हटाउने?')){REPS.splice(${i},1);W('bp_reps',REPS);renderRep()}">हटाउनुहोस्</button></td></tr>`).join('')||'<tr><td colspan="9" class="empty">प्रतिनिधि छैन</td></tr>'}
function gsRun(v){
 const b=$('gsBox');v=v.trim().toLowerCase();if(!v){b.classList.remove('open');return}
 let h='',c=0,pgH='',dH='';
 const flat=x=>typeof x==='string'?x:Object.values(x).filter(y=>typeof y==='string'&&y.length<300).join(' ');
 const m=x=>{const t=flat(x).toLowerCase();return t.includes(v)||T(t).toLowerCase().includes(v)};
 document.querySelectorAll('.nav a[data-page]').forEach(a=>{
  const pg=a.dataset.page;if(lvl(pg)==='none')return;
  const sec=$('p-'+pg),lab=a.textContent.trim();
  const txt=lab+' '+(sec?[...sec.querySelectorAll('h1,.subtitle,h3,label,th,.btn')].map(e=>e.textContent).join(' '):'');
  if(m(txt)&&c<20){c++;pgH+=`<div class="bi" onclick="gsGo('${pg}')"><span class="bic">${SV(IC[pg]||'')}</span><span><b>${E(lab)}</b><small>${E(T('पेज'))}</small></span></div>`}
 });
 const src=[[CIT,'citizens'],[APPS,'recommendations'],[ARR('notices'),'notices'],[PLANS,'plans'],[ARR('team'),'employees'],[typeof REPS!=='undefined'?REPS:[],'rep'],[ARR('docs'),'documents'],[ARR('budget'),'budget'],[isAdmin()&&typeof US!=='undefined'?US.map(({p,...r})=>r):[],'users']];
 let dc=0;
 src.forEach(([arr,pg])=>{if(lvl(pg)==='none')return;(Array.isArray(arr)?arr:[]).forEach(x=>{if(dc>=14||!x||typeof x!=='object')return;
  if(m(x)){dc++;dH+=`<div class="bi" onclick="gsGo('${pg}')"><span class="bic">${SV(IC[pg]||'')}</span><span><b>${E(x.n||x.t||x.name||x.title||x.u||x.id||'')}</b><small>${E(x.s||x.r||x.d||x.po||x.id||'')}</small></span></div>`}})});
 h=(pgH?'<div class="bh2">'+E(T('पेज'))+'</div>'+pgH:'')+(dH?'<div class="bh2">'+E(LANG==='en'?'Records':'विवरण / रेकर्ड')+'</div>'+dH:'');
 b.innerHTML=h||'<div class="be">'+E(T('केही भेटिएन'))+'</div>';b.classList.add('open');
}
function gsGo(p){$('gsBox').classList.remove('open');$('gs').value='';show(p)}
document.addEventListener('click',e=>{if(!e.target.closest('.gsw'))$('gsBox').classList.remove('open')});
function addEvent(){
 const n=$('ev_n').value.trim();if(!n){alert('निवेदकको नाम भर्नुहोस्');return}
 APPS.push({id:'EV-'+Date.now().toString().slice(-6),n,p:$('ev_p').value.trim(),s:$('ev_t').value,t:Date.now(),st:'नयाँ',extra:{}});
 saveApps();['ev_n','ev_p'].forEach(x=>$(x).value='');renderAll();
}
function renderPlans(){
 $('planRows').innerHTML=PLANS.map((p,i)=>`<tr><td><strong>${E(p.t)}</strong></td><td>${(+p.a||0).toLocaleString('en-US')}</td><td>${E(p.s)}</td><td class="act"><button class="btn light" onclick="editItem('plans',${i})">सम्पादन</button><button class="btn danger" onclick="delPlan(${i})">हटाउनुहोस्</button></td></tr>`).join('')||'<tr><td colspan="4" class="empty">योजना थपिएको छैन</td></tr>';
}
function renderEmp(){
 $('empRows').innerHTML=ARR('team').map((m,i)=>`<tr><td><img class="thumb" src="${m.img||svgURL(avatarSVG(m.n))}"></td><td><strong>${E(m.n)}</strong></td><td>${E(m.r)}</td><td>${E(m.p)}</td><td>${E(m.e)}</td><td class="act"><button class="btn light" onclick="editItem('team',${i})">सम्पादन</button><button class="btn danger" onclick="delItem('team',${i})">हटाउनुहोस्</button></td></tr>`).join('')||'<tr><td colspan="6" class="empty">कर्मचारी थपिएको छैन</td></tr>';
}

/* ---------- account card: photo, details and what this account may do ---------- */
function renderProfileCard(){
 if(!ME)return;
 const perms=PERM_PAGES.map(([k,l])=>{const v=lvl(k);return `<tr><td>${E(l)}</td><td><span class="pill ${v==='edit'?'approved':v==='view'?'pending':'rejected'}">${v==='edit'?'एडिट गर्न पाउने':v==='view'?'हेर्न मात्र':'नपाउने'}</span></td></tr>`}).join('');
 $('pfCard').innerHTML=`<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-bottom:16px">
  <div style="width:110px;height:110px;border-radius:50%;background:var(--hover);display:grid;place-items:center;overflow:hidden;font-size:42px;font-weight:700;color:var(--primary)">${ME.photo?`<img src="${ME.photo}" alt="" style="width:100%;height:100%;object-fit:cover">`:E((ME.name||ME.u).charAt(0).toUpperCase())}</div>
  <div><h2 style="margin:0;color:var(--heading)">${E(ME.name||ME.u)}</h2><div class="muted">${E(ME.pos||'')}</div><div>${ME.r==='admin'?'प्रशासक (सबै अधिकार)':'प्रयोगकर्ता'}</div></div></div>
 <div class="formgrid" style="margin-bottom:12px"><div><b>प्रयोगकर्ता नाम:</b> ${E(ME.u)}</div><div><b>फोन:</b> ${E(ME.ph||'—')}</div><div><b>इमेल:</b> ${E(ME.em||'—')}</div></div>
 <h3 style="margin:14px 0 8px;color:var(--heading)">मेरा अधिकार</h3>
 <div class="tablewrap"><table><tbody>${perms}</tbody></table></div>`;
}

/* ---------- photos & slider ---------- */
const DEF_SLIDES=[{t:"अनलाइन निवेदन सेवा सुरु",d:"अब घरबाटै सिफारिसका लागि निवेदन दिन सकिन्छ।",img:""},{t:"सामाजिक सुरक्षा भत्ता वितरण कार्यक्रम सम्पन्न",d:"वडा कार्यालयले भत्ता वितरण कार्यक्रम सञ्चालन गर्‍यो।",img:""},{t:"वडास्तरीय योजना छनोट कार्यशाला",d:"योजना तथा कार्यक्रम छलफलमा वडावासीको सहभागिता।",img:""}];
const slidesNow=()=>ARR('slides');
function readImgW(f,max){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{
 const s=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',0.8))};im.onerror=()=>{alert('यो फोटो खुलेन।');res(null)};im.src=r.result};r.readAsDataURL(f)})}
function renderMedia(){
 const L=slidesNow();
 $('slideList').innerHTML=L.map((s,i)=>`<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);flex-wrap:wrap">
  ${s.img?`<img src="${s.img}" alt="" style="width:120px;height:68px;object-fit:cover;border-radius:8px">`:'<div style="width:120px;height:68px;border-radius:8px;background:var(--hover);display:grid;place-items:center;font-size:12px;color:var(--muted,#888)">फोटो छैन</div>'}
  <div style="flex:1;min-width:160px"><b>${E(s.t)||'(शीर्षक छैन)'}</b><br><small>${E(s.d)}</small></div>
  <label class="btn light" style="cursor:pointer">फोटो राख्नुहोस्<input type="file" accept="image/*" style="display:none" onchange="setSlideImg(${i},this)"></label>
  <button class="btn light" onclick="editItem('slides',${i})">सम्पादन</button><button class="btn danger" onclick="delSlide(${i})">हटाउनुहोस्</button></div>`).join('')||'<p class="muted">कुनै स्लाइड छैन।</p>';
 $('ofcPrev').innerHTML=CT.office?`<img src="${CT.office}" alt="" style="max-width:260px;max-height:300px;border-radius:10px;display:block">`:'<p class="muted">फोटो राखिएको छैन (साइटमा ward-office.jpg वा 🏛️ देखिन्छ)।</p>';
}
async function setSlideImg(i,inp){const f=inp.files[0];if(!f)return;const img=await readImgW(f,1400);if(!img)return;const L=slidesNow();L[i].img=img;if(save('slides',L))renderMedia()}
async function addSlide(){const f=$('sl_f').files[0];if(!f){alert('फोटो छान्नुहोस्।');return}const img=await readImgW(f,1400);if(!img)return;
 const L=slidesNow();L.push({t:$('sl_t').value.trim(),d:$('sl_d').value.trim(),img});if(save('slides',L)){['sl_t','sl_d','sl_f'].forEach(x=>$(x).value='');renderMedia()}}
function delSlide(i){if(!confirm('यो स्लाइड हटाउने हो?'))return;const L=slidesNow();L.splice(i,1);if(save('slides',L))renderMedia()}
async function setOffice(){const f=$('of_f').files[0];if(!f){alert('फोटो छान्नुहोस्।');return}const img=await readImgW(f,900);if(!img)return;if(save('office',img)){$('of_f').value='';renderMedia()}}
function delOffice(){if(!confirm('फोटो हटाउने हो?'))return;if(save('office',''))renderMedia()}

/* ---------- website content (services, videos, gallery, contact, logo/banner) ---------- */
const rowGen=(key,main,sub,i)=>`<div class="activity" style="align-items:center"><div style="flex:1"><b>${E(main)}</b><small>${E(sub||'')}</small></div><div class="act"><button class="btn light" onclick="editItem('${key}',${i})">सम्पादन</button><button class="btn danger" onclick="delItem('${key}',${i})">हटाउनुहोस्</button></div></div>`;
const EMPTY='<div class="empty">अहिले कुनै वस्तु छैन</div>';
function renderSite(){
 renderPopup();
 const c=Object.assign({},DEFC().contact||{},CT.contact||{});
 ['addr','email','phone','hw','hs'].forEach(k=>{const e=$('ct_'+k);if(e&&document.activeElement!==e)e.value=c[k]||''});
 $('hlList').innerHTML=ARR('hl').map((x,i)=>rowGen('hl',x.t,x.d,i)).join('')||EMPTY;
 $('svcList').innerHTML=ARR('svc').map((x,i)=>rowGen('svc',(x.i||'')+' '+(x.n||''),x.d,i)).join('')||EMPTY;
 $('vidList').innerHTML=ARR('videos').map((x,i)=>rowGen('videos',x.t,x.u,i)).join('')||EMPTY;
 renderGalEd();renderDsg();
}

function popupNow(){return Object.assign({on:false,img:'',t:'',d:'',link:'',freq:'always'},DEFC().popup||{},CT.popup||{})}
function popupForm(){const p=popupNow();return{on:$('pp_on').checked,img:p.img||'',t:$('pp_t').value.trim(),d:$('pp_d').value.trim(),link:$('pp_l').value.trim(),freq:$('pp_f').value}}
function renderPopup(){const p=popupNow();
 if(document.activeElement&&['pp_t','pp_d','pp_l'].includes(document.activeElement.id))return;
 $('pp_on').checked=!!p.on;$('pp_t').value=p.t||'';$('pp_d').value=p.d||'';$('pp_l').value=p.link||'';$('pp_f').value=p.freq||'always';
 $('ppImg').innerHTML=p.img?`<img src="${p.img}" alt="" style="max-width:260px;max-height:200px;border-radius:8px;display:block">`:'<small class="muted">फोटो राखिएको छैन (शीर्षक/विवरण मात्र पनि देखाउन मिल्छ)</small>'}
function savePopup(){const p=popupForm();if(p.link&&!/^https?:\/\//.test(p.link)){alert('लिङ्क https:// बाट सुरु हुनुपर्छ।');return}
 if(p.on&&!p.img&&!p.t&&!p.d){alert('पप-अप देखाउन फोटो वा शीर्षक/विवरण राख्नुहोस्।');return}
 if(save('popup',p))alert(p.on?'सेभ भयो — पप-अप ON छ ✔':'सेभ भयो — पप-अप OFF छ ✔')}
async function setPopupImg(inp){const f=inp.files[0];if(!f)return;const d=await readImgW(f,900);if(!d)return;const p=popupForm();p.img=d;if(save('popup',p))renderPopup()}
function delPopupImg(){const p=popupForm();p.img='';if(save('popup',p))renderPopup()}
function saveContact(){const c={};['addr','email','phone','hw','hs'].forEach(k=>c[k]=$('ct_'+k).value.trim());if(save('contact',c))alert('सेभ भयो ✔')}
function addSvc(){const n=$('sv_n').value.trim();if(!n){alert('सेवाको नाम भर्नुहोस्।');return}
 const L=ARR('svc').slice();L.push({i:$('sv_i').value.trim()||'📝',n,d:$('sv_d').value.trim()});if(save('svc',L)){['sv_i','sv_n','sv_d'].forEach(x=>$(x).value='');renderSite()}}
function addVideo(){const t=$('vd_t').value.trim();if(!t){alert('शीर्षक भर्नुहोस्।');return}
 const L=ARR('videos').slice();L.push({t,u:$('vd_u').value.trim()});if(save('videos',L)){['vd_t','vd_u'].forEach(x=>$(x).value='');renderSite()}}
function renderGalEd(){
 $('galBox').innerHTML=ARR('gal').map((g,i)=>`<div style="padding:12px 0;border-bottom:1px solid var(--line)">
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input value="${E(g.t)}" style="flex:1;min-width:160px" onchange="galRename(${i},this.value)">
  <label class="btn light" style="cursor:pointer">फोटो थप्नुहोस्<input type="file" accept="image/*" multiple style="display:none" onchange="galAdd(${i},this)"></label>
  <button class="btn danger" onclick="galDelAlbum(${i})">एल्बम हटाउनुहोस्</button></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${(g.imgs||[]).map((s,p)=>`<div style="position:relative"><img src="${s}" alt="" style="width:90px;height:68px;object-fit:cover;border-radius:6px"><button class="btn danger" style="position:absolute;top:2px;right:2px;padding:0 6px;min-width:0" onclick="galDelImg(${i},${p})">✕</button></div>`).join('')||'<small class="muted">फोटो छैन</small>'}</div></div>`).join('')||EMPTY;
}
function galRename(i,v){const G=ARR('gal').slice();if(!G[i])return;G[i].t=v.trim();save('gal',G)}
async function galAdd(i,inp){const G=ARR('gal').slice();if(!G[i])return;G[i].imgs=(G[i].imgs||[]).slice();
 for(const f of [...inp.files]){const d=await readImgW(f,1000);if(d)G[i].imgs.push(d)}
 if(save('gal',G))renderGalEd()}
function galDelImg(i,p){const G=ARR('gal').slice();G[i].imgs.splice(p,1);if(save('gal',G))renderGalEd()}
function galDelAlbum(i){if(!confirm('यो एल्बम हटाउने हो?'))return;const G=ARR('gal').slice();G.splice(i,1);if(save('gal',G))renderGalEd()}
function addAlbum(){const t=$('al_t').value.trim();if(!t){alert('एल्बमको नाम भर्नुहोस्।');return}const G=ARR('gal').slice();G.push({t,imgs:[]});if(save('gal',G)){$('al_t').value='';renderGalEd()}}
function renderDsg(){
 const box=(k,label,st)=>`<div style="margin-bottom:16px"><b>${label}</b><div style="margin:8px 0">${CT[k]?`<img src="${CT[k]}" alt="" style="${st}">`:'<small class="muted">अहिले छैन</small>'}</div>
  <label class="btn light" style="cursor:pointer">अपलोड गर्नुहोस्<input type="file" accept="image/*" style="display:none" onchange="setDsg('${k}',this)"></label> ${CT[k]?`<button class="btn danger" onclick="delDsg('${k}')">हटाउनुहोस्</button>`:''}</div>`;
 $('dsgBox').innerHTML=box('logo','लोगो (वेबसाइटको माथिको पट्टीमा)','height:70px;border-radius:8px')+box('banner','ब्यानर (सूचना पट्टीभन्दा माथि)','max-width:100%;max-height:120px;border-radius:8px');
}
async function setDsg(k,inp){const f=inp.files[0];if(!f)return;const d=await readImgW(f,k==='logo'?300:1600);if(d&&save(k,d))renderDsg()}
function delDsg(k){if(!confirm('हटाउने हो?'))return;if(save(k,''))renderDsg()}

/* ---------- सेवा तथा कागजात बिल्डर ---------- */
function svcDocs(x){if(Array.isArray(x.docs))return x.docs;let d=[];try{d=parent.BP_SVCDOCS?parent.BP_SVCDOCS(x):[]}catch(e){}return d.map(t=>({t:t.replace(/\s*\*$/,''),r:/\*$/.test(t)}))}
function svcAll(){return ARR('svc').map(x=>{const c=Object.assign({},x);c.docs=svcDocs(x).map(d=>({t:d.t,r:!!d.r}));return c})}
function svcPut(L,keep){if(!save('svc',L))return;try{parent.BP_SYNC&&parent.BP_SYNC()}catch(e){}if(!keep){renderSvcB();renderFD()}}
function svcSet(i,k,v){const L=svcAll();if(!L[i])return;v=v.trim();
 if(k==='n'){const old=L[i].n;if(!v||v===old)return;if(L.some(x=>x.n===v)){alert('यो नामको सेवा पहिल्यै छ।');return}const o=Object.assign({},CT.sf||{});o[v]=fdGet(old);delete o[old];if(!save('sf',o))return}
 L[i][k]=v;svcPut(L,1)}
function svcDocSet(i,j,k,v){const L=svcAll();if(!L[i]||!L[i].docs[j])return;L[i].docs[j][k]=k==='r'?!!v:v.trim();svcPut(L,k==='t')}
function svcDocAdd(i){const L=svcAll();if(!L[i])return;L[i].docs.push({t:'',r:false});svcPut(L)}
function svcDocDel(i,j){const L=svcAll();if(!L[i])return;L[i].docs.splice(j,1);svcPut(L)}
function svcDel(i){const L=svcAll();if(!L[i]||!confirm('"'+L[i].n+'" सेवा हटाउने हो?'))return;L.splice(i,1);svcPut(L)}
function svcAdd(){const n=$('sb_n').value.trim();if(!n){alert('सेवाको नाम भर्नुहोस्।');return}
 const docs=$('sb_docs').value.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>({t:x.replace(/\s*\*$/,''),r:/\*$/.test(x)}));
 const L=svcAll();L.push({i:$('sb_i').value.trim()||'📝',n,d:$('sb_d').value.trim(),docs:docs.length?docs:[{t:'सम्बन्धित कागजात (यदि भए)',r:false}]});
 svcPut(L);['sb_i','sb_n','sb_d','sb_docs'].forEach(x=>$(x).value='')}
function renderSvcB(){const el=$('svcBuilder');if(!el)return;
 if(el.contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
 el.innerHTML=svcAll().map((x,i)=>`<div class="card"><div class="formgrid">
  <div class="field"><label>आइकन</label><input value="${E(x.i||'')}" onchange="svcSet(${i},'i',this.value)"></div>
  <div class="field"><label>सेवाको नाम</label><input value="${E(x.n||'')}" onchange="svcSet(${i},'n',this.value)"></div>
  <div class="field"><label>छोटो विवरण</label><input value="${E(x.d||'')}" onchange="svcSet(${i},'d',this.value)"></div></div>
  <h4 style="margin:14px 0 6px">चाहिने कागजात (${x.docs.length})</h4>
  ${x.docs.map((d,j)=>`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0"><input style="flex:1;min-width:200px" value="${E(d.t)}" placeholder="कागजातको नाम" onchange="svcDocSet(${i},${j},'t',this.value)"><label style="white-space:nowrap"><input type="checkbox" style="width:auto"${d.r?' checked':''} onchange="svcDocSet(${i},${j},'r',this.checked)"> अनिवार्य</label><button class="btn danger" onclick="svcDocDel(${i},${j})">हटाउनुहोस्</button></div>`).join('')}
  <p style="margin-top:10px"><button class="btn light" onclick="svcDocAdd(${i})">+ कागजात थप्नुहोस्</button> <button class="btn danger" onclick="svcDel(${i})">सेवा हटाउनुहोस्</button></p></div>`).join('')||'<div class="card"><p class="muted">कुनै सेवा छैन।</p></div>'}


function ffAll(){let DF=[];try{DF=parent.BP_FFDEF?parent.BP_FFDEF():[]}catch(e){}const nl=L=>L.map(f=>Object.assign({},f,{lock:f.k==='n'?1:0},String(f.l||'').trim()?{}:{l:(DF.find(d=>d.k===f.k)||{}).l||'थप विवरण'}));if(Array.isArray(CT.ff)&&CT.ff.length)return nl(CT.ff);try{return parent.BP_FF?nl(parent.BP_FF()):[]}catch(e){return[]}}
function ffPut(L,keep){if(!save('ff',L))return;try{parent.BP_SYNC&&parent.BP_SYNC()}catch(e){}if(!keep)renderFF()}
function ffSet(i,k,v){const L=ffAll();if(!L[i])return;if(k==='l'&&!String(v).trim()){alert('फिल्डको नाम खाली राख्न मिल्दैन।');renderFF();return}L[i][k]=k==='l'?v.trim():(v?1:0);ffPut(L,k==='l')}
function ffMove(i,d){const L=ffAll(),j=i+d;if(!L[i]||!L[j])return;[L[i],L[j]]=[L[j],L[i]];ffPut(L)}
function ffReset(){if(!confirm('आधारभूत फिल्डहरू मूल अवस्थामा फर्काउने हो?'))return;if(save('ff',[])){try{parent.BP_SYNC&&parent.BP_SYNC()}catch(e){}renderFF()}}
function ffDel(i){const L=ffAll();if(!L[i]||!confirm('"'+L[i].l+'" फिल्ड हटाउने हो?'))return;L.splice(i,1);ffPut(L)}
function ffAdd(){const n=$('ff_new').value.trim();if(!n){alert('फिल्डको नाम भर्नुहोस्।');return}const L=ffAll();const di=L.findIndex(f=>f.k==='dt');const f={k:'x'+Date.now().toString(36),l:n,r:0,on:1,custom:1};if(di>=0)L.splice(di,0,f);else L.push(f);ffPut(L);$('ff_new').value=''}
function renderFF(){const el=$('ffBox');if(!el)return;if(el.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
 el.innerHTML=ffAll().map((f,i)=>`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0"><input style="flex:1;min-width:200px" value="${E(f.l)}" onchange="ffSet(${i},'l',this.value)"><label style="white-space:nowrap"><input type="checkbox" style="width:auto"${f.r?' checked':''}${f.lock?' disabled':''} onchange="ffSet(${i},'r',this.checked)"> अनिवार्य</label><label style="white-space:nowrap"><input type="checkbox" style="width:auto"${f.on?' checked':''}${f.lock?' disabled':''} onchange="ffSet(${i},'on',this.checked)"> देखाउने</label><button class="btn light" onclick="ffMove(${i},-1)" title="माथि">↑</button><button class="btn light" onclick="ffMove(${i},1)" title="तल">↓</button>${f.lock?'':`<button class="btn danger" onclick="ffDel(${i})">हटाउनुहोस्</button>`}</div>`).join('')}

/* ---------- फारम डिजाइन ---------- */
const FDT=[['text','लेख'],['select','छनोट (ड्रपडाउन)'],['date3','मिति (वि.सं.)'],['name3','नाम (नेपाली ३ खाना)'],['name3en','नाम (English ३ खाना)'],['check','चेकबक्स'],['wt','तौल'],['file','कागजात / फाइल (PDF, JPG, PNG)']];
function fdName(){const e=$('fd_svc');return e?e.value:''}
function fdGet(n){const o=CT.sf&&CT.sf[n];if(Array.isArray(o))return JSON.parse(JSON.stringify(o));try{return parent.BP_SECS?parent.BP_SECS(n):[]}catch(e){return[]}}
function fdPut(S,keep){const n=fdName();if(!n)return;const o=Object.assign({},CT.sf||{});o[n]=S;if(!save('sf',o))return;try{parent.BP_SYNC&&parent.BP_SYNC()}catch(e){}if(!keep)renderFD()}
function fdReset(){const n=fdName();if(!n||!confirm('"'+n+'" को फारम मूल ढाँचामा फर्काउने हो?'))return;const o=Object.assign({},CT.sf||{});delete o[n];if(save('sf',o)){try{parent.BP_SYNC&&parent.BP_SYNC()}catch(e){}renderFD()}}
function fdTitle(i,v){const S=fdGet(fdName());if(S[i]){S[i][0]=v.trim();fdPut(S,1)}}
function fdAllPut(fn,msg){if(!confirm(msg))return;const o=Object.assign({},CT.sf||{});ARR('svc').forEach(x=>{if(!x.n)return;const S=fdGet(x.n);if(fn(S)!==false)o[x.n]=S});if(save('sf',o)){try{parent.BP_SYNC&&parent.BP_SYNC()}catch(e){}renderFD()}}
function fdSecAdd(){if(!fdName())return;if(fdName()==='__all'){fdAllPut(S=>{S.push(['नयाँ खण्ड',[]])},'"नयाँ खण्ड" सबै सेवामा थप्ने हो? पछि सेवा छानेर नाम/फिल्ड मिलाउन सकिन्छ।');return}const S=fdGet(fdName());S.push(['नयाँ खण्ड',[]]);fdPut(S)}
function fdSecDel(i){const S=fdGet(fdName());if(!S[i]||!confirm('"'+S[i][0]+'" खण्ड हटाउने हो?'))return;S.splice(i,1);fdPut(S)}
function fdFAdd(i){const S=fdGet(fdName());if(!S[i])return;S[i][1].push(['x'+Date.now().toString(36),'नयाँ फिल्ड']);fdPut(S)}
function fdFDel(i,j){const S=fdGet(fdName());if(!S[i])return;S[i][1].splice(j,1);fdPut(S)}
function fdMove(i,d){const S=fdGet(fdName()),j=i+d;if(!S[i]||!S[j])return;[S[i],S[j]]=[S[j],S[i]];fdPut(S)}
function fdFMove(i,j,d){const S=fdGet(fdName()),F=S[i]&&S[i][1],t=j+d;if(!F||!F[j]||!F[t])return;[F[j],F[t]]=[F[t],F[j]];fdPut(S)}
function fdHide(i,show){const S=fdGet(fdName());if(!S[i])return;S[i][2]=show?0:1;fdPut(S,1)}
function fdFHide(i,j,show){const S=fdGet(fdName()),f=S[i]&&S[i][1][j];if(!f)return;if(!f[2])f[2]='text';if(f[3]===undefined)f[3]=null;f[4]=show?0:1;fdPut(S,1)}
function fdCopyAll(i){const sc=fdGet(fdName())[i];if(!sc||!confirm('"'+sc[0]+'" खण्ड सबै सेवामा राख्ने हो? एउटै नामको खण्ड भए बदलिन्छ।'))return;
 const o=Object.assign({},CT.sf||{});ARR('svc').forEach(x=>{if(!x.n||x.n===fdName())return;const S=fdGet(x.n),k=S.findIndex(s=>s[0]===sc[0]),c=JSON.parse(JSON.stringify(sc));if(k>=0)S[k]=c;else{const used=new Set([].concat(...S.map(s=>s[1].map(f=>f[0]))));c[1]=c[1].filter(f=>!used.has(f[0]));if(!c[1].length)return;S.push(c)}o[x.n]=S});
 if(save('sf',o)){try{parent.BP_SYNC&&parent.BP_SYNC()}catch(e){}alert('सबै सेवामा राखियो ✔')}}
function fdWaris(){const n=fdName();if(!n)return;const WS=['वारेसको विवरण',[['war_n','वारेसको नाम'],['war_rel','निवेदकसँगको नाता'],['war_cz','वारेसको नागरिकता नं.'],['war_addr','वारेसको ठेगाना'],['war_ph','वारेसको मोबाइल नं.']]];
 if(n==='__all'){fdAllPut(S=>{if(S.some(s=>s[1].some(f=>f[0]==='war_n')))return false;S.push(JSON.parse(JSON.stringify(WS)))},'वारेस खण्ड सबै सेवामा थप्ने हो? (पहिल्यै भएकामा थपिँदैन)');return}
 const S=fdGet(n);if(S.some(s=>s[1].some(f=>f[0]==='war_n'))){alert('वारेस खण्ड पहिल्यै छ।');return}
 S.push(WS);fdPut(S)}
function fdJump(id){$(id).scrollIntoView({behavior:'smooth',block:'start'})}
function fdPreview(){const i=ARR('svc').findIndex(x=>x.n===fdName());window.open('/index.html#apply:'+Math.max(i,0),'_blank')}
function svcDocMove(i,j,d){const L=svcAll(),D=L[i]&&L[i].docs,t=j+d;if(!D||!D[j]||!D[t])return;[D[j],D[t]]=[D[t],D[j]];svcPut(L)}
function svcDocAll(i,j){const L=svcAll(),d=L[i]&&L[i].docs[j];if(!d||!d.t||!confirm('"'+d.t+'" कागजात सबै सेवामा राख्ने हो?'))return;L.forEach(x=>{const k=x.docs.findIndex(y=>y.t===d.t);if(k>=0)x.docs[k]={t:d.t,r:d.r};else x.docs.push({t:d.t,r:d.r})});svcPut(L,1);alert('सबै सेवामा राखियो ✔')}
const FTXL=[['title','फारमको मुख्य शीर्षक'],['tyLbl','सेवा छान्ने खानाको नाम'],['note','माथिको निर्देशन','note'],['appHead','निवेदक खण्डको शीर्षक'],['docHead','कागजात खण्डको शीर्षक','docs'],['docHelp','कागजातको निर्देशन'],['exBtn','अर्को कागजात थप्ने बटन','extra'],['memHead','अन्य व्यक्ति खण्डको शीर्षक','mem'],['memBtn','व्यक्ति थप्ने बटन'],['memNone','व्यक्ति नथपिँदा देखिने पाठ'],['memName','थप व्यक्ति: नामको खाना'],['memRel','थप व्यक्ति: नाताको खाना'],['memCz','थप व्यक्ति: नागरिकता खाना'],['memDel','थप व्यक्ति: हटाउने बटन'],['exName','थप कागजातको नाम खाना'],['nataHead','नाता प्रमाणित: खण्डको शीर्षक'],['nataHelp','नाता प्रमाणित: निर्देशन'],['nataBtn','नाता प्रमाणित: व्यक्ति थप्ने पाठ'],['bank','बैंकको नाम (सामाजिक सुरक्षा)'],['ac','बैंक खाता नं. (सामाजिक सुरक्षा)'],['decl','घोषणाको वाक्य'],['send','पठाउने बटन']];
function ftxPut(k,v,off){const o=Object.assign({},CT.ftx||{});if(off){o.off=Object.assign({},o.off||{});o.off[k]=v?0:1}else o[k]=v.trim();if(save('ftx',o)){try{parent.BP_SYNC&&parent.BP_SYNC()}catch(e){}}}
function renderFTX(){const el=$('ftxBox');if(!el||el.contains(document.activeElement))return;let D={};try{D=parent.BP_FTX()}catch(e){}const T=CT.ftx||{};
 el.innerHTML=FTXL.map(([k,l,o])=>`<div class="field" style="margin:10px 0"><label>${l}</label><input value="${E(T[k]||D[k]||'')}" onchange="ftxPut('${k}',this.value)">${o?`<label style="margin-top:4px"><input type="checkbox" style="width:auto"${T.off&&T.off[o]?'':' checked'} onchange="ftxPut('${o}',this.checked,1)"> फारममा देखाउने</label>`:''}</div>`).join('')}
function renderFDDocs(){const el=$('fdDocs');if(!el)return;if(el.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'&&document.activeElement.type!=='checkbox')return;
 const L=svcAll(),i=L.findIndex(x=>x.n===fdName());if(i<0){el.innerHTML='';return}
 el.innerHTML=`<div class="card"><h3 style="margin-bottom:8px">यो सेवामा चाहिने कागजात</h3>${L[i].docs.map((d,j)=>`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0"><input style="flex:1;min-width:200px" value="${E(d.t)}" placeholder="कागजातको नाम" onchange="svcDocSet(${i},${j},'t',this.value)"><label style="white-space:nowrap"><input type="checkbox" style="width:auto"${d.r?' checked':''} onchange="svcDocSet(${i},${j},'r',this.checked)"> अनिवार्य</label><button class="btn light" onclick="svcDocMove(${i},${j},-1)" title="माथि">↑</button><button class="btn light" onclick="svcDocMove(${i},${j},1)" title="तल">↓</button><button class="btn light" onclick="svcDocAll(${i},${j})">सबै सेवामा</button><button class="btn danger" onclick="svcDocDel(${i},${j})">हटाउनुहोस्</button></div>`).join('')}<p style="margin-top:10px"><button class="btn light" onclick="svcDocAdd(${i})">+ कागजात थप्नुहोस्</button></p></div>`}
/* ---------- भरिएको फारम विवरण हेर्ने / सम्पादन ---------- */
function formView(i){const a=APPS[i];if(!a)return;const ex=a.extra||{},F=ex.form||{};let V=ex.view;if(!V){try{V=parent.BP_LIVE(a.s)}catch(e){V=[]}}
 V=V.map(s=>[s[0],s[1].map(f=>[f[0],String(f[1]).replace(/\s*\*$/,'')])]);const known=new Set([].concat(...V.map(s=>s[1].map(f=>f[0]))));const rest=Object.keys(F).filter(k=>!known.has(k));if(rest.length)V.push(['अन्य',rest.map(k=>[k,k])]);
 const keys=[].concat(...V.map(s=>s[1].map(f=>f[0])));
 openModal('फारम विवरण — '+E(a.id),V.map(s=>`<h4 style="margin:14px 0 6px">${E(s[0])}</h4><div class="formgrid">${s[1].map(f=>`<div class="field"><label>${E(f[1])}</label><input data-fk="${E(f[0])}" value="${E(F[f[0]]||'')}"></div>`).join('')}</div>`).join('')+'<h4 style="margin:14px 0 6px">नयाँ विवरण थप्नुहोस्</h4><div class="formgrid"><div class="field"><label>विवरणको नाम</label><input id="fv_l"></div><div class="field"><label>विवरण</label><input id="fv_v"></div></div>',()=>{
  const nf=Object.assign({},F);$('mdl').querySelectorAll('[data-fk]').forEach((el,n)=>{nf[keys[n]]=el.value.trim()});
  const l=$('fv_l').value.trim();if(l){const k='m'+Date.now().toString(36);nf[k]=$('fv_v').value.trim();let m=V.find(s=>s[0]==='थप विवरण');if(!m){m=['थप विवरण',[]];V.push(m)}m[1].push([k,l])}
  a.extra=Object.assign({},ex,{form:nf,view:V});if(saveApps()){closeModal();renderRecs()}})}
function fdFSet(i,j,k,v){const S=fdGet(fdName());const f=S[i]&&S[i][1][j];if(!f)return;
 const base=(f[1]||'').replace(/\s*\*$/,''),req=/\*$/.test(f[1]||'');
 if(k==='l')f[1]=v.trim()+(req?' *':'');
 else if(k==='r')f[1]=base+(v?' *':'');
 else if(k==='t'){if(v==='text'){f[2]='text';f[3]=null}else{f[2]=v;if(v==='select'&&!Array.isArray(f[3]))f[3]=['---छान्नुहोस्---','विकल्प १','विकल्प २']}}
 else if(k==='o'){f[2]='select';f[3]=v.split(',').map(x=>x.trim()).filter(Boolean)}
 fdPut(S,k!=='t')}
function renderFD(){const sel=$('fd_svc'),box=$('fdBox');if(!sel||!box)return;
 const names=ARR('svc').map(x=>x.n).filter(Boolean);
 const vals=['','__all'].concat(names);
 if([...sel.options].map(o=>o.value).join('|')!==vals.join('|')){const cur=sel.value;sel.innerHTML='<option value="">— सेवा छान्नुहोस् —</option><option value="__all">सबै सेवा (साझा शीर्षक/पाठ र खण्ड)</option>'+names.map(n=>`<option value="${E(n)}">${E(n)}</option>`).join('');if(vals.includes(cur))sel.value=cur;else sel.value=''}
 {const m=sel.value,has=!!m,all=m==='__all',D=(id,on,d)=>{const e=$(id);if(e)e.style.display=on?(d||'block'):'none'};
  D('fdHint',!has);D('fdBtns',has);D('fdNav',has,'flex');D('ftxCard',has);D('fdBox',has&&!all);D('fdDocs',has&&!all);
  D('fdBtnSvc',has&&!all,'inline-block');D('fdBtnReset',has&&!all,'inline-block');D('fdBtnPrev',has&&!all,'inline-block');
  if(!has||all){box.innerHTML='';const dd=$('fdDocs');if(dd)dd.innerHTML='';if(has)renderFTX();return}}
 renderFDDocs();renderFTX();
 const ae=document.activeElement;if(box.contains(ae)&&/INPUT|TEXTAREA/.test(ae.tagName)&&ae.type!=='checkbox')return;
 const S=fdGet(sel.value);
 const mv=(fn,t)=>`<button class="btn light" onclick="${fn}" title="${t}">${t==='माथि'?'↑':'↓'}</button>`;
 const chk=(c,fn,l)=>`<label style="white-space:nowrap"><input type="checkbox" style="width:auto"${c?' checked':''} onchange="${fn}"> ${l}</label>`;
 box.innerHTML=S.map((sc,i)=>`<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input style="flex:1;min-width:220px;font-weight:700" value="${E(sc[0])}" onchange="fdTitle(${i},this.value)">${chk(!sc[2],`fdHide(${i},this.checked)`,'देखाउने')}${mv(`fdMove(${i},-1)`,'माथि')}${mv(`fdMove(${i},1)`,'तल')}<button class="btn light" onclick="fdCopyAll(${i})">सबै सेवामा राख्नुहोस्</button><button class="btn danger" onclick="fdSecDel(${i})">खण्ड हटाउनुहोस्</button></div>
 ${sc[1].map((f,j)=>{const req=/\*$/.test(f[1]||''),ty=f[2]||'text';return `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0;padding:6px 0;border-bottom:1px solid #eee"><input style="flex:2;min-width:200px" value="${E((f[1]||'').replace(/\s*\*$/,''))}" onchange="fdFSet(${i},${j},'l',this.value)"><select style="flex:1;min-width:140px" onchange="fdFSet(${i},${j},'t',this.value)">${FDT.map(t=>`<option value="${t[0]}"${t[0]===ty?' selected':''}>${t[1]}</option>`).join('')}</select>${chk(req,`fdFSet(${i},${j},'r',this.checked)`,'अनिवार्य')}${chk(!f[4],`fdFHide(${i},${j},this.checked)`,'देखाउने')}${mv(`fdFMove(${i},${j},-1)`,'माथि')}${mv(`fdFMove(${i},${j},1)`,'तल')}<button class="btn danger" onclick="fdFDel(${i},${j})">हटाउनुहोस्</button>${ty==='select'?`<input style="flex:1 1 100%" value="${E((f[3]||[]).join(', '))}" placeholder="विकल्पहरू अल्पविरामले छुट्याउनुहोस्" onchange="fdFSet(${i},${j},'o',this.value)">`:''}</div>`}).join('')}
 <p><button class="btn light" onclick="fdFAdd(${i})">+ फिल्ड थप्नुहोस्</button></p></div>`).join('')||'<div class="card"><p class="muted">यो सेवामा कुनै खण्ड छैन।</p></div>'}
function renderAll(){renderNvForm();renderFD();renderFF();renderSvcB();syncCit();renderMedia();renderSite();dash();renderRecs();renderEvents();renderChal();renderCit();renderNotices();renderPlans();renderBudget();renderEmp();renderDocs();renderUsers();renderPortals();renderProfile();renderProfileCard();setAvatar();applyRO()}
/* ===== application letter ===== */
function nvHTML(){
 const v=id=>($(id)&&$(id).value||'').trim(),B=(x,w)=>x?'<b>'+E(x)+'</b>':'<span style="color:#999">'+w+'</span>';
 const sv=$('rs')&&$('rs').selectedIndex>=0?$('rs').options[$('rs').selectedIndex].text:'';
 return '<div style="text-align:right">मिति: '+E(dt(Date.now()))+'</div>'+
 '<div style="margin-top:8px">श्रीमान् वडा अध्यक्षज्यू,<br>विष्णुपुर गाउँपालिका, वडा नं. ७ को कार्यालय।</div>'+
 '<div style="text-align:center;margin:14px 0"><b><u>विषय: '+(sv?E(sv):'........')+' सम्बन्धमा।</u></b></div>'+
 '<div>महोदय,</div>'+
 '<div style="text-indent:2em;text-align:justify">उपरोक्त सम्बन्धमा म '+B(v('rn'),'निवेदकको नाम')+', ठेगाना '+B(v('ra'),'ठेगाना')+' को बासिन्दा भएकोले मलाई '+B(sv,'सेवा')+' आवश्यक परेकाले आवश्यक कागजात संलग्न गरी यो निवेदन पेश गरेको छु। कृपया नियमानुसार सिफारिस गरिदिनुहुन अनुरोध गर्दछु।</div>'+
 (v('rd')?'<div style="text-indent:2em;margin-top:6px">थप विवरण: '+E(v('rd'))+'</div>':'')+NVF.filter(f=>f.k[0]==='x'&&!f.h&&nvVal(f)).map(f=>'<div style="text-indent:2em">'+E(f.l)+': '+E(nvVal(f))+'</div>').join('')+
 '<div style="margin-top:26px;text-align:right">निवेदक<br>नाम: '+B(v('rn'),'........')+'<br>मोबाइल: '+B(v('rp'),'........')+'<br>इमेल: '+B(v('re'),'........')+'<br>हस्ताक्षर: ..................</div>';
}
function nvUpd(){const l=$('nvLetter');if(l)l.innerHTML=nvHTML()}
/* ===== निवेदन फारम: admin ले फिल्ड थप/घट/सम्पादन ===== */
const nvId=f=>f.k[0]==='x'?'nvx_'+f.k:f.k;
function nvVal(f){const e=$(nvId(f));return e?(e.value||'').trim():''}
function nvSvcFill(){const s=$('rs');if(!s||typeof SERVICES==='undefined')return;const v=s.value;s.innerHTML=SERVICES.map(x=>`<option>${E(x)}</option>`).join('');if(v)s.value=v}
function nvfEl(f){
 const id=nvId(f),lab=E(f.l)+(f.r?' *':'');let inp;
 if(f.t==='service')inp=`<select id="${id}" class="sel"></select>`;
 else if(f.t==='select')inp=`<select id="${id}" class="sel"><option value=""></option>${(f.o||[]).map(o=>`<option>${E(o)}</option>`).join('')}</select>`;
 else if(f.t==='textarea')inp=`<textarea id="${id}" rows="3"></textarea>`;
 else inp=`<input id="${id}" type="${({tel:'tel',email:'email',number:'number'})[f.t]||'text'}"${f.t==='tel'?' inputmode="tel"':''}${f.t==='date'?' placeholder="जस्तै: २०८३ मंसिर २०"':''}>`;
 return `<div class="field${f.t==='textarea'?' full':''}"><label>${lab}</label>${inp}</div>`;
}
function renderNvForm(){
 const box=$('nvForm');if(!box)return;
 const keep={};box.querySelectorAll('input,select,textarea').forEach(e=>keep[e.id]=e.value);
 box.innerHTML=NVF.filter(f=>!f.h||f.core).map(nvfEl).join('');
 nvSvcFill();
 box.querySelectorAll('input,select,textarea').forEach(e=>{if(keep[e.id]!==undefined&&keep[e.id]!=='')e.value=keep[e.id]});
 const td=$('nvToday');if(td)td.textContent=dt(Date.now());
 const bt=$('nvEditBtn');if(bt)bt.style.display=isAdmin()?'':'none';
 nvUpd();
}
let NVFD=null;
const NVT=[['text','लेख (छोटो)'],['textarea','लेख (लामो)'],['tel','फोन / मोबाइल'],['email','इमेल'],['number','सङ्ख्या'],['date','मिति'],['select','ड्रपडाउन (विकल्प)']];
function nvfToggle(){const p=$('nvfEd');if(!p||!isAdmin())return;if(p.style.display==='block'){p.style.display='none';return}NVFD=JSON.parse(JSON.stringify(NVF));p.style.display='block';nvfRender()}
function nvfRender(){
 const p=$('nvfEd');if(!p||!NVFD)return;
 p.innerHTML='<div class="nvfbox"><div class="muted" style="margin-bottom:6px">फिल्डको नाम बदल्न, प्रकार छान्न, अनिवार्य/लुकाउन, क्रम मिलाउन वा हटाउन सकिन्छ। नाम र सेवा हटाउन मिल्दैन।</div>'+
 NVFD.map((f,i)=>`<div class="nvfr"><input class="sel" style="flex:2;min-width:170px" value="${E(f.l)}" onchange="nvfSet(${i},'l',this.value)">`+
 (f.t==='service'?`<span class="muted" style="flex:1;min-width:130px">सेवा सूची (स्वतः)</span>`:`<select class="sel" style="flex:1;min-width:130px" onchange="nvfSet(${i},'t',this.value);nvfRender()">${NVT.map(t=>`<option value="${t[0]}"${t[0]===f.t?' selected':''}>${t[1]}</option>`).join('')}</select>`)+
 `<label style="white-space:nowrap"><input type="checkbox" style="width:auto"${f.r?' checked':''}${f.core&&f.k==='rn'?' disabled':''} onchange="nvfSet(${i},'r',this.checked)"> अनिवार्य</label>`+
 (f.core?'':`<label style="white-space:nowrap"><input type="checkbox" style="width:auto"${f.h?'':' checked'} onchange="nvfSet(${i},'h',!this.checked)"> देखाउने</label>`)+
 `<button class="btn light" onclick="nvfMove(${i},-1)">↑</button><button class="btn light" onclick="nvfMove(${i},1)">↓</button>`+
 (f.core?'':`<button class="btn danger" onclick="nvfDel(${i})">हटाउनुहोस्</button>`)+
 (f.t==='select'?`<input class="sel" style="flex:1 1 100%" value="${E((f.o||[]).join(', '))}" placeholder="विकल्पहरू अल्पविरामले छुट्याएर लेख्नुहोस्" onchange="nvfSet(${i},'o',this.value)">`:'')+`</div>`).join('')+
 `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn light" onclick="nvfAdd()">+ फिल्ड थप्नुहोस्</button><button class="btn" onclick="nvfSave()">सेभ गर्नुहोस्</button><button class="btn light" onclick="nvfReset()">पूर्वस्थितिमा फर्काउनुहोस्</button><button class="btn light" onclick="nvfToggle()">बन्द गर्नुहोस्</button></div></div>`;
}
function nvfSet(i,k,v){const f=NVFD[i];if(!f)return;if(k==='o')f.o=String(v).split(',').map(x=>x.trim()).filter(Boolean);else if(k==='r'||k==='h')f[k]=v?1:0;else f[k]=v}
function nvfMove(i,d){const j=i+d;if(j<0||j>=NVFD.length)return;const t=NVFD[i];NVFD[i]=NVFD[j];NVFD[j]=t;nvfRender()}
function nvfDel(i){if(!confirm('यो फिल्ड हटाउने हो?'))return;NVFD.splice(i,1);nvfRender()}
function nvfAdd(){NVFD.push({k:'x'+Date.now().toString(36),l:'नयाँ फिल्ड',t:'text'});nvfRender()}
function nvfReset(){if(!confirm('सबै फिल्ड सुरुको अवस्थामा फर्काउने हो?'))return;NVFD=JSON.parse(JSON.stringify(NVF0));nvfRender()}
function nvfSave(){
 if(!isAdmin())return;
 if(NVFD.some(f=>!String(f.l||'').trim())){alert('फिल्डको नाम खाली राख्न मिल्दैन');return}
 NVF=NVFD;W('bp_nvfields',NVF);$('nvfEd').style.display='none';renderNvForm();
}
function nvPrint(){const w=window.open('');if(!w)return;w.document.write('<html><head><meta charset="utf-8"><title>निवेदन</title><style>body{font-family:Mukta,"Noto Sans Devanagari",Arial,sans-serif;padding:40px;line-height:2;font-size:16px}</style></head><body>'+nvHTML()+'</body></html>');w.document.close();w.print()}
['input','change'].forEach(t=>document.addEventListener(t,e=>{if(/^(r[npeasd]|nvx_.*)$/.test(e.target.id))nvUpd()}));
{const _s=show;show=function(p){_s(p);if(p==='recommendations')nvUpd()}}
/* ===== icons ===== */
const SV=d=>'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const IC={
portals:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
dashboard:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
citizens:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
recommendations:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
svcs:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
fdesign:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
events:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18m-11 6 2 2 4-4"/>',
nvlist:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
chalani:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
rep:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
notices:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
media:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
site:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
plans:'<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="m9 11 3 3L22 4"/>',
budget:'<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
employees:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
documents:'<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z"/>',
reports:'<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
profile:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
users:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
settings:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'};
IC.help='<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>';
IC.logout='<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>';
const T3C={dashboard:['#60a5fa','#2563eb','#1e40af'],citizens:['#a78bfa','#7c3aed','#5b21b6'],recommendations:['#f472b6','#db2777','#9d174d'],nvlist:['#38bdf8','#0284c7','#075985'],chalani:['#2dd4bf','#0d9488','#115e59'],events:['#4ade80','#16a34a','#166534'],svcs:['#fb923c','#ea580c','#9a3412'],fdesign:['#c084fc','#9333ea','#6b21a8'],rep:['#818cf8','#4f46e5','#3730a3'],notices:['#fbbf24','#f59e0b','#b45309'],media:['#f87171','#dc2626','#991b1b'],site:['#22d3ee','#0891b2','#155e75'],plans:['#a3e635','#65a30d','#3f6212'],budget:['#fcd34d','#d97706','#92400e'],employees:['#94a3b8','#475569','#1e293b'],documents:['#fdba74','#f97316','#c2410c'],reports:['#5eead4','#0f766e','#134e4a'],profile:['#7dd3fc','#0ea5e9','#0369a1'],users:['#fda4af','#e11d48','#9f1239'],settings:['#cbd5e1','#64748b','#334155'],portals:['#6ee7b7','#059669','#065f46'],help:['#93c5fd','#3b82f6','#1d4ed8'],logout:['#fca5a5','#ef4444','#b91c1c']};
function T3(k,sz){const c=T3C[k]||['#a5b4fc','#6366f1','#3730a3'];return '<span class="i3" style="--s:'+(sz||28)+'px;--a:'+c[0]+';--b:'+c[1]+';--d:'+c[2]+'">'+SV(IC[k]||IC.dashboard)+'</span>'}
function setThemeIcon(){const t=$('themeBtn');if(t)t.innerHTML=SV(IC[document.body.classList.contains('dark')?'sun':'moon'])}
function applyIcons(){
 document.querySelectorAll('.nav a[data-page]').forEach(a=>{const i=a.querySelector('i');if(i&&IC[a.dataset.page])i.innerHTML=T3(a.dataset.page,a.closest('.ngsub')?26:30)});
 [['s1','citizens'],['s2','recommendations'],['s3','plans'],['s4','notices']].forEach(([id,k])=>{const e=$(id);const i=e&&e.closest('.stat')&&e.closest('.stat').querySelector('.stat-icon i');if(i)i.innerHTML=SV(IC[k])});
 const g=$('gsIcon');if(g)g.innerHTML=SV(IC.search);
 const b=$('bellIc');if(b)b.innerHTML=SV(IC.notices);
 setThemeIcon();
}
var _navSub='citList';
function buildNavGroups(){
 const sb=document.getElementById('sidebar'),nav=document.querySelector('.nav');
 if(!sb||!nav||nav.dataset.grp)return;nav.dataset.grp='1';
 const old=nav.previousElementSibling;if(old&&old.classList.contains('menu-label'))old.remove();
 const by={};nav.querySelectorAll('a[data-page]').forEach(x=>{by[x.dataset.page]=x});
 nav.querySelectorAll('.menu-label').forEach(l=>l.remove());
 const sv=d=>{try{return SV(d)}catch(e){return ''}};
 const ico=k=>T3(k,30);
 /* profile block (mirrors the top bar) */
 const pr=document.createElement('div');pr.className='sbprof';
 const av=document.createElement('div');av.className='sbav';av.id='sbAv';av.title='मेरो प्रोफाइल';av.onclick=()=>show('profile');
 const tx=document.createElement('div');tx.className='sbtx';
 const rl=document.createElement('div');rl.className='sbrole';rl.id='sbRole';
 const nm=document.createElement('div');nm.className='sbname';nm.id='sbName';
 tx.appendChild(rl);tx.appendChild(nm);pr.appendChild(av);pr.appendChild(tx);
 const lo=document.createElement('button');lo.type='button';lo.className='btn light sblogout';lo.textContent='लग आउट';lo.onclick=()=>logout();
 sb.insertBefore(pr,nav);
 const mirror=()=>{const m=document.getElementById('me'),r=document.getElementById('role'),a=document.getElementById('av');
  if(m)nm.textContent=m.textContent;if(r)rl.textContent=r.textContent;if(a)av.innerHTML=a.innerHTML};
 ['me','role','av'].forEach(id=>{const e=document.getElementById(id);if(e)new MutationObserver(mirror).observe(e,{childList:true,characterData:true,subtree:true})});
 mirror();
 /* citizens: two sub-items scroll to the list / add card */
 const cq=document.getElementById('cq'),cn=document.getElementById('c_n');
 if(cq&&cq.closest('.card'))cq.closest('.card').id='citList';
 if(cn&&cn.closest('.card'))cn.closest('.card').id='citAdd';
 const setLab=(a,t)=>{[...a.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());a.appendChild(document.createTextNode(' '+t))};
 let c2=null;
 if(by.citizens){
  c2=by.citizens.cloneNode(true);c2.removeAttribute('class');
  c2.addEventListener('click',()=>show('citizens'));
  by.citizens.dataset.goto='citList';c2.dataset.goto='citAdd';
  setLab(by.citizens,'नागरिक सूची');setLab(c2,'नयाँ नागरिक थप्नुहोस्');
  [by.citizens,c2].forEach(x=>x.addEventListener('click',()=>{
   _navSub=x.dataset.goto;syncNavGroups(true);
   setTimeout(()=>{const t=document.getElementById(x.dataset.goto);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})},60);
  }));
 }
 if(by.recommendations)setLab(by.recommendations,'नयाँ निवेदन');
 const label=t=>{const d=document.createElement('div');d.className='nlabel';d.textContent=t;return d};
 const group=(title,ik,els)=>{
  const g=document.createElement('div');g.className='ngrp';
  const h=document.createElement('button');h.type='button';h.className='nghead';
  const ic=document.createElement('span');ic.className='ngic';ic.innerHTML=ico(ik);
  const t=document.createElement('span');t.className='ngt';t.textContent=title;
  const ch=document.createElement('span');ch.className='ngchev';
  h.appendChild(ic);h.appendChild(t);h.appendChild(ch);
  h.onclick=()=>g.classList.toggle('open');
  const sub=document.createElement('div');sub.className='ngsub';
  els.forEach(e=>{if(e)sub.appendChild(e)});
  g.appendChild(h);g.appendChild(sub);return g;
 };
 nav.appendChild(label('मुख्य मेनु'));
 if(by.dashboard)nav.appendChild(by.dashboard);
 nav.appendChild(group('नागरिक व्यवस्थापन','citizens',[by.citizens,c2]));
 nav.appendChild(group('निवेदन तथा सिफारिस','recommendations',[by.recommendations,by.nvlist,by.chalani,by.events]));
 nav.appendChild(group('वेबसाइट व्यवस्थापन','site',[by.svcs,by.fdesign,by.rep,by.notices,by.media,by.site]));
 nav.appendChild(group('कार्यालय व्यवस्थापन','budget',[by.plans,by.budget,by.employees,by.documents,by.reports]));
 const og=group('अनलाइन सेवा','portals',[by.portals]);og.id='ngOnline';nav.appendChild(og);
 if(by.portals){setLab(by.portals,'सबै पोर्टल (व्यवस्थापन)');by.portals.dataset.portal='all';
  by.portals.addEventListener('click',()=>{_ptSel='all';renderPortals();syncNavGroups(true)})}
 nav.appendChild(label('सेटिङ'));
 nav.appendChild(group('प्रणाली','settings',[by.profile,by.users,by.settings]));
 /* footer: help + logout */
 const ft=document.createElement('div');ft.className='sbfoot';
 const row=(cls,svg,txt,fn)=>{const b=document.createElement('button');b.type='button';b.className='sbrow '+cls;
  const i=document.createElement('span');i.className='ngic';i.innerHTML=svg;b.appendChild(i);
  b.appendChild(document.createTextNode(txt));b.onclick=fn;return b};
 ft.appendChild(row('',T3('help',30),'सहायता',()=>{
  const m=document.getElementById('mdl');m.textContent='';
  const box=document.createElement('div');box.className='mbox';
  const hd=document.createElement('div');hd.className='card-head';
  const h3=document.createElement('h3');h3.textContent='सहायता';
  const cb=document.createElement('button');cb.className='btn light';cb.textContent='बन्द गर्नुहोस्';cb.onclick=()=>closeModal();
  hd.appendChild(h3);hd.appendChild(cb);box.appendChild(hd);
  ['बायाँको मेनुमा समूहमा क्लिक गरेर भित्रका पेजहरू खोल्नुहोस्।','माथिको खोज बक्सबाट पेज वा रेकर्ड खोज्न सकिन्छ।','पासवर्ड बिर्सेमा वा पहुँच चाहिएमा प्रशासकसँग सम्पर्क गर्नुहोस्।'].forEach(x=>{const p=document.createElement('p');p.textContent=x;box.appendChild(p)});
  m.appendChild(box);m.style.display='flex';
 }));
 ft.appendChild(row('out',T3('logout',30),'लग आउट',()=>logout()));
  sb.appendChild(ft);
 buildPortalNav();
 syncNavGroups(true);
}
function syncNavGroups(openActive){
 document.querySelectorAll('.nav a[data-portal]').forEach(a=>{if(a.classList.contains('active'))a.classList.toggle('active',a.dataset.portal===String(_ptSel))});
 document.querySelectorAll('.nav a[data-goto]').forEach(a=>{if(a.classList.contains('active'))a.classList.toggle('active',a.dataset.goto===_navSub)});
 document.querySelectorAll('.ngrp').forEach(g=>{
  const as=[...g.querySelectorAll('a')];
  g.style.display=as.length&&as.every(a=>a.style.display==='none')?'none':'';
  const act=as.some(a=>a.classList.contains('active'));
  g.classList.toggle('has-active',act);
  if(openActive&&act)g.classList.add('open');
 });
}
applyIcons();
buildNavGroups();
document.body.classList.toggle('dark',localStorage.getItem('bp_theme')==='dark');
setThemeIcon();
$('langBtn').textContent=LANG==='ne'?'English':'नेपाली';
if($('topLogo'))$('topLogo').style.display='none';
applyLang();
/* ---------- हरेक ट्याबको तालिकामा खोज ---------- */
(function(){
 const norm=v=>String(v||'').toLowerCase().replace(/\s+/g,' ').trim();
 function apply(t,q){
  const v=norm(q);
  t.querySelectorAll('tbody tr').forEach(tr=>{
   if(tr.querySelector('td.empty')){tr.style.display='';return}
   const tx=norm(tr.textContent);
   const ok=!v||tx.includes(v)||(typeof T==='function'&&norm(T(tr.textContent)).includes(v));
   tr.style.display=ok?'':'none';
  });
 }
 document.querySelectorAll('.page .tablewrap').forEach(w=>{
  const t=w.querySelector('table');if(!t||w.dataset.sr)return;
  const card=w.closest('.card')||w.parentElement;
  if(card&&card.querySelector('input#rq,input#cq,input#uq,input.tsearch'))return;
  w.dataset.sr='1';
  const inp=document.createElement('input');
  inp.type='search';inp.className='sel tsearch';inp.placeholder='🔎 यो तालिकामा खोज्नुहोस्…';
  inp.style.cssText='margin:0 0 10px;width:100%;max-width:320px';
  w.parentNode.insertBefore(inp,w);
  inp.addEventListener('input',()=>apply(t,inp.value));
  const tb=t.querySelector('tbody');
  if(tb)new MutationObserver(()=>{if(inp.value)apply(t,inp.value)}).observe(tb,{childList:true});
 });
 /* तालिका नभएका सूची (सूचना, समाचार, स्लाइड, बजेट, कागजात आदि) */
 ['noticeList','newsList','slideList','hlList','svcList','vidList','budList','docList'].forEach(id=>{
  const box=document.getElementById(id);if(!box||box.dataset.sr)return;
  box.dataset.sr='1';
  const inp=document.createElement('input');
  inp.type='search';inp.className='sel tsearch';inp.placeholder='🔎 खोज्नुहोस्…';
  inp.style.cssText='margin:0 0 10px;width:100%;max-width:320px';
  box.parentNode.insertBefore(inp,box);
  const run=()=>{const v=norm(inp.value);[...box.children].forEach(c=>{if(c.classList.contains('empty')){c.style.display='';return}const tx=norm(c.textContent);c.style.display=(!v||tx.includes(v)||(typeof T==='function'&&norm(T(c.textContent)).includes(v)))?'':'none'})};
  inp.addEventListener('input',run);
  new MutationObserver(()=>{if(inp.value)run()}).observe(box,{childList:true});
 });
})();
(function(){
 var BSY=[{y:2083,s:Date.UTC(2026,3,14),m:[31,31,32,31,31,31,30,29,30,29,30,30]},{y:2084,s:Date.UTC(2027,3,14),m:[31,31,32,31,31,30,30,30,29,30,30,30]}];
 var BSM=['बैशाख','जेठ','असार','साउन','भदौ','असोज','कार्तिक','मंसिर','पौष','माघ','फागुन','चैत'];
 var BSD=['आइतबार','सोमबार','मंगलबार','बुधबार','बिहिबार','शुक्रबार','शनिबार'];
 var DG='०१२३४५६७८९';
 function nd(n){return String(n).replace(/\d/g,function(c){return DG.charAt(+c)})}
 function p2(n){return (n<10?'0':'')+n}
 var tz='Asia/Kathmandu';
 var fT=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 var fD=new Intl.DateTimeFormat('en-GB',{timeZone:tz,weekday:'long',day:'numeric',month:'long',year:'numeric'});
 function parts(d){var o={};fT.formatToParts(d).forEach(function(x){o[x.type]=x.value});return {y:+o.year,mo:+o.month,d:+o.day,h:(+o.hour)%24,mi:+o.minute,s:+o.second}}
 function bs(y,mo,d){
  var t=Date.UTC(y,mo-1,d);
  for(var i=0;i<BSY.length;i++){
   var Y=BSY[i],tot=Y.m.reduce(function(a,b){return a+b},0),off=Math.round((t-Y.s)/864e5);
   if(off<0||off>=tot)continue;
   var k=0;while(off>=Y.m[k]){off-=Y.m[k];k++}
   return nd(off+1)+' '+BSM[k]+' '+nd(Y.y)+', '+BSD[new Date(t).getUTCDay()];
  }
  return '';
 }
 function npPeriod(h){return h>=4&&h<12?'बिहान':h>=12&&h<16?'दिउँसो':h>=16&&h<19?'साँझ':'राति'}
 function set(id,v){var e=document.getElementById(id);if(e&&e.getAttribute('data-t')!==v)e.setAttribute('data-t',v)}
 function tick(){
  try{
   var now=new Date(),p=parts(now),h12=p.h%12||12;
   var core=p2(h12)+':'+p2(p.mi)+':'+p2(p.s);
   var en=core+' '+(p.h<12?'AM':'PM');
   var np=nd(core)+' '+npPeriod(p.h);
   set('tbNp',np);set('tbEn',en);
   set('ckNpT',np);set('ckEnT',en);
   set('ckEnD',fD.format(now));
   set('ckNpD',bs(p.y,p.mo,p.d)||'—');
  }catch(e){}
 }
 tick();setInterval(tick,1000);
 /* 3D tilt (attributes only, so the language observer is not triggered) */
 if(window.matchMedia&&(matchMedia('(prefers-reduced-motion: reduce)').matches||matchMedia('(hover: none)').matches))return;
 var cur=null;
 function rst(el){el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')}
 document.addEventListener('mousemove',function(e){
  var el=e.target&&e.target.closest?e.target.closest('.tilt'):null;
  if(cur&&cur!==el)rst(cur);
  cur=el;if(!el)return;
  var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.setProperty('--ry',((x-.5)*12).toFixed(2)+'deg');
  el.style.setProperty('--rx',((.5-y)*12).toFixed(2)+'deg');
  el.style.setProperty('--mx',(x*100).toFixed(1)+'%');
  el.style.setProperty('--my',(y*100).toFixed(1)+'%');
 },{passive:true});
 document.documentElement.addEventListener('mouseleave',function(){if(cur){rst(cur);cur=null}});
})();

/* ---------- सुरु: लगइन भइसकेको सत्र चाहिन्छ ---------- */
BPStore.on(function(kind,detail){
 if(kind==='error'){alert(detail);return}
 if(kind==='login'){alert(detail||'सेसन समाप्त भयो। फेरि लगइन गर्नुहोस्।');location.replace('/admin/login.html');return}
 if(detail==='bp_users'&&(kind==='merged'||kind==='remote')){
  US=J('bp_users',[]);const m=ME&&US.find(x=>x.id===ME.id);
  if(m)ME=m;
  if(!m||ME.st==='inactive'){logout();return}
  try{renderUsers()}catch(e){}
 }
 if(kind==='reverted'){setTimeout(()=>location.reload(),300)}
});
(function(){
 const u=BPStore.state.user;
 if(!u){location.replace('/admin/login.html');return}
 US=J('bp_users',[]);
 const me=US.find(x=>x.id===u.id)||u;
 startSession(me);
 BPStore.startSync(4000);
})();
