const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1180,height:820}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
await p.evaluate(()=>{try{showTab(2)}catch(e){}});await p.waitForTimeout(500);
await p.evaluate(()=>{const s=document.querySelector('.split-btn');if(s)s.click();const l=document.getElementById('v3dPmLegend');l.style.display='block';l.innerHTML='<b>Material (S/FeS)</b>'+['M1 · S/FeS ≤ 0.30','M2 · 0.31–0.60','M3 · 0.61–0.90','M4 · 0.91–1.50','M5 · > 1.50','Mineral sin S/FeS · Fe > 30','Marginal · Fe 20–30','Desmonte · Fe < 20'].map(s=>'<div>■ '+s+'</div>').join('');});
await p.waitForTimeout(1500);const w=await p.$('#cad2wrap');await (w||p).screenshot({path:'split.png'});console.log('ERR',errs, await p.evaluate(()=>document.getElementById('v3dWrap').className));await b.close();})();
