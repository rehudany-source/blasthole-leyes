const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{
 // copia vieja con 3 taladros con ley (uno erróneo), base nueva con 2
 const pr={id:'tp1',name:'S26-5-658-49',fileName:'x.csv',holes:[{key:'1',id:'1',x:0,y:0},{key:'2',id:'2',x:5,y:0},{key:'3',id:'3',x:10,y:0}],leyesBase:[{key:'1',hasData:true,fe:50},{key:'2',hasData:true,fe:50},{key:'3',hasData:true,fe:99}],leyesBaseFecha:'2026-12-01T00:00:00Z',savedAt:'x'};
 await dbSave('projects',pr);await loadLibrary();
 state.base={projects:new Map(),nRows:2};state.baseSaved=new Date().toISOString();
 const orig=leyesDesdeBase0;window.leyesDesdeBase0=()=>({leyes:[{key:'1',hasData:true,fe:51},{key:'2',hasData:true,fe:52}],src:'base nueva'});
 leyesDesdeBase=p=>window.leyesDesdeBase0(p);
 await refrescarCopias();const q=lib.projects.find(x=>x.id==='tp1');return {n:q.leyesBase.length,fe:q.leyesBase.map(l=>l.fe),src:leyesForProject(q).src};});
console.log(JSON.stringify(r),'ERR',errs);await b.close();})();
