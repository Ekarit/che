'use strict';
// เซิร์ฟเวอร์ยืม–คืนอุปกรณ์ (ไม่ต้องติดตั้งแพ็กเกจเพิ่ม ใช้ Node.js อย่างเดียว)
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000,DIR=path.join(__dirname,'data'),FILE=path.join(DIR,'db.json'),PUB=path.join(__dirname,'public');
const hash=(p,s=crypto.randomBytes(16).toString('hex'))=>s+':'+crypto.scryptSync(p,s,32).toString('hex');
const check=(p,h)=>{const[s,x]=h.split(':'),y=crypto.scryptSync(p,s,32).toString('hex');return crypto.timingSafeEqual(Buffer.from(x),Buffer.from(y))};
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
let db;
function save(){fs.mkdirSync(DIR,{recursive:true});fs.writeFileSync(FILE+'.tmp',JSON.stringify(db,null,1));fs.renameSync(FILE+'.tmp',FILE)}
try{db=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{
 db={users:[{u:'admin',n:'ผู้ดูแลระบบ',role:'admin',h:hash('1234')},{u:'user',n:'ผู้ใช้ทั่วไป',role:'user',h:hash('1234')}],
 items:[{id:1,name:'โน้ตบุ๊ก Lenovo ThinkPad',code:'NB-001',cat:'โน้ตบุ๊ก'},{id:2,name:'โน้ตบุ๊ก HP ProBook',code:'NB-002',cat:'โน้ตบุ๊ก'},{id:3,name:'จอภาพ Dell 24 นิ้ว',code:'MN-001',cat:'จอภาพ'},{id:4,name:'เมาส์ไร้สาย Logitech',code:'MS-001',cat:'เมาส์/คีย์บอร์ด'},{id:5,name:'โปรเจกเตอร์ Epson',code:'PJ-001',cat:'โปรเจกเตอร์'}],loans:[],nid:6,lid:1};save()}

// อุปกรณ์ให้ยืมเพิ่ม — เพิ่มให้ครั้งเดียวต่อฐานข้อมูล (ข้ามรหัสที่มีอยู่แล้ว) ถ้าลบทิ้งก็จะไม่ถูกเพิ่มกลับมา
const MORE=[
 ['โน้ตบุ๊ก Dell Latitude 5440','NB-003','โน้ตบุ๊ก'],['โน้ตบุ๊ก ASUS Vivobook 15','NB-004','โน้ตบุ๊ก'],['โน้ตบุ๊ก Acer Aspire 5','NB-005','โน้ตบุ๊ก'],
 ['โน้ตบุ๊ก Apple MacBook Air M2','NB-006','โน้ตบุ๊ก'],['โน้ตบุ๊ก Lenovo IdeaPad Slim 3','NB-007','โน้ตบุ๊ก'],['โน้ตบุ๊ก HP Pavilion 14','NB-008','โน้ตบุ๊ก'],
 ['คอมพิวเตอร์ Dell OptiPlex 7010','PC-001','คอมพิวเตอร์ตั้งโต๊ะ'],['คอมพิวเตอร์ HP ProDesk 400 G9','PC-002','คอมพิวเตอร์ตั้งโต๊ะ'],
 ['คอมพิวเตอร์ Lenovo ThinkCentre M70','PC-003','คอมพิวเตอร์ตั้งโต๊ะ'],['Apple iMac 24 นิ้ว','PC-004','คอมพิวเตอร์ตั้งโต๊ะ'],
 ['จอภาพ LG UltraWide 29 นิ้ว','MN-002','จอภาพ'],['จอภาพ Samsung 27 นิ้ว','MN-003','จอภาพ'],['จอภาพพกพา ASUS ZenScreen 15.6 นิ้ว','MN-004','จอภาพ'],['จอภาพ AOC 22 นิ้ว','MN-005','จอภาพ'],
 ['เมาส์ Microsoft Bluetooth','MS-002','เมาส์/คีย์บอร์ด'],['คีย์บอร์ด Logitech K380','KB-001','เมาส์/คีย์บอร์ด'],
 ['คีย์บอร์ดเมคานิคอล Keychron K2','KB-002','เมาส์/คีย์บอร์ด'],['ชุดเมาส์+คีย์บอร์ดไร้สาย Logitech MK270','KB-003','เมาส์/คีย์บอร์ด'],
 ['โปรเจกเตอร์ BenQ MW550','PJ-002','โปรเจกเตอร์'],['โปรเจกเตอร์ Optoma X371','PJ-003','โปรเจกเตอร์'],
 ['เว็บแคม Logitech C920','CM-001','กล้อง/เสียง'],['ไมโครโฟน Blue Yeti','CM-002','กล้อง/เสียง'],['หูฟังพร้อมไมค์ Jabra Evolve 40','CM-003','กล้อง/เสียง'],['ลำโพงประชุม Anker PowerConf S3','CM-004','กล้อง/เสียง'],
 ['USB-C Hub 7-in-1','AC-001','อุปกรณ์เสริม'],['ฮาร์ดดิสก์พกพา WD 2TB','AC-002','อุปกรณ์เสริม'],['รีโมทพรีเซนต์ Logitech R400','AC-003','อุปกรณ์เสริม'],
 ['Power Bank 20000 mAh','AC-004','อุปกรณ์เสริม'],['สาย HDMI 10 เมตร','AC-005','อุปกรณ์เสริม'],['ปลั๊กพ่วง 5 ช่อง','AC-006','อุปกรณ์เสริม'],
 ['แท็บเล็ตวาดภาพ Wacom One','OT-001','อื่น ๆ'],['จอโปรเจกเตอร์แบบพับได้','OT-002','อื่น ๆ']
];
if(!db.seed2){const have=new Set(db.items.map(i=>i.code));MORE.forEach(([name,code,cat])=>{if(!have.has(code))db.items.push({id:db.nid++,name,code,cat})});db.seed2=1;save()}

const sess=new Map(),fails=new Map(),DAY=864e5*7;
const send=(res,c,o,h={})=>{res.writeHead(c,{'Content-Type':'application/json; charset=utf-8',...h});res.end(JSON.stringify(o))};
const bad=(res,m,c=400)=>send(res,c,{error:m});
const s=(v,n)=>String(v??'').trim().slice(0,n);
const cookie=t=>`sid=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${t?DAY/1000:0}`;
function userOf(req){const m=/(?:^|;\s*)sid=([a-f0-9]+)/.exec(req.headers.cookie||''),x=m&&sess.get(m[1]);
 if(!x||x.exp<Date.now())return null;return db.users.find(u=>u.u===x.u)||null}
function login(res,u){const t=crypto.randomBytes(24).toString('hex');sess.set(t,{u:u.u,exp:Date.now()+DAY});return t}
const loanPending=l=>l.loanStatus==='pending';
const loanRejected=l=>l.loanStatus==='rejected';
const loanApproved=l=>!loanPending(l)&&!loanRejected(l);
const loanActive=l=>!l.returned&&!loanRejected(l);
const state=u=>({me:{u:u.u,n:u.n,role:u.role},
 items:db.items.map(i=>({...i,b:!i.archived&&db.loans.some(l=>l.itemId===i.id&&loanActive(l)),p:db.loans.some(l=>l.itemId===i.id&&loanPending(l))})),
 loans:u.role==='admin'?db.loans:db.loans.filter(l=>l.u===u.u)});
function body(req){return new Promise((ok,no)=>{let d='';req.on('data',c=>{d+=c;if(d.length>1e5){no(0);req.destroy()}});req.on('end',()=>{try{ok(d?JSON.parse(d):{})}catch{ok({})}})})}

// สถิติรวมสำหรับหน้ากราฟ: นับจำนวนครั้งที่แต่ละอุปกรณ์ถูกยืม (ไม่มีชื่อผู้ยืม ทุกคนที่ล็อกอินดูได้)
function stats(days){
 const dn=x=>Math.floor(Date.parse(x+'T00:00:00Z')/864e5),t=dn(today());
 const cur=db.loans.filter(l=>loanApproved(l)&&(!days||dn(l.date)>t-days));
 const prev=days?db.loans.filter(l=>loanApproved(l)&&dn(l.date)>t-2*days&&dn(l.date)<=t-days).length:null;
 const items=db.items.filter(i=>!i.archived).map(i=>{const ls=cur.filter(l=>l.itemId===i.id);
  return{id:i.id,name:i.name,code:i.code,cat:i.cat,n:ls.length,last:ls.reduce((a,l)=>l.date>a?l.date:a,''),b:db.loans.some(l=>l.itemId===i.id&&loanActive(l))}})
  .sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name,'th'));
 const cm={};items.forEach(i=>{if(i.n)cm[i.cat]=(cm[i.cat]||0)+i.n});
 const cats=Object.entries(cm).map(([cat,n])=>({cat,n})).sort((a,b)=>b.n-a.n);
 const done=cur.filter(l=>l.returned);
 const avg=done.length?done.reduce((a,l)=>a+Math.max(0,dn(l.returned)-dn(l.date)),0)/done.length:null;
 return{days,total:cur.length,prev,avg,overdue:db.loans.filter(l=>loanApproved(l)&&!l.returned&&l.due<today()).length,items,cats};
}

async function api(req,res,p){
 const m=req.method,b=m==='GET'?{}:await body(req);
 if(p==='/api/login'&&m==='POST'){
  const ip=req.socket.remoteAddress,f=fails.get(ip)||{n:0,t:Date.now()};
  if(Date.now()-f.t>6e5){f.n=0;f.t=Date.now()}
  if(f.n>=10)return bad(res,'ลองผิดหลายครั้งเกินไป รอสักครู่แล้วลองใหม่',429);
  const u=db.users.find(x=>x.u===s(b.u,30));
  if(!u||!check(String(b.p??''),u.h)){f.n++;fails.set(ip,f);return bad(res,'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',401)}
  fails.delete(ip);return send(res,200,{ok:1},{'Set-Cookie':cookie(login(res,u))});
 }
 if(p==='/api/register'&&m==='POST'){
  const n=s(b.n,40),u=s(b.u,30),pw=String(b.p??'');
  if(!n||!u)return bad(res,'กรอกชื่อและชื่อผู้ใช้');
  if(pw.length<4)return bad(res,'รหัสผ่านต้องมีอย่างน้อย 4 ตัว');
  if(db.users.some(x=>x.u.toLowerCase()===u.toLowerCase()))return bad(res,'ชื่อผู้ใช้นี้ถูกใช้แล้ว',409);
  const nu={u,n,role:'user',h:hash(pw)};db.users.push(nu);save();
  return send(res,200,{ok:1},{'Set-Cookie':cookie(login(res,nu))});
 }
 if(p==='/api/logout'){const t=/sid=([a-f0-9]+)/.exec(req.headers.cookie||'');if(t)sess.delete(t[1]);return send(res,200,{ok:1},{'Set-Cookie':cookie('')})}
 const me=userOf(req);if(!me)return bad(res,'กรุณาเข้าสู่ระบบ',401);
 if(p==='/api/state'&&m==='GET')return send(res,200,state(me));
 if(p==='/api/stats'&&m==='GET'){
  if(me.role!=='admin')return bad(res,'เฉพาะผู้ดูแล',403);
  const days=Math.max(0,Math.min(3650,parseInt(new URL(req.url,'http://x').searchParams.get('days'),10)||0));
  return send(res,200,stats(days));
 }
 if(p==='/api/monthly'&&m==='GET'){
  if(me.role!=='admin')return bad(res,'เฉพาะผู้ดูแล',403);
  const y=parseInt(new URL(req.url,'http://x').searchParams.get('year'),10)||+today().slice(0,4);
  const years=[...new Set(db.loans.filter(loanApproved).map(l=>+l.date.slice(0,4)).concat(+today().slice(0,4)))].sort((a,b)=>b-a);
  const items=db.items.map(i=>({id:i.id,name:i.name,code:i.code,cat:i.cat,m:Array(12).fill(0)})),by=new Map(items.map(i=>[i.id,i]));
  db.loans.forEach(l=>{if(loanApproved(l)&&+l.date.slice(0,4)===y){const i=by.get(l.itemId);if(i)i.m[+l.date.slice(5,7)-1]++}});
  return send(res,200,{year:y,years,items});
 }
 if(p==='/api/items'&&m==='POST'){
  if(me.role!=='admin')return bad(res,'เฉพาะผู้ดูแล',403);
  const name=s(b.name,80),code=s(b.code,30),cat=s(b.cat,40);
  if(!name||!code)return bad(res,'กรอกชื่อและรหัสอุปกรณ์');
  if(db.items.some(i=>i.code.toLowerCase()===code.toLowerCase()))return bad(res,'รหัสนี้มีอยู่แล้ว',409);
  db.items.push({id:db.nid++,name,code,cat});save();return send(res,200,{ok:1});
 }
 let r;
 if(m==='PUT'&&(r=/^\/api\/items\/(\d+)$/.exec(p))){
  if(me.role!=='admin')return bad(res,'เฉพาะผู้ดูแล',403);
  const i=db.items.find(x=>x.id===+r[1]),name=s(b.name,80),code=s(b.code,30),cat=s(b.cat,40);
  if(!i||i.archived)return bad(res,'ไม่พบอุปกรณ์',404);
  if(!name||!code)return bad(res,'กรอกชื่อและรหัสอุปกรณ์');
  if(db.items.some(x=>x.id!==i.id&&x.code.toLowerCase()===code.toLowerCase()))return bad(res,'รหัสนี้มีอยู่แล้ว',409);
  Object.assign(i,{name,code,cat});save();return send(res,200,{ok:1});
 }
 if(m==='DELETE'&&(r=/^\/api\/items\/(\d+)$/.exec(p))){
  if(me.role!=='admin')return bad(res,'เฉพาะผู้ดูแล',403);
  const i=db.items.find(x=>x.id===+r[1]);if(!i||i.archived)return bad(res,'ไม่พบอุปกรณ์',404);
  if(db.loans.some(l=>l.itemId===i.id&&loanActive(l)))return bad(res,'อุปกรณ์กำลังถูกยืมอยู่');
  i.archived=true;save();return send(res,200,{ok:1});
 }
 if(p==='/api/loans'&&m==='POST'){
  const itemId=+b.itemId,due=s(b.due,10),contact=s(b.contact,60);
  const name=me.role==='admin'?s(b.name,40):me.n;
  if(!db.items.some(i=>i.id===itemId&&!i.archived))return bad(res,'ไม่พบอุปกรณ์',404);
  if(db.loans.some(l=>l.itemId===itemId&&loanActive(l)))return bad(res,'อุปกรณ์นี้ถูกยืมไปแล้ว',409);
  if(!name||!contact)return bad(res,'กรอกข้อมูลให้ครบ');
  if(!due)return bad(res,'กรุณาระบุกำหนดคืน');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(due)||due<today())return bad(res,'วันที่กำหนดคืนไม่ถูกต้อง');
  db.loans.push({id:db.lid++,itemId,u:me.u,name,contact,note:s(b.note,120),date:today(),due,returned:null,loanStatus:me.role==='admin'?'approved':'pending'});save();return send(res,200,{ok:1});
 }
 if(m==='POST'&&(r=/^\/api\/loans\/(\d+)\/(request-return|return|reject|approve-loan|reject-loan)$/.exec(p))){
  const l=db.loans.find(x=>x.id===+r[1]),act=r[2];
  if(!l)return bad(res,'ไม่พบรายการ',404);
  if(l.returned)return bad(res,'รายการนี้คืนแล้ว');
  if(act==='approve-loan'||act==='reject-loan'){
   if(me.role!=='admin')return bad(res,'เฉพาะผู้ดูแล',403);
   if(!loanPending(l))return bad(res,'คำขอยืมนี้ไม่ได้รออนุมัติ');
   if(act==='approve-loan'){l.loanStatus='approved';l.approvedBy=me.u;l.approvedAt=today()}
   else{l.loanStatus='rejected';l.rejectedBy=me.u;l.rejectedAt=today()}
   save();return send(res,200,{ok:1});
  }
  if(!loanApproved(l))return bad(res,'คำขอยืมยังไม่ได้รับอนุมัติ');
  if(act==='request-return'){
   if(l.u!==me.u)return bad(res,'ไม่มีสิทธิ์',403);
   if(l.returnReq)return bad(res,'ส่งคำขอคืนไปแล้ว รอผู้ดูแลอนุมัติ');
   l.returnReq=today();save();return send(res,200,{ok:1});
  }
  if(me.role!=='admin')return bad(res,'เฉพาะผู้ดูแลที่อนุมัติการคืนได้',403);
  if(act==='reject'){if(!l.returnReq)return bad(res,'ไม่มีคำขอคืน');l.returnReq=null}
  else{l.returned=today();l.approvedBy=me.u}
  save();return send(res,200,{ok:1});
 }
 bad(res,'ไม่พบ API',404);
}
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.ico':'image/x-icon','.svg':'image/svg+xml'};
http.createServer(async(req,res)=>{
 try{
  const p=decodeURIComponent(new URL(req.url,'http://x').pathname);
  if(p.startsWith('/api/'))return await api(req,res,p);
  const f=path.join(PUB,p==='/'?'index.html':p);
  if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 }catch(e){if(!res.headersSent)bad(res,'เซิร์ฟเวอร์ผิดพลาด',500)}
}).listen(PORT,()=>console.log(`เปิดเว็บที่ http://localhost:${PORT}  (ข้อมูลเก็บที่ data/db.json)`));
