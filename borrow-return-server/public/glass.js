/* เติมโครงหน้า HOME แบบกระจก (วงแหวน, ปฏิทินกำหนดคืน, เปอร์เซ็นต์เปลี่ยนแปลง, ทางลัด) ต่อจาก app.js — ใช้ข้อมูลจริงจาก db */
(()=>{
const $=id=>document.getElementById(id),KEY='statSnap',C=2*Math.PI*86;
const ARW='<svg class="i" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
const mk=(c,p,f)=>{let e=p.querySelector('.'+c.split(' ')[0]);if(!e){e=document.createElement('div');e.className=c;f(e)}return e};
function enh(){
 if(!me||!db)return;
 const home=$('v-home'),hero=home.querySelector('.hero');if(!hero)return;
 const adm=isAdm(),items=db.items.filter(i=>!i.archived),tot=items.length,free=items.filter(i=>!i.b).length,
 act=db.loans.filter(loanActive),bor=act.filter(loanApproved),od=bor.filter(over).length,
 pend=act.filter(loanPending).length+bor.filter(l=>l.returnReq).length,pct=tot?Math.round((tot-free)/tot*100):0;
 /* ครอบแบนเนอร์ + ปฏิทิน */
 let top=home.querySelector('.top');
 if(!top){top=document.createElement('div');top.className='top';hero.before(top);top.append(hero);const c=document.createElement('div');c.className='cal';top.append(c)}
 mk('chip',hero,e=>hero.prepend(e)).textContent='ระบบพร้อมใช้งาน · '+pend+' รายการรอดำเนินการ';
 mk('hmini',hero,e=>$('hd').after(e)).innerHTML=[[free,'ว่างตอนนี้'],[bor.length,'กำลังถูกยืม'],[od,'เกินกำหนด']].map(x=>`<div><b>${x[0]}</b><small>${x[1]}</small></div>`).join('');
 mk('rw',hero,e=>hero.append(e)).innerHTML=`<svg viewBox="0 0 200 200"><circle class="tk" cx="100" cy="100" r="86"/><circle class="pg" cx="100" cy="100" r="86" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct/100)}"/></svg><div><b>${pct}%</b><small>ถูกยืมอยู่</small></div>`;
 /* ปฏิทิน */
 const d=new Date(),wd=['อา','จ','อ','พ','พฤ','ศ','ส'],s=new Date(d);s.setDate(d.getDate()-d.getDay());
 const days=Array.from({length:7},(_,i)=>{const x=new Date(s);x.setDate(s.getDate()+i);return `<div class="${x.toDateString()===d.toDateString()?'on':''}">${wd[i]}<b>${x.getDate()}</b></div>`}).join('');
 const ev=bor.slice().sort((a,b)=>a.due<b.due?-1:1).slice(0,3).map(l=>`<div class="ev ${over(l)?'bad':''}"><span>${fmt(l.due)}</span><div><b>${esc(item(l.itemId).name)}</b><small>${esc(l.name)}</small></div></div>`).join('')||'<div class="empty">ไม่มีรายการที่ต้องคืน</div>';
 top.querySelector('.cal').innerHTML=`<div class="cd"><big>${d.getDate()}</big><div><b>${d.toLocaleDateString('th-TH',{weekday:'long'})}</b><small>${d.toLocaleDateString('th-TH',{month:'long',year:'numeric'})}</small></div></div><div class="wk">${days}</div><h3 style="font-size:.9rem">กำหนดคืนที่ใกล้ถึง</h3>${ev}`;
 /* เปอร์เซ็นต์เทียบวันก่อน — แสดงเป็นบรรทัด .chg ใต้ตัวเลข (ยังไม่มีข้อมูลวันก่อน = ไม่แสดง) */
 let sn;try{sn=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){sn={}}
 const t=d.toDateString();if(sn.date!==t)sn={date:t,prev:sn.vals||{},vals:{}};sn.vals=sn.vals||{};sn.prev=sn.prev||{};
 const cards=[...$('stats').querySelectorAll('.stat')];
 cards.forEach((c,i)=>{
  const b=c.querySelector('b'),l=b&&b.parentNode.querySelector('span:not(.chg)');if(!b||!l)return;
  c.querySelector('.chg')?.remove();c.classList.toggle('hi',i===2&&!c.classList.contains('r'));
  const k=l.textContent.trim(),v=+b.dataset.n,p=sn.prev[k],e=document.createElement('span');sn.vals[k]=v;
  /* การ์ด "เกินกำหนด" กดแล้วไปหน้าอนุมัติยืม–คืน (ใช้ data-go เดิมของ app.js) */
  if(b.dataset.k==='od'){c.dataset.go='return';c.tabIndex=0;c.setAttribute('role','button');c.style.cursor='pointer'}
  if(typeof p!=='number'||!p){e.className='chg flat';e.textContent='วันนี้'}
  else{
   const g=Math.round((v-p)/p*100),good=c.classList.contains('r')?g<0:g>0;
   e.className='chg'+(g<0?' down':'')+(g===0?' flat':good?'':' bad');
   e.innerHTML=g===0?'เท่าเดิม':ARW+Math.abs(g)+'%';
   e.title='เทียบกับวันก่อนหน้า ('+p+' → '+v+')';
  }
  b.after(e);
 });
 try{localStorage.setItem(KEY,JSON.stringify(sn))}catch(e){}
 /* ทางลัด */
 const q=[['borrow','out','ยืมอุปกรณ์',free+' ชิ้นว่าง'],['return','back',adm?'อนุมัติยืม–คืน':'ติดตามรายการ',adm?pend+' รออนุมัติ':act.length+' รายการของฉัน'],['return','alert','เกินกำหนด',od+' รายการ'],['items','laptop','อุปกรณ์',tot+' รายการ'],['hist','clock','ประวัติ',db.loans.length+' รายการ']];
 if(adm)q.push(['chart','box','กราฟการใช้งาน','สถิติรายเดือน']);
 let g=home.querySelector('.qgrid');if(!g){g=document.createElement('div');g.className='qgrid';$('stats').after(g)}
 g.innerHTML=q.map(x=>`<button type="button" class="qa" data-go="${x[0]}"><span class="si">${ic(x[1],20)}</span><span><b>${x[2]}</b><small>${x[3]}</small></span></button>`).join('');
}
/* เผยการ์ดทีละใบ (animate fade-in-up delay-N) — เล่นตอนเปลี่ยนหน้า/เพิ่งล็อกอิน ไม่เล่นซ้ำตอนข้อมูลรีเฟรช */
let last=null;
const noMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
$('out').addEventListener('click',()=>{last=null});
function reveal(){
 const v=document.querySelector('.view.on');if(!v||noMotion()||v.id===last)return;last=v.id;
 [...v.querySelectorAll(':scope > .top > *, :scope > #stats > .stat, :scope > .qgrid > .qa, :scope > .card, :scope > .hero')].forEach((el,i)=>{
  const d=Math.min(700,Math.round(i*70/100)*100),cls=['animate','fade-in-up'].concat(d?['delay-'+d]:[]);
  el.classList.add(...cls);setTimeout(()=>el.classList.remove(...cls),1600);
 });
}
/* กด Enter / เว้นวรรค บนการ์ดที่กดได้ = คลิก */
$('stats').addEventListener('keydown',e=>{const c=e.target.closest('[data-go]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();c.click()}});
const _r=window.render;
window.render=function(){_r.apply(this,arguments);try{enh();reveal()}catch(e){console.error(e)}};
if(me)window.render();
})();
