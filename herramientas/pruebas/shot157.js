const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();
for (const [nombre,vp,touch] of [['ipad',{width:1180,height:820},true],['cel',{width:390,height:844},true]]){
const p=await (await b.newContext({viewport:vp,hasTouch:touch,isMobile:nombre==='cel',deviceScaleFactor:nombre==='cel'?2:1})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/supabase|googleapis|gstatic/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1200);await p.evaluate(()=>abrirCuaderno());await p.waitForTimeout(500);
await p.screenshot({path:`s157_${nombre}_pluma.png`});
await p.click('[data-t=texto]');await p.screenshot({path:`s157_${nombre}_texto.png`});
await p.click('[data-t=borra]');await p.screenshot({path:`s157_${nombre}_borra.png`});
await p.click('[data-a=mas]');await p.screenshot({path:`s157_${nombre}_mas.png`});}
await b.close();})();
