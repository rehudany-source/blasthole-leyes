const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const url=await p.evaluate(()=>{const vals=[8.6,62.1,45.3,35.2,24.0,12.1,null,55.9];
t2.supData={projs:[],errs:[],niveles:[626],holes:vals.map((fe,i)=>({x:i%4*12,y:Math.floor(i/4)*10,id:String(100+i),l:fe==null?null:{fe}}))};
const c=document.createElement('canvas');c.width=460;c.height=200;const g=c.getContext('2d');g.fillStyle='#8d9196';g.fillRect(0,0,460,200);
const v={W:460,H:200,v:{s:14},sx:x=>40+x*9,sy:y=>50+y*9};drawSup(g,v,null,null);return c.toDataURL();});
fs.writeFileSync(require('os').tmpdir()+'/sup174.png',Buffer.from(url.split(',')[1],'base64'));console.log('ERR',errs);await b.close();})();
