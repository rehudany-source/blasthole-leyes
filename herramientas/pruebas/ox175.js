const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const holes=[];t2.leyBy=new Map();let k=0;
for(let i=0;i<12;i++)for(let j=0;j<8;j++){const ck='c'+(k++);const z=i<4?0.14:i<8?0.25:0.38, fe=i==11&&j<3?12:50;holes.push({x:i*6,y:j*6,ck,id:ck});t2.leyBy.set(ck,{fe,feo:fe*z,hasData:true});}
pm.esq='ox';const R=pmCalcularHoles(holes);if(R.err)return R.err;
return {cl:JSON.stringify(R.clases).slice(0,500),clases:pmE().clases.map(c=>c.nom)};});
console.log(JSON.stringify(r),'ERR',errs);await b.close();})();
