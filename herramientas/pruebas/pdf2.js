const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1000,height:1100},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>console.log('C',m.text().slice(0,150)));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__sv=[];const o=URL.createObjectURL;URL.createObjectURL=b=>{__sv.push(b.size);return o.call(URL,b)}});
await p.evaluate(()=>showTab(3));await p.waitForTimeout(400);
await p.evaluate(()=>document.getElementById('btnCuad3').click());await p.waitForTimeout(600);
await p.evaluate(()=>[...document.querySelectorAll('#cuadBar button')].find(b=>/Página/.test(b.textContent)&&!/◀/.test(b.textContent)).click());await p.waitForTimeout(600);
for(const a of ['pdf1','pdfT']){await p.click('[data-a=pdf]');console.log('vis',await p.evaluate(()=>[!document.getElementById('cuadPdf').hidden,document.getElementById('cuadMas').hidden]));await p.click('[data-a='+a+']',{timeout:3000}).catch(e=>console.log('noclick'));await p.waitForTimeout(4000);console.log(a,await p.evaluate(()=>[JSON.stringify(__sv),document.getElementById('cuadMsg').textContent]));}
console.log('ERR',errs);await b.close();})();
