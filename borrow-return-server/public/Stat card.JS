/* เติมบรรทัด "▲ x%" ให้การ์ด .stat ใน #stats โดยอัตโนมัติ ไม่ต้องแก้ app.js
   เทียบกับค่าสุดท้ายของวันก่อนหน้า (เก็บใน localStorage ของเบราว์เซอร์นี้)
   การ์ดสีแดง (.stat.r เช่น เกินกำหนด) ถือว่า "เพิ่มขึ้น = แย่" จึงแสดงสีแดง */
(function(){
  var KEY='statSnap', ARROW='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
  var box=document.getElementById('stats'); if(!box) return;

  function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}

  function enhance(){
    var snap=load(), t=today();
    if(snap.date!==t){snap={date:t,prev:snap.vals||{},vals:{}}}
    snap.vals=snap.vals||{}; snap.prev=snap.prev||{};

    box.querySelectorAll('.stat').forEach(function(card){
      var b=card.querySelector('b'), l=card.querySelector('span'); if(!b||!l) return;
      var label=l.textContent.trim(), cur=parseFloat(b.textContent.replace(/,/g,''));
      if(isNaN(cur)) return;
      snap.vals[label]=cur;

      var old=card.querySelector('.chg'); if(old) old.remove();
      var prev=snap.prev[label];
      if(typeof prev!=='number'||prev===0) return;          // ยังไม่มีข้อมูลเทียบ
      var pct=Math.round((cur-prev)/prev*100), up=pct>0, down=pct<0;
      var worseIfUp=card.classList.contains('r');
      var el=document.createElement('span');
      var good=worseIfUp?down:up;                      // เขียว = ดี, แดง = แย่
      el.className='chg'+(down?' down':'')+(pct===0?' flat':(good?'':' bad'));
      el.innerHTML=(pct===0?'':ARROW)+' '+(pct===0?'เท่าเดิม':Math.abs(pct)+'%');
      el.title='เทียบกับวันก่อนหน้า ('+prev+' → '+cur+')';
      b.after(el);
    });
    save(snap);
  }

  new MutationObserver(enhance).observe(box,{childList:true});
  enhance();
})();
