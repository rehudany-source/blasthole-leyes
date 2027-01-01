const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const sq=(x,y,w,h)=>[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];
 t2.lims=[{name:'626_014_C',closed:true,pts:sq(0,0,100,100)},{name:'626_014_D',closed:true,pts:sq(100,0,100,100)}].map(l=>Object.assign(l,{bb:bboxOf(l.pts)}));
 const r=JSON.parse(JSON.stringify(t2.result||{}));
 const fields=Object.fromEntries(AVG_FIELDS.map(F=>[F.k,{mean:45,n:3}]));
 t2.avs=[{id:'A1',fecha:'2026-12-09',nombre:'',projectNames:['5-658-46'],projectIds:['x'],polys:[sq(20,20,120,60)],result:{n:15,nEst:0,keys:[],projectNames:['5-658-46'],fields,tonnage:10000,groups:null}}];
 t2.projs=[{id:'x',name:'5-658-46',holes:[]}];try{renderHistory();}catch(e){return 'EXC '+e.message}
 return [...document.querySelectorAll('td.pj, .pj')].map(e=>e.innerText.replace(/\n/g,' / '));}));
console.log('ERR',errs);await b.close();})();
