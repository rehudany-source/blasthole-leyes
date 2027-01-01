const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(x=>x.close());showTab(2);
 const mk=(id,name,ox)=>({id,name,holes:Array.from({length:30},(_,i)=>({key:'k'+i,id:String(i),x:ox+(i%6)*6,y:8320000+Math.floor(i/6)*6,z:600}))});
 t2.projs=[mk('p1','S26-5-658-49',486000),mk('p2','S26-5-658-50',486300)];t2.holes=[];t2.projs.forEach(q=>q.holes.forEach(h=>t2.holes.push({ck:q.id+'|'+h.key,key:h.key,id:h.id,x:h.x,y:h.y,pid:q.id,pname:q.name})));
 pv.fit&&pv.fit();});
await p.waitForTimeout(500);
await p.evaluate(()=>{ // vista que cubra ambos
 imprimirVista({x0:485990,x1:486340,y0:8319990,y1:8320040});});
await p.waitForTimeout(800);
const opts=await p.evaluate(()=>[...document.querySelectorAll('#pvProy option')].map(o=>o.textContent).join('|')+' hidden='+document.getElementById('pvProy').hidden+' sub='+window.PRINT_AV.subtitle);
console.log(opts);
await p.selectOption('#pvProy','p2');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>document.getElementById('pvProy').value+' '+window.PRINT_AV.subtitle));
await p.screenshot({path:require('os').tmpdir()+'/cp177.png'});
await p.selectOption('#pvProy','');await p.waitForTimeout(500);console.log(await p.evaluate(()=>window.PRINT_AV.subtitle));
console.log('ERR',errs);await b.close();})();
