const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();
const M='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
for (const [f,ua,t] of [[process.argv[2],M,0],[process.argv[2],M,5],[process.argv[2],'Mozilla/5.0 (Windows NT 10.0) Chrome/130',0],[process.argv[3],M,0],[require('path').resolve(__dirname,'../instalador-pc')+'/cmd/setup/payload/BlastHoleLeyes.html',M,0]]) {
const c=await b.newContext({userAgent:ua}); await c.addInitScript(n=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>n}),t);
const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(f,'utf8')})); await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/'); await p.waitForTimeout(1500);
console.log(await p.textContent('#verBadge'), errs); await c.close(); }
await b.close();})();
