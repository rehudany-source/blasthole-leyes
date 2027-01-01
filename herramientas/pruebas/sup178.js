const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const holes=[];t2.leyBy=new Map();let k=0;const sup=[];
for(let i=0;i<12;i++)for(let j=0;j<8;j++){const ck='c'+(k++);holes.push({x:i*6,y:j*6,ck,id:ck});t2.leyBy.set(ck,{fe:52,feo:18,hasData:true});sup.push({x:i*6+1,y:j*6+1,id:'s'+k,l:{fe:50,sfe:i<6?0.2:1.6,feo:18}});}
pm.esq='m';t2.supData=null;const A=pmCalcularHoles(holes);const a=A.err||A.clases.map(c=>c.c.k+':'+c.polys.length).join(' ');
t2.supData={holes:sup,projs:[],errs:[],niveles:[]};const B=pmCalcularHoles(holes);return {sinSup:a,conSup:B.err||B.clases.map(c=>c.c.k+':'+c.polys.length).join(' '),n:pm.nSup};});
console.log(JSON.stringify(r),'ERR',errs);await b.close();})();
