const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{
 const holes=[{id:'1',x:1,y:2},{id:'2',x:3,y:4}];
 const mk=(id,f,n,mod)=>({id,name:'5-730-'+id,holes,leyesBase:Array.from({length:n},()=>({hasData:true})),leyesBaseFecha:f,_mod:mod});
 // proyecto igual salvo copia de leyes (nube con más leyes), y uno distinto de verdad
 const L1=mk('62','2026-12-08',3,100), R1=Object.assign(mk('62','2026-12-10',5,200)); const ordenR={}; Object.keys(R1).reverse().forEach(k=>ordenR[k]=R1[k]);
 const L2=mk('65','2026-12-08',3,300), R2=Object.assign(mk('65','2026-12-10',3,200),{holes:[holes[0]]});
 await dbPut('projects',Object.assign({},L1,{_conflicto:true,_dirty:true})); await dbPut('projects',Object.assign({},L2,{_conflicto:true,_dirty:true}));
 await idbSet('bhl-conflictos',[{store:'projects',id:'62',nombre:'a',local:L1,remoto:ordenR},{store:'projects',id:'65',nombre:'b',local:L2,remoto:R2}]);
 await pintarConflictos(); const q1=(await leerConflictos()).map(c=>c.id); const p62=(await dbAll('projects')).find(x=>x.id==='62');
 document.getElementById('confTodos').click(); await new Promise(r=>setTimeout(r,800));
 const p65=(await dbAll('projects')).find(x=>x.id==='65');
 return {quedan:q1, p62leyes:p62.leyesBase.length, p62dirty:p62._dirty, tras:(await leerConflictos()).length, p65holes:p65.holes.length, p65dirty:p65._dirty};});
console.log(r,'ERR',errs);await b.close();})();
