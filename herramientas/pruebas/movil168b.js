const { chromium, devices } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(2500);
await p.evaluate(()=>{document.body.classList.add('cuad-ok');document.querySelectorAll('dialog[open]').forEach(x=>x.close());const d=document.getElementById('dlgSync');if(d)d.hidden=true;appTab('avance');document.getElementById('cad2wrap').classList.add('full');});await p.waitForTimeout(900);
await p.click('#p2Dock .tinta-btn');await p.waitForTimeout(300);console.log('tinta',await p.getAttribute('#p2Dock .tinta-btn','aria-pressed'));
await p.screenshot({path:require('os').tmpdir()+'/movil168b.png'});console.log('ERR',errs);await b.close();})();
