const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const url=await p.evaluate(()=>{t2._qcVis=new Map();t2._raroVis=0;
for(let i=0;i<14;i++)qcAnotar(qcLey({fe:5,feo:9}));qcAnotar(qcLey({fe:40,rec:120}));qcAnotar(qcLey({fe:69}));t2._raroVis=2;
const c=document.createElement('canvas');c.width=420;c.height=300;const g=c.getContext('2d');g.fillStyle='#ddd';g.fillRect(0,0,420,300);qcLeyendaPlano(g,{W:420,H:300});return c.toDataURL();});
fs.writeFileSync(require('os').tmpdir()+'/qc170.png',Buffer.from(url.split(',')[1],'base64'));console.log('ERR',errs);await b.close();})();
