/* ตรรกะฝั่งหน้าเว็บ: ล็อกอิน, เมนูด้านข้าง, สลับธีม, HOME, ยืม/คืน — คุยกับเซิร์ฟเวอร์ผ่าน /api/* */
const $=id=>document.getElementById(id);
const NOSRV='ติดต่อเซิร์ฟเวอร์ไม่ได้ — ให้รัน node server.js แล้วเปิดเว็บที่ http://localhost:3000';
let db={items:[],loans:[]},me=null,cur='home',editingItemId=null;
const api=(m,u,b)=>fetch(u,{method:m,headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined}).catch(()=>{throw new Error(NOSRV)}).then(async r=>{const j=await r.json().catch(()=>null);if(!j)throw new Error(NOSRV);if(!r.ok)throw new Error(j.error||'เกิดข้อผิดพลาด');return j});
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const fmt=d=>d?new Date(d).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'}):'-';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isAdm=()=>me&&me.role==='admin';
const item=id=>db.items.find(i=>i.id===id)||{name:'(ลบแล้ว)',code:'',cat:''};
const over=l=>!l.returned&&l.due<today();
const loanPending=l=>l.loanStatus==='pending';
const loanRejected=l=>l.loanStatus==='rejected';
const loanApproved=l=>!loanPending(l)&&!loanRejected(l);
const loanActive=l=>!l.returned&&!loanRejected(l);
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function toast(t){const m=$('msg');m.textContent=t;m.classList.add('s');setTimeout(()=>m.classList.remove('s'),2200)}
const table=(h,r)=>r.length?`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.join('')}</tbody></table>`:'<div class="empty">ไม่มีข้อมูล</div>';
const stat=l=>loanPending(l)?'<span class="tag t-w">รออนุมัติยืม</span>':loanRejected(l)?'<span class="tag t-b">ไม่อนุมัติยืม</span>':l.returned?'<span class="tag t-ok">คืนแล้ว</span>':l.returnReq?'<span class="tag t-w">รออนุมัติคืน</span>':over(l)?'<span class="tag t-b">เกินกำหนด</span>':'<span class="tag t-w">กำลังยืม</span>';
async function load(){db=await api('GET','/api/state');me=db.me}
async function run(fn,ok){try{await fn();if(ok)toast(ok);await load();render()}catch(e){toast(e.message)}}

/* ไอคอน (SVG เส้น) และอีโมจิตามหมวดอุปกรณ์ */
const P={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
 laptop:'<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 20h20"/>',
 out:'<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
 back:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
 box:'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v5M12 18h.01"/>',
 inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>'
};
const ic=(n,s=20)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const paintIcons=()=>document.querySelectorAll('[data-ic]').forEach(e=>{if(!e.innerHTML.trim())e.innerHTML=ic(e.dataset.ic,18)});
const EMO={'โน้ตบุ๊ก':'💻','คอมพิวเตอร์ตั้งโต๊ะ':'🖥️','จอภาพ':'📺','เมาส์/คีย์บอร์ด':'🖱️','โปรเจกเตอร์':'📽️'};
const emo=c=>EMO[c]||'📦';

/* ธีม: สว่าง (ขาว+เขียว) / มืด (ดำ+แดง) — วงกลมขยายออกจากปุ่มที่กด */
const themeNow=()=>document.documentElement.dataset.theme==='dark'?'dark':'light';
function applyTheme(t){
 document.documentElement.dataset.theme=t;
 try{localStorage.setItem('theme',t)}catch(e){}
 document.querySelectorAll('.theme').forEach(b=>b.setAttribute('aria-checked',String(t==='dark')));
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#000000':'#F5F8F6';
}
function setTheme(t,x,y){
 if(!document.startViewTransition||reduce())return applyTheme(t);
 const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 document.startViewTransition(()=>applyTheme(t)).ready
  .then(()=>document.documentElement.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:650,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'}))
  .catch(()=>{});
}
applyTheme(themeNow());

/* เมนูด้านซ้าย */
const NAV=[
 {g:'เมนูหลัก',t:[['home','HOME','home'],['items','อุปกรณ์','laptop']]},
 {g:'ยืม–คืน',t:[['borrow','ยืม','out'],['return','คืน','back'],['hist','ประวัติ','clock']]}
];
const PAGES={
 home:['ภาพรวมระบบ','สรุปสถานะอุปกรณ์และการยืม–คืน'],
 items:['อุปกรณ์','ค้นหาและดูสถานะอุปกรณ์ทั้งหมด'],
 borrow:['ยืมอุปกรณ์','เลือกอุปกรณ์ที่ว่างและระบุกำหนดคืน'],
 return:['คืนอุปกรณ์','ขอคืนและติดตามรายการที่ยังไม่คืน'],
 hist:['ประวัติการยืม–คืน','รายการยืมที่ผ่านมาทั้งหมด']
};
function buildNav(){
 $('nav').innerHTML=NAV.map(s=>`<div class="sec">${s.g}</div>`+s.t.map(x=>`<button type="button" data-t="${x[0]}">${ic(x[2])}<span>${x[0]==='return'&&isAdm()?'อนุมัติยืม–คืน':x[1]}</span><em class="bdg hide" data-b="${x[0]}"></em></button>`).join('')).join('');
 document.querySelectorAll('.adm').forEach(e=>e.classList.toggle('hide',!isAdm()));
 $('me').textContent=me.n;
 $('role').textContent=isAdm()?'ผู้ดูแลระบบ':'ผู้ใช้งาน';
 $('av').textContent=(me.n||'?').trim().charAt(0).toUpperCase();
}
const setBadge=(k,n)=>{const b=document.querySelector(`[data-b="${k}"]`);if(!b)return;b.textContent=n;b.classList.toggle('hide',!n)};
const side=$('side'),scrim=$('scrim');
const openSide=o=>{side.classList.toggle('open',o);scrim.classList.toggle('on',o)};
$('menu').onclick=()=>openSide(!side.classList.contains('open'));
scrim.onclick=()=>openSide(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')openSide(false)});
$('nav').onclick=e=>{const b=e.target.closest('[data-t]');if(b){cur=b.dataset.t;render();openSide(false);scrollTo(0,0)}};

/* ล็อกอิน / สมัคร / ออกจากระบบ */
function resetTransientState(){
 ['q','hq','iName','iCode','bName','bContact','bDue','bNote','lu','lp','rn','ru','rp'].forEach(id=>$(id).value='');
 $('le').textContent=$('re').textContent='';
 $('fs').value='';$('iCat').selectedIndex=0;editingItemId=null;resetItemEditor();
}
async function enter(){await load();resetTransientState();$('auth').classList.add('hide');$('app').classList.remove('hide');cur='home';buildNav();render()}
async function auth(url,b,errEl){try{await api('POST',url,b);await enter()}catch(e){$(errEl).textContent=e.message}}
$('bLogin').onclick=()=>auth('/api/login',{u:$('lu').value.trim(),p:$('lp').value},'le');
$('lp').onkeydown=e=>{if(e.key==='Enter')$('bLogin').click()};
$('bReg').onclick=()=>auth('/api/register',{n:$('rn').value,u:$('ru').value,p:$('rp').value},'re');
$('out').onclick=async()=>{try{await api('POST','/api/logout')}catch(e){}me=null;resetTransientState();openSide(false);$('app').classList.add('hide');$('auth').classList.remove('hide')};

/* ตัวเลขสถิติไล่ขึ้น (เฉพาะตอนค่าเปลี่ยน) */
const prev={};
function counters(){
 document.querySelectorAll('[data-n]').forEach(el=>{
  const to=+el.dataset.n,k=el.dataset.k,from=prev[k]??0;prev[k]=to;
  if(from===to||reduce()){el.textContent=to;return}
  const t0=performance.now();
  (function f(t){const p=Math.min(1,(t-t0)/600);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0);
 });
}
const S=(k,i,v,l,x='')=>`<div class="stat ${x}"><div class="si">${ic(i,22)}</div><div><b data-k="${k}" data-n="${v}">${v}</b><span>${l}</span></div></div>`;

/* วาดหน้า */
function render(){
 if(!me)return;
 const pg=cur==='return'&&isAdm()?['อนุมัติยืม–คืน','จัดการคำขอยืมและรายการคืนของผู้ใช้']:PAGES[cur];$('ttl').textContent=pg[0];$('sub').textContent=pg[1];
 document.querySelectorAll('#nav button').forEach(b=>{const on=b.dataset.t===cur;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+cur));
 const free=db.items.filter(i=>!i.archived&&!i.b),act=db.loans.filter(loanActive),borrowed=act.filter(loanApproved),od=borrowed.filter(over),pendingReturns=borrowed.filter(l=>l.returnReq).length,pendingLoans=act.filter(loanPending).length;
 setBadge('return',isAdm()?pendingReturns+pendingLoans:act.length);
 $('hi').textContent='สวัสดี, '+me.n;
 $('hd').textContent='วันนี้ '+new Date().toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 $('heroReturn').textContent=isAdm()?'อนุมัติยืม–คืน':'ติดตามรายการ';
 $('stats').innerHTML=S('all','box',db.items.filter(i=>!i.archived).length,'อุปกรณ์ทั้งหมด')+S('free','check',free.length,'ว่าง')+S('act','clock',isAdm()?borrowed.length:act.length,isAdm()?'กำลังถูกยืม':'รายการของฉัน')+S('od','alert',od.length,'เกินกำหนด',od.length?'r':'')+(isAdm()?S('pend','inbox',pendingReturns,'รออนุมัติคืน')+S('loan-pend','inbox',pendingLoans,'รออนุมัติยืม'):S('loan-pend','inbox',act.filter(loanPending).length,'รออนุมัติยืม'));
 counters();
 $('free').innerHTML=free.length?free.slice(0,6).map(i=>`<div class="it"><div class="em">${emo(i.cat)}</div><small>${esc(i.code)} · ${esc(i.cat)}</small><b>${esc(i.name)}</b><button class="btn g" data-go="borrow" data-item="${i.id}">ยืมเลย</button></div>`).join(''):'<div class="empty">ตอนนี้ไม่มีอุปกรณ์ว่าง</div>';
 $('mt').textContent=isAdm()?'รายการยืมและคำขอที่ยังดำเนินการ':'รายการยืมของฉัน';
 $('mine').innerHTML=table(['อุปกรณ์',isAdm()?'ผู้ยืม':'วันที่ยืม','กำหนดคืน','สถานะ'],act.map(l=>`<tr><td>${esc(item(l.itemId).name)}</td><td>${isAdm()?esc(l.name):fmt(l.date)}</td><td>${fmt(l.due)}</td><td>${stat(l)}</td></tr>`));
 renderItems();renderBorrow();
 $('rnote').textContent=isAdm()?'อนุมัติคำขอยืมก่อนจ่ายอุปกรณ์ และอนุมัติการคืนเมื่อได้รับอุปกรณ์แล้ว':'คำขอยืมต้องรอผู้ดูแลอนุมัติ ส่วนการคืนให้กด "ขอคืน" แล้วนำอุปกรณ์ไปส่งให้ผู้ดูแล';
 const btn=l=>isAdm()?(loanPending(l)?`<div class="actions"><button class="btn g" data-loan-appr="${l.id}">อนุมัติยืม</button><button class="btn g" data-loan-rej="${l.id}">ปฏิเสธคำขอ</button></div>`:`<div class="actions"><button class="btn g" data-appr="${l.id}">อนุมัติคืน</button>${l.returnReq?`<button class="btn g" data-rej="${l.id}">ไม่อนุมัติ</button>`:''}</div>`):(loanPending(l)?'<span class="hint" style="margin:0">รออนุมัติยืม</span>':l.returnReq?'<span class="hint" style="margin:0">รออนุมัติคืน</span>':`<button class="btn g" data-req="${l.id}">ขอคืน</button>`);
 $('active').innerHTML=table(['อุปกรณ์','ผู้ยืม','ติดต่อ','กำหนดคืน','สถานะ',''],act.map(l=>`<tr><td>${esc(item(l.itemId).name)}</td><td>${esc(l.name)}</td><td>${esc(l.contact)}</td><td>${over(l)?`<span class="tag t-b">${fmt(l.due)}</span>`:fmt(l.due)}</td><td>${stat(l)}</td><td>${btn(l)}</td></tr>`));
 renderHist();
}
function resetItemEditor(){
 editingItemId=null;
 $('itemFormTitle').textContent='เพิ่มอุปกรณ์';
 $('addItem').textContent='เพิ่มอุปกรณ์';
 $('cancelItemEdit').classList.add('hide');
 $('iName').value=$('iCode').value='';
 $('iCat').selectedIndex=0;
}
function renderItems(){
 const q=$('q').value.trim().toLowerCase(),f=$('fs').value;
 const rows=db.items.filter(i=>!i.archived&&(!q||(i.name+i.code).toLowerCase().includes(q))&&(!f||(f==='b')===i.b))
 .map(i=>`<tr><td class="mono">${esc(i.code)}</td><td>${emo(i.cat)} ${esc(i.name)}</td><td>${esc(i.cat)}</td><td>${i.p?'<span class="tag t-w">รออนุมัติยืม</span>':i.b?'<span class="tag t-b">ถูกยืม</span>':'<span class="tag t-ok">ว่าง</span>'}</td>${isAdm()?`<td><div class="actions"><button class="btn g" data-edit="${i.id}">แก้ไข</button>${i.b?'':`<button class="btn g" data-del="${i.id}">ลบ</button>`}</div></td>`:''}</tr>`);
 $('itemTable').innerHTML=table(['รหัส','ชื่อ','หมวดหมู่','สถานะ'].concat(isAdm()?['จัดการ']:[]),rows);
}
function renderBorrow(){
 const free=db.items.filter(i=>!i.archived&&!i.b),v=$('bItem').value;
 $('bItem').innerHTML=free.length?free.map(i=>`<option value="${i.id}">${esc(i.code)} – ${esc(i.name)}</option>`).join(''):'<option value="">ไม่มีอุปกรณ์ว่าง</option>';
 if(v&&free.some(i=>i.id==v))$('bItem').value=v;
 $('bDue').min=today();
 $('borrowTitle').textContent=isAdm()?'บันทึกการยืม':'ส่งคำขอยืม';
 $('borrowHelp').textContent=isAdm()?'ผู้ดูแลสามารถบันทึกการยืมได้ทันที':'คำขอยืมจะรอผู้ดูแลอนุมัติก่อนรับอุปกรณ์';
 $('doBorrow').textContent=isAdm()?'ยืนยันการยืม':'ส่งคำขอยืม';
 if(!isAdm()){$('bName').value=me.n;$('bName').readOnly=true}else $('bName').readOnly=false;
}
function renderHist(){
 const q=$('hq').value.trim().toLowerCase();
 $('hist').innerHTML=table(['อุปกรณ์','ผู้ยืม','วันที่ยืม','กำหนดคืน','วันที่คืน','สถานะ'],db.loans.slice().reverse()
 .filter(l=>!q||(l.name+item(l.itemId).name+item(l.itemId).code).toLowerCase().includes(q))
 .map(l=>`<tr><td>${esc(item(l.itemId).name)}</td><td>${esc(l.name)}</td><td>${fmt(l.date)}</td><td>${fmt(l.due)}</td><td>${fmt(l.returned)}</td><td>${stat(l)}</td></tr>`));
}

/* การกระทำ */
$('addItem').onclick=()=>{const editing=editingItemId!==null;return run(async()=>{
 const data={name:$('iName').value,code:$('iCode').value,cat:$('iCat').value};
 if(editing){await api('PUT','/api/items/'+editingItemId,data);resetItemEditor()}
 else{await api('POST','/api/items',data);$('iName').value=$('iCode').value=''}
},editing?'แก้ไขอุปกรณ์แล้ว':'เพิ่มอุปกรณ์แล้ว')};
$('cancelItemEdit').onclick=resetItemEditor;
$('doBorrow').onclick=()=>run(async()=>{
 if(!$('bDue').value)throw new Error('กรุณาเลือกกำหนดคืนก่อนยืม');
 await api('POST','/api/loans',{itemId:+$('bItem').value,name:$('bName').value,contact:$('bContact').value,due:$('bDue').value,note:$('bNote').value});
 $('bContact').value=$('bNote').value=$('bDue').value='';cur='return'},isAdm()?'บันทึกการยืมแล้ว':'ส่งคำขอยืมแล้ว รอผู้ดูแลอนุมัติ');

/* คลิกทั้งหน้า (ใช้ closest เพราะในปุ่มมีไอคอน/ข้อความซ้อนอยู่) */
document.addEventListener('click',e=>{
 const q=s=>e.target.closest(s);let el;
 if(el=q('.theme')){const r=el.getBoundingClientRect();setTheme(themeNow()==='dark'?'light':'dark',r.left+r.width/2,r.top+r.height/2);return}
 if(el=q('[data-sw]')){const s=el.dataset.sw;$('fLogin').classList.toggle('hide',s!=='login');$('fReg').classList.toggle('hide',s!=='reg');$('le').textContent=$('re').textContent='';return}
 if(el=q('[data-go]')){cur=el.dataset.go;render();if(el.dataset.item)$('bItem').value=el.dataset.item;scrollTo(0,0);return}
 if(el=q('[data-edit]')){
  const i=item(+el.dataset.edit);editingItemId=i.id;$('iName').value=i.name;$('iCode').value=i.code;$('iCat').value=i.cat;
  $('itemFormTitle').textContent='แก้ไขอุปกรณ์';$('addItem').textContent='บันทึกการแก้ไข';$('cancelItemEdit').classList.remove('hide');
  $('iName').focus();$('itemFormTitle').scrollIntoView({behavior:'smooth',block:'center'});return;
 }
 if(el=q('[data-loan-appr]'))return run(()=>api('POST',`/api/loans/${el.dataset.loanAppr}/approve-loan`),'อนุมัติคำขอยืมแล้ว');
 if(el=q('[data-loan-rej]'))return run(()=>api('POST',`/api/loans/${el.dataset.loanRej}/reject-loan`),'ปฏิเสธคำขอยืมแล้ว');
 if(el=q('[data-req]'))return run(()=>api('POST',`/api/loans/${el.dataset.req}/request-return`),'ส่งคำขอคืนแล้ว รอผู้ดูแลอนุมัติ');
 if(el=q('[data-appr]'))return run(()=>api('POST',`/api/loans/${el.dataset.appr}/return`),'อนุมัติการคืนแล้ว');
 if(el=q('[data-rej]'))return run(()=>api('POST',`/api/loans/${el.dataset.rej}/reject`),'ไม่อนุมัติ ส่งกลับให้ผู้ยืมแล้ว');
 if(el=q('[data-del]')){
  const d=el.dataset.del;
  if(el.dataset.sure)run(()=>api('DELETE','/api/items/'+d),'ลบแล้ว');
  else{el.dataset.sure=1;el.textContent='ยืนยันลบ?';setTimeout(()=>{el.dataset.sure='';el.textContent='ลบ'},3000)}
 }
});
['q','fs'].forEach(i=>$(i).oninput=renderItems);$('hq').oninput=renderHist;
paintIcons();
(async()=>{try{await enter()}catch(e){}})();
