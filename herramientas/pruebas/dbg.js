const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const txt=fs.readFileSync('limites_9-569.dxf','latin1');
console.log(await p.evaluate(t=>{const r=parseDXFPolylines(t);return JSON.stringify(r.map(x=>[x.layer,x.closed,x.pts.length]))},txt));
console.log(await p.evaluate(()=>addLimitFiles.toString().slice(0,900)));
await b.close();})();
