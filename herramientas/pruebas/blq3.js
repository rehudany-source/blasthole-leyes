const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const sq=(x,y,w,h)=>[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];
 t2.lims=[{name:'626_014_C',closed:true,pts:sq(0,0,100,100)},{name:'626_014_D',closed:true,pts:sq(100,0,100,100)},{name:'626_015_A',closed:true,pts:sq(0,200,50,50)}].map(l=>Object.assign(l,{bb:bboxOf(l.pts)}));
 t2.holeBy=new Map([['h1',{x:50,y:50}],['h2',{x:150,y:50}]]);
 return [bloquesPoly([sq(20,20,120,60)],['h1','h2']), bloquesPoly([sq(300,300,10,10)],[]), bloquesPoly([sq(60,10,80,80)],[])];}));
console.log('ERR',errs);await b.close();})();
