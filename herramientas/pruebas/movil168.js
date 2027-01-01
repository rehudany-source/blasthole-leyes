const { chromium, devices } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:2});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(2500);
await p.evaluate(()=>{document.body.classList.add('cuad-ok');const d=document.getElementById('dlgSync');if(d)d.hidden=true;document.querySelectorAll('dialog[open]').forEach(x=>x.close());try{appTab('avance')}catch(e){}});await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const w=document.getElementById('cad2wrap');return {compact:w.classList.contains('p2compact'),w:w.clientWidth,btns:[...document.querySelectorAll('#p2Dock>button')].map(b=>{const r=b.getBoundingClientRect();return b.dataset.ic+' '+Math.round(r.x)+','+Math.round(r.y)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' '+getComputedStyle(b).display})}});
console.log(JSON.stringify(r));await (await p.$('#cad2wrap')).screenshot({path:require('os').tmpdir()+'/movil168.png'});
await p.setViewportSize({width:1280,height:900});await p.waitForTimeout(600);console.log('desk',await p.evaluate(()=>document.getElementById('cad2wrap').classList.contains('p2compact')));
console.log('ERR',errs);await b.close();})();
