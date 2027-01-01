const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const holes=[];t2.leyBy=new Map();let k=0;const sup=[];
for(let i=0;i<12;i++)for(let j=0;j<8;j++){const ck='c'+(k++);holes.push({x:i*6,y:j*6,ck,id:ck});t2.leyBy.set(ck,{fe:52,sfe:0.1,feo:18,hasData:true});if(i<8)sup.push({x:i*6+1,y:j*6+1,id:'s'+k,l:{fe:35,sfe:1.6,feo:18}});}
const run=()=>{const R=pmCalcularHoles(holes);return R.err||R.clases.map(c=>c.c.k+':'+Math.round(c.polys.reduce((s,q)=>s+q.n,0))).join(' ')};
pm.esq='m';t2.supData={holes:sup,projs:[],errs:[],niveles:[]};
pmOpcGuardar(Object.assign(pmOpc(),{fuente:'insitu'}));const a=run();
pmOpcGuardar(Object.assign(pmOpc(),{fuente:'sup'}));const b2=run();
t2.supData=null;const c=run();return {insitu:a,proy:b2,sinSup:c};});
console.log(JSON.stringify(r),'ERR',errs);await b.close();})();
