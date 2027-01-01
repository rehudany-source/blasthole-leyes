const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle','--enable-webgl']});
const p=await (await b.newContext({viewport:{width:1180,height:820},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.local/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(process.argv[2],'utf8')}));await p.route(/supabase|googleapis|gstatic/,r=>r.abort());
await p.goto('http://app.local/');await p.waitForTimeout(1200);
await p.evaluate(()=>{showTab(3)});await p.waitForTimeout(500);
console.log(await p.evaluate(async()=>{v3Init();const gl=v3.gl;
 // malla sintética 1000x1000 con el mismo código de LOD no accesible; se prueba el pintado liviano/completo
 const n=700,P=[],C=[],N=[];for(let b=0;b<n;b++)for(let a=0;a<n;a++){P.push(a*2-n,b*2-n,Math.sin(a/20)*Math.cos(b/20)*30);C.push(.6,.5,.4);N.push(0,0,1);}
 const I=[],L=[];for(let b=0;b<n-1;b++)for(let a=0;a<n-1;a++){const k=b*n+a;I.push(k,k+1,k+n,k+1,k+n+1,k+n);}
 const s=3;for(let b=0;b+s<n;b+=s)for(let a=0;a+s<n;a+=s){const k=b*n+a;L.push(k,k+s,k+n*s,k+s,k+s+n*s,k+n*s);}
 v3.buf.ter=v3Malla(P,C,N,I);const U=new Uint32Array(L),bf=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,U,gl.STATIC_DRAW);v3.buf.ter.il=bf;v3.buf.ter.nil=U.length;
 v3.span=1400;v3.cam.dist=2000;v3.org=[0,0,0];v3.built='x';
 const t=(mov)=>{v3.mov=mov;const t0=performance.now();for(let i=0;i<10;i++){v3.cam.yaw+=.1;v3Pintar();}gl.finish();const px=new Uint8Array(4);gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return (performance.now()-t0)/10;};
 return {full:t(false),lod:t(true),aa:gl.getContextAttributes().antialias,pdb:gl.getContextAttributes().preserveDrawingBuffer};}));
console.log('ERR',errs);await b.close();})();
