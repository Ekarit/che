/* เมนู "กราฟการใช้งาน": จำนวนการยืมของอุปกรณ์แต่ละเดือน — โหลดต่อจาก app.js ไม่แก้โค้ดเดิม (เห็นเฉพาะผู้ดูแล) */
(()=>{
const MS=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],
MF=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
P.chart='<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>';
NAV[0].t.push(['chart','กราฟการใช้งาน','chart']);
PAGES.chart=['กราฟการใช้งาน','จำนวนการยืมของอุปกรณ์แต่ละเดือน'];
const sec=document.createElement('section');sec.className='view';sec.id='v-chart';
document.querySelector('main').appendChild(sec);
let yr=new Date().getFullYear(),selI=0,selM=new Date().getMonth(),D=null;
const card=(i,v,l)=>`<div class="stat"><div class="si">${ic(i,22)}</div><div><b>${v}</b><span>${l}</span></div></div>`;
async function draw(fetchIt,anim){
 if(fetchIt||!D){
  try{D=await api('GET','/api/monthly?year='+yr)}
  catch(e){sec.innerHTML=`<div class="card"><div class="empty">${esc(e.message)}</div></div>`;return}
  yr=D.year;
 }
 const its=selI?D.items.filter(i=>i.id===selI):D.items,
 mo=Array.from({length:12},(_,k)=>its.reduce((a,i)=>a+i.m[k],0)),
 mx=Math.max(1,...mo),tot=mo.reduce((a,b)=>a+b,0),pk=mo.indexOf(Math.max(...mo)),
 rk=its.map(i=>({...i,n:i.m[selM]})).filter(i=>i.n).sort((a,b)=>b.n-a.n).slice(0,10),
 rm=Math.max(1,...rk.map(i=>i.n));
 sec.innerHTML=`<div class="card"><div class="mc-top">
  <select id="mcY" aria-label="ปี">${D.years.map(y=>`<option value="${y}" ${y===D.year?'selected':''}>พ.ศ. ${y+543}</option>`).join('')}</select>
  <select id="mcI" class="mc-i" aria-label="อุปกรณ์"><option value="0">ทุกอุปกรณ์</option>${D.items.map(i=>`<option value="${i.id}" ${i.id===selI?'selected':''}>${esc(i.code)} ${esc(i.name)}</option>`).join('')}</select></div>
  <div class="grid">${card('box',tot,'ครั้งที่ยืมทั้งปี')}${card('clock',tot?MF[pk]:'-','เดือนที่ใช้มากที่สุด'+(tot?` (${mo[pk]} ครั้ง)`:''))}${card('check',(tot/12).toFixed(1),'เฉลี่ยต่อเดือน')}</div>
  <div class="mc-cols ${anim?'mc-anim':''}">${mo.map((n,k)=>`<button type="button" class="mc-col ${k===selM?'on':''}" data-mm="${k}" style="--i:${k}" aria-label="${MF[k]} ${n} ครั้ง"><span class="v">${n}</span><div class="mc-bar" style="height:${n/mx*100}%"></div></button>`).join('')}</div>
  <div class="mc-lb">${MS.map((m,k)=>`<span class="${k===selM?'on':''}">${m}</span>`).join('')}</div></div>
  <div class="card"><h3>${selI?'อุปกรณ์ที่เลือก':'อุปกรณ์ที่ถูกยืมบ่อยที่สุด'} · เดือน${MF[selM]} ${D.year+543}</h3><div class="mc-rk ${anim?'mc-anim':''}">${rk.map((i,x)=>`<div class="mc-rw" style="--i:${x}"><span>${emo(i.cat)} ${esc(i.name)}</span><div class="t"><div class="f" style="width:${i.n/rm*100}%"></div></div><b>${i.n}</b></div>`).join('')||'<div class="empty">เดือนนี้ยังไม่มีการยืม</div>'}</div></div>`;
}
sec.addEventListener('change',e=>{
 if(e.target.id==='mcY'){yr=+e.target.value;draw(true,true)}
 else if(e.target.id==='mcI'){selI=+e.target.value;draw(false,true)}
});
sec.addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(b){selM=+b.dataset.mm;draw(false)}});
const _b=buildNav;
window.buildNav=function(){_b();if(!isAdm()){const x=document.querySelector('#nav [data-t="chart"]');if(x)x.remove()}};
const _r=render;
window.render=function(){if(cur==='chart'&&!isAdm())cur='home';_r();if(cur==='chart')draw(true,true)};
if(me){buildNav();window.render()}
})();
