const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1180,height:820},deviceScaleFactor:1,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
await p.evaluate(()=>{try{showTab(3)}catch(e){}});await p.waitForTimeout(800);
await p.evaluate(()=>{const l=document.getElementById('v3dPmLegend');l.style.display='block';l.innerHTML='<b>Material (S/FeS)</b>'+['M1 · S/FeS ≤ 0.30','M2 · 0.31–0.60','M3 · 0.61–0.90','M4 · 0.91–1.50','M5 · > 1.50','Mineral sin S/FeS · Fe > 30','Marginal · Fe 20–30','Desmonte · Fe < 20'].map(s=>'<div>■ '+s+'</div>').join('');document.getElementById('v3dPant').click();});
await p.waitForTimeout(800);await p.screenshot({path:process.argv[3]});
const r=await p.evaluate(()=>['v3dPmLegend','v3dPant','btnPerfil3','btnTinta3'].map(i=>{const e=document.getElementById(i);if(!e)return i+':no';const q=e.getBoundingClientRect();return i+':'+[q.left,q.top,q.right,q.bottom].map(Math.round)}).concat([...document.querySelectorAll('#v3dWrap .regla-btn')].map(e=>{const q=e.getBoundingClientRect();return e.textContent+':'+[q.left,q.top,q.right,q.bottom].map(Math.round)})));
console.log(r.join('\n'),'\nERR',errs);await b.close();})();
