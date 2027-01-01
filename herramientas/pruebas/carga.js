const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{let b;try{b=await chromium.launch();}catch(e){console.log('LAUNCH',e.message.slice(0,300));return;}
const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text().slice(0,200))});
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));
await p.route('http://app.local/pdfjs/**',r=>{const f=require('path').resolve(__dirname,'../..')+new URL(r.request().url()).pathname;fs.existsSync(f)?r.fulfill({path:f}):r.abort();});
await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(2000);
await p.setInputFiles('#cargaFile',process.argv.slice(3));
await p.waitForTimeout(8000);
const lim=await p.evaluate(async()=>((await idbGet("limites"))||[]).map(l=>[l.name,l.closed,l.pts.length,Math.round(polyArea(l.pts)),l.armado||""]));console.log(JSON.stringify(lim));require("fs").writeFileSync("lim.json",JSON.stringify(await p.evaluate(async()=>(await idbGet("limites")).map(l=>({n:l.name,c:l.closed,p:l.pts})))));
await p.screenshot({path:"plano.png"});
const t=await p.evaluate(()=>{const d=[...document.querySelectorAll('dialog[open], .modal, #cargaRes, #cargaLista')].map(x=>x.innerText).join('\n---\n');return d||document.body.innerText.slice(0,1500);});
console.log(t.slice(0,3000));console.log('ERR',errs.slice(0,10));await b.close();})();
