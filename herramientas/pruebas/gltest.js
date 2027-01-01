const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle','--enable-webgl']});
const p=await (await b.newContext({viewport:{width:1180,height:820},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/supabase|googleapis|gstatic/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1200);
await p.evaluate(()=>{showTab(3)});await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const ok=v3Init();const gl=v3.gl;return [ok,!!gl,gl&&gl.getParameter(gl.RENDERER),gl&&gl.getContextAttributes().antialias, window.devicePixelRatio, v3.u32, typeof movil==='function'&&movil()]}));
await b.close();})();
