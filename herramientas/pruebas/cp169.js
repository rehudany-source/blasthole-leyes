const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{const sq=(x)=>[{x,y:0},{x:x+10,y:0},{x:x+10,y:10},{x,y:10}];
await idbSet('limites',[{id:'a',file:'S26-14A-626-019_C.dxf',layer:'S26-14A-626-019_C',pts:sq(0),closed:true},{id:'b',file:'S26-14A-626-019_P.csv',layer:'BLOQUES 14A-626-019',name:'A',pts:sq(1),closed:true},{id:'d',file:'S26-14A-626-19_AVANCE.dxf',layer:'POLIGONO',pts:sq(2),closed:true},{id:'e',file:'S26-14A-626-21.dxf',layer:'LIMITE_ROTURA',pts:sq(50),closed:true},{id:'f',file:'S26-14A-626-021_P.csv',layer:'BLOQUES 14A-626-021',name:'A',pts:sq(50),closed:true},{id:'c',file:'S26-14A-626-021_C.dxf',layer:'S26-14A-626-021_C',pts:sq(50),closed:true}]);
await loadLimits(); return {files:t2.lims.map(l=>l.file),oc:t2.limCOcult};});
console.log(r,'ERR',errs);await b.close();})();
