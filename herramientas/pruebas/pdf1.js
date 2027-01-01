const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1000,height:1100},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
await p.evaluate(()=>showTab(3));await p.waitForTimeout(400);
await p.evaluate(()=>document.getElementById('btnCuad3').click());await p.waitForTimeout(600);
await p.click('[data-a=nuevaPag]').catch(()=>{});await p.evaluate(()=>[...document.querySelectorAll('#cuadBar button')].find(b=>/Página/.test(b.textContent)&&!/◀/.test(b.textContent)).click());await p.waitForTimeout(600);
console.log('pags',await p.evaluate(()=>CUAD_TEST.IDX.cuads[0].pags.length));
for(const a of ['pdf1','pdfT']){await p.click('[data-a=pdf]');console.log('pop visible',await p.evaluate(()=>!document.getElementById('cuadPdf').hidden));
 const dl=p.waitForEvent('download',{timeout:15000}).catch(()=>null);await p.click('[data-a='+a+']');const d=await dl;
 if(d){const f='/tmp/o_'+a+'.pdf';await d.saveAs(f);const t=fs.readFileSync(f,'latin1');console.log(a,d.suggestedFilename(),'paginas',(t.match(/\/Type \/Page /g)||[]).length);}else console.log(a,'sin descarga');await p.waitForTimeout(500);}
console.log('ERR',errs);await b.close();})();
