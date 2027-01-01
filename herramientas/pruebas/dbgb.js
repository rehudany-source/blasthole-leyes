const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:820,height:1180},hasTouch:true})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('framenavigated',f=>console.log('NAV',f.url()));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/supabase|googleapis|gstatic/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1200);
await p.evaluate(()=>{sync.session={access_token:'a.b.c',refresh_token:'r',expires_at:4e9,email:'t@x.com',uid:'u1'}});
const r=await p.evaluate(async()=>{try{await abrirCuaderno();return 'ok '+!!CUAD_TEST.IDX}catch(e){return 'EXC '+e.message}});console.log(r);
await p.waitForTimeout(4500);console.log(await p.evaluate(()=>[!!CUAD_TEST.IDX,document.getElementById('cuadDlg').hidden,typeof abrirCuaderno]));await b.close();})();
