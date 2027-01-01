const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1500);
const v=()=>p.evaluate(()=>['tabBtn4','btnCuad2','btnCuad3'].map(i=>{const e=document.getElementById(i);return i+':'+(e?getComputedStyle(e).display:'-')}).join(' '));
console.log('sin admin',await v());
await p.evaluate(()=>document.body.classList.add('cuad-ok'));console.log('admin',await v());
console.log('ERR',errs);await b.close();})();
