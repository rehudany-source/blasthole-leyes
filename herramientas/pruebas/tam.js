const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1000,height:1100},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
await p.evaluate(()=>showTab(3));await p.waitForTimeout(400);
await p.evaluate(()=>document.getElementById('btnCuad3')?document.getElementById('btnCuad3').click():0);await p.waitForTimeout(600);
const vis=await p.evaluate(()=>!!document.getElementById('cuadCv')&&document.getElementById('cuadCv').offsetParent!==null);console.log('abierto',vis);
await p.click('[data-a=mas]');
await p.selectOption('#cuadTam','A3');await p.selectOption('#cuadOri','h');await p.waitForTimeout(300);
console.log('tam',await p.evaluate(()=>CUAD_TEST.PAG.tam));
await p.screenshot({path:'tamA3h.png'});
await p.selectOption('#cuadTam','A5');await p.selectOption('#cuadOri','v');await p.selectOption('#cuadFondo','g_frente');await p.waitForTimeout(300);await p.screenshot({path:'tamA5g.png'});
// imagen
const png='data:image/png;base64,'+require('child_process').execSync("python3 -c \"import zlib,struct,base64;w,h=64,48;raw=b''.join(b'\\x00'+b'\\xc8\\x50\\x30'*w for _ in range(h));c=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d));print(base64.b64encode(b'\\x89PNG\\r\\n\\x1a\\n'+c(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+c(b'IDAT',zlib.compress(raw))+c(b'IEND',b'')).decode())\"").toString().trim();
await p.evaluate(async s=>{await CUAD_TEST.agregarImagen(s,'t')},png).catch(e=>console.log('sinhook',e.message));
await p.waitForTimeout(500);
const w0=await p.evaluate(()=>CUAD_TEST.PAG.items.filter(i=>i.t==='img').map(i=>Math.round(i.w)));console.log('w0',w0);
for(const a of ['agrandar','achicar','ancho']){ if(await p.$('[data-s='+a+']')){await p.click('[data-s='+a+']');console.log(a,await p.evaluate(()=>CUAD_TEST.PAG.items.filter(i=>i.t==='img').map(i=>Math.round(i.w))));} else console.log('sin botón',a);}
await p.evaluate(()=>document.querySelector('[data-a=pdf]')&&0);
console.log('ERR',errs);await b.close();})();
