const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const out={};for(const e of ['fe','ox']){pm.esq=e;out[e]=[[50,8],[50,18],[45,12],[25,4],[15,1],[55,null]].map(([fe,feo])=>pmE().clases[pmClase(fe,null,null,null,null,feo)].nom);}
const holes=[];t2.leyBy=new Map();let k=0;for(let i=0;i<12;i++)for(let j=0;j<8;j++){const ck='c'+(k++);const z=i<4?0.14:0.38;holes.push({x:i*6,y:j*6,ck,id:ck});t2.leyBy.set(ck,{fe:52,feo:52*z,hasData:true});}
pm.esq='fe';const R=pmCalcularHoles(holes);out.cl=R.err||R.clases.map(c=>c.c.k+':'+c.polys.length).join(' ');return out;});
console.log(JSON.stringify(r),'ERR',errs);await b.close();})();
