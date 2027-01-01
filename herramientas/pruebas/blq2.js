const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>[bloquesDe([{hole:{pname:'5-658-46'}},{hole:{pname:'5-658-46'}}]),bloquesDe([{hole:{pname:'A'}},{hole:{pname:'B'}},{hole:{pname:'B'}}]),bloquesDe([])]));
console.log('ERR',errs);await b.close();})();
