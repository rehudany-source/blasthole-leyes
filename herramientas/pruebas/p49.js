const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/49|bloq|R\.csv/i.test(m.text()))console.log('LOG',m.text().slice(0,200))});
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));
await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(2000);
await p.setInputFiles('#cargaFile',process.argv.slice(3));await p.waitForTimeout(9000);
console.log(await p.evaluate(()=>JSON.stringify({msg:[...document.querySelectorAll('.toast,#cargaMsg,#cargaRes')].map(e=>e.innerText).join('|').slice(0,600),lims:(t2.lims||[]).filter(l=>/022/.test(l.file)).map(l=>({f:l.file,ly:l.layer,n:l.name,np:l.pts.length,m:l.mod?((l.mod.material||'')+' '+Math.round(l.mod.t||0)):'',ab:l.autoBloque})) })));
console.log('ERR',errs);await b.close();})();
