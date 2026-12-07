'use strict';
// สร้าง "ประวัติการยืมตัวอย่าง" ย้อนหลังประมาณ 11 เดือน เพื่อให้หน้ากราฟมีข้อมูลให้ดู
//   node seed-demo.js           เพิ่มข้อมูลตัวอย่าง
//   node seed-demo.js --clear   ลบเฉพาะข้อมูลตัวอย่าง (รายการยืมจริงไม่ถูกแตะ)
// หยุดเซิร์ฟเวอร์ (node server.js) ก่อนรัน แล้วค่อยเปิดใหม่ ไม่งั้นเซิร์ฟเวอร์จะเขียนทับไฟล์
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'data','db.json');
let db;try{db=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{console.log('ไม่พบ data/db.json — รัน node server.js หนึ่งครั้งเพื่อสร้างฐานข้อมูลก่อน');process.exit(1)}
const write=()=>{fs.writeFileSync(FILE+'.tmp',JSON.stringify(db,null,1));fs.renameSync(FILE+'.tmp',FILE)};

if(process.argv.includes('--clear')){
 const n=db.loans.length;db.loans=db.loans.filter(l=>!l.demo);write();
 console.log(`ลบข้อมูลตัวอย่าง ${n-db.loans.length} รายการแล้ว`);process.exit(0);
}
if(db.loans.some(l=>l.demo)){console.log('มีข้อมูลตัวอย่างอยู่แล้ว — ถ้าจะสร้างใหม่ให้รัน node seed-demo.js --clear ก่อน');process.exit(0)}

// ตัวสุ่มแบบกำหนดค่าเริ่มต้น (รันกี่ครั้งก็ได้ผลเหมือนเดิม)
let a=20261207;
const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(lo,hi)=>lo+Math.floor(rnd()*(hi-lo+1));
const base=new Date();base.setHours(12,0,0,0);
const ds=off=>{const d=new Date(base.getTime()+off*864e5);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};

const people=[['สมชาย ใจดี','081-234-5678'],['สมหญิง รักเรียน','082-345-6789'],['ณัฐวุฒิ แก้วใส','083-456-7890'],['กานต์ธิดา ศรีสุข','084-567-8901'],['ปิยะ มั่นคง','085-678-9012'],['ธนพล วงศ์ดี','086-789-0123'],['วรรณา สุขใจ','087-890-1234']];

// สับลำดับอุปกรณ์ แล้วให้ตัวหน้า ๆ ถูกยืมถี่กว่าตัวท้าย ๆ
const order=db.items.filter(i=>!i.archived);
for(let i=order.length-1;i>0;i--){const j=ri(0,i);[order[i],order[j]]=[order[j],order[i]]}

let made=0;
order.forEach((it,rank)=>{
 const gapMax=4+Math.round(rank*1.2);   // อันดับต้น ๆ ยืมถี่ (เว้นช่วงสั้น) อันดับท้าย ๆ ยืมห่าง
 let cur=-330+ri(0,8);
 for(;;){
  const dur=ri(1,7),from=cur+ri(0,gapMax),ret=from+dur+(rnd()<.12?ri(1,3):0);
  if(ret>=-1)break;
  const [name,contact]=people[ri(0,people.length-1)];
  db.loans.push({id:db.lid++,itemId:it.id,u:'demo',name,contact,note:'ข้อมูลตัวอย่าง',date:ds(from),due:ds(from+dur),returned:ds(ret),approvedBy:'admin',demo:true});
  cur=ret+1;made++;
 }
});
db.loans.sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:x.id-y.id);
write();
console.log(`เพิ่มประวัติการยืมตัวอย่าง ${made} รายการ (ลบได้ด้วย node seed-demo.js --clear)`);
