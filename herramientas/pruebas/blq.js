const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));
await p.route('http://app.local/pdfjs/**',r=>r.abort());await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(2000);
await p.setInputFiles('#cargaFile',process.argv.slice(3));await p.waitForTimeout(8000);
const r=await p.evaluate(async()=>{try{
 const out={projs:(t2.projs||[]).map(x=>x.name),holes:(t2.holes||[]).length};
 if(!out.holes){ if(typeof showTab==='function') showTab(1); await new Promise(r=>setTimeout(r,500)); out.holes2=(t2.holes||[]).length; out.projs2=(t2.projs||[]).map(x=>x.name);}
 const H=t2.holes||[];if(H.length){const xs=H.map(h=>h.x),ys=H.map(h=>h.y),x0=Math.min(...xs)-5,x1=Math.max(...xs)+5,y0=Math.min(...ys)-5,y1=Math.max(...ys)+5;
  t2.shapes=[{pts:[{x:x0,y:y0},{x:x1,y:y0},{x:x1,y:y1},{x:x0,y:y1}]}];selectFromShapes();computeT2();out.bloques=t2.result&&t2.result.bloques;out.n=t2.result&&t2.result.n;out.notes=[...document.querySelectorAll('#t2Msg, .t2notes, #t2Notas')].map(e=>e.innerText).join('|').slice(0,300);}
 return out;}catch(e){return 'EXC '+e.message}});
console.log(JSON.stringify(r));console.log('ERR',errs.slice(0,5));await b.close();})();
