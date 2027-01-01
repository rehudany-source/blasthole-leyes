const { chromium } = require('playwright'); const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const ok = (c, m) => console.log((c ? 'OK   ' : 'FALLA') + ' ' + m);
function mockDB() {
  const db = { cuads: new Map(), pags: new Map(), imgs: new Map(), t: Date.parse('2026-12-08T10:00:00Z'), log: [] }; const now = () => new Date(db.t += 7).toISOString();
  db.h = {
    bhl_cuad_pull(b) { const cs = [...db.cuads.values()]; const ps = [...db.pags.values()].filter(p => p.upd > (b.p_since || '') || (p.upd === b.p_since && p.id > (b.p_id || ''))).sort((a, c) => a.upd < c.upd ? -1 : a.upd > c.upd ? 1 : (a.id < c.id ? -1 : 1)); const pg = ps.slice(0, b.p_limit); return { cuads: cs, pags: pg, mas: pg.length === b.p_limit }; },
    bhl_cuad_push_pag(b) { const cur = db.pags.get(b.p_id); if (cur && (b.p_base == null || cur.upd > b.p_base)) return { conflict: true, row: cur }; const upd = now(); db.pags.set(b.p_id, { id: b.p_id, cuad: b.p_cuad, fondo: b.p_fondo, items: b.p_items, del: b.p_del, upd }); return { ok: true, upd }; },
    bhl_cuad_push_cuad(b) { const cur = db.cuads.get(b.p_id); if (cur && (b.p_base == null || cur.upd > b.p_base)) return { conflict: true, row: cur }; const upd = now(); db.cuads.set(b.p_id, { id: b.p_id, nombre: b.p_nombre, pags: b.p_pags, del: b.p_del, upd }); return { ok: true, upd }; },
    bhl_cuad_img_subir(b) { if (!db.imgs.has(b.p_id)) db.imgs.set(b.p_id, b.p_src); return { ok: true }; },
    bhl_cuad_img_bajar(b) { return b.p_ids.filter(i => db.imgs.has(i)).map(i => ({ id: i, src: db.imgs.get(i) })); },
    bhl_cuad_img_existen(b) { return b.p_ids.filter(i => db.imgs.has(i)); }
  }; return db;
}
async function nuevo(b, db, vp, touch) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: !!touch, acceptDownloads: true }); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.route('http://app.local/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
  await p.route(/supabase|googleapis|gstatic/, r => r.abort());
  await p.route(/\/rest\/v1\/rpc\/bhl_cuad_/, async r => { const fn = r.request().url().split('/rpc/')[1].split('?')[0]; const body = JSON.parse(r.request().postData() || '{}'); db.log.push(fn); await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(db.h[fn](body)) }); });
  await p.goto('http://app.local/'); await p.waitForTimeout(1200);
  await p.evaluate(() => { const d = document.getElementById('dlgSync'); if (d) d.hidden = true; });
  return p;
}
const login = p => p.evaluate(() => { sync.session = { access_token: 'a.b.c', refresh_token: 'r', expires_at: 4e9, email: 't@x.com', uid: 'u1' }; });
const ev = (p, tipo, t, x, y, o) => p.evaluate(([tipo, t, x, y, o]) => { const cv = document.getElementById('cuadCv'), r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(t, Object.assign({ pointerId: tipo === 'pen' ? 7 : tipo === 'touch' ? 9 : 1, pointerType: tipo, clientX: r.left + x, clientY: r.top + y, bubbles: true, pressure: 0.5, button: 0, isPrimary: true }, o || {}))); }, [tipo, t, x, y, o]);
const tipos = p => p.evaluate(() => CUAD_TEST.PAG.items.map(i => i.t + (i.k ? ':' + i.k : '')));
(async () => {
  const b = await chromium.launch(); const db = mockDB();
  const A = await nuevo(b, db, { width: 1180, height: 1050 }); await A.evaluate(() => abrirCuaderno()); await A.waitForTimeout(500);
  // --- lápiz con presión
  await ev(A, 'pen', 'pointerdown', 200, 150, { pressure: 0.2 }); for (let i = 1; i < 20; i++) await ev(A, 'pen', 'pointermove', 200 + i * 8, 150 + i * 2, { pressure: 0.2 + i * 0.04 }); await ev(A, 'pen', 'pointerup', 360, 190);
  let s = await A.evaluate(() => { const i = CUAD_TEST.PAG.items.filter(x => x.t === 's'); const l = i[i.length - 1]; return l && [l.pr, l.p.length, l.p[0].length, l.p[10][2]]; }); ok(s && s[0] === true && s[1] > 5 && s[2] === 3, 'lápiz con presión ' + JSON.stringify(s));
  // --- rechazo de palma
  await A.evaluate(() => { CUAD_TEST.S.dedo = true; });
  const n0 = (await tipos(A)).length;
  await ev(A, 'pen', 'pointerdown', 100, 400); await ev(A, 'touch', 'pointerdown', 500, 500, { width: 60, height: 60 }); for (let i = 1; i < 10; i++) await ev(A, 'touch', 'pointermove', 500 + i * 10, 500); await ev(A, 'touch', 'pointerup', 600, 500); await ev(A, 'pen', 'pointerup', 100, 400);
  await ev(A, 'touch', 'pointerdown', 300, 600); for (let i = 1; i < 10; i++) await ev(A, 'touch', 'pointermove', 300 + i * 10, 600); await ev(A, 'touch', 'pointerup', 400, 600);
  const n1 = (await tipos(A)).length; ok(n1 === n0 + 1, 'palma ignorada con el lápiz activo (' + n0 + '→' + n1 + ', el punto del lápiz cuenta 1)');
  await A.waitForTimeout(700); await ev(A, 'touch', 'pointerdown', 300, 650); for (let i = 1; i < 10; i++) await ev(A, 'touch', 'pointermove', 300 + i * 10, 650); await ev(A, 'touch', 'pointerup', 400, 650);
  ok((await tipos(A)).length === n1 + 1, 'el dedo dibuja pasado el lapso (☝ Dedo)'); await A.evaluate(() => { CUAD_TEST.S.dedo = false; });
  // --- texto
  await A.click('[data-t=texto]'); const box = await A.$eval('#cuadCv', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top }; });
  await A.mouse.click(box.x + 400, box.y + 300); await A.waitForTimeout(200); ok(await A.$eval('#cuadTxt', e => !e.hidden), 'el cuadro de texto se abre');
  await A.fill('#cuadTxt', 'Hola mina 14A\nsegunda línea'); await A.click('[data-t=lapiz]'); await A.waitForTimeout(200);
  let tx = await A.evaluate(() => CUAD_TEST.PAG.items.filter(i => i.t === 'txt').map(i => [i.txt, i.h, i.w])); ok(tx.length === 1 && tx[0][0].startsWith('Hola mina'), 'texto guardado ' + JSON.stringify(tx));
  await A.click('[data-t=mover]'); await A.mouse.click(box.x + 420, box.y + 320); await A.waitForTimeout(100); await A.mouse.click(box.x + 420, box.y + 320); await A.waitForTimeout(200);
  ok(await A.$eval('#cuadTxt', e => !e.hidden), 'tocar un texto seleccionado lo edita'); await A.fill('#cuadTxt', 'Texto corregido'); await A.click('[data-t=lapiz]');
  ok((await A.evaluate(() => CUAD_TEST.PAG.items.find(i => i.t === 'txt').txt)) === 'Texto corregido', 'texto editado');
  // --- formas
  for (const [t, x0, y0, x1, y1] of [['flecha', 500, 400, 700, 450], ['rect', 500, 500, 650, 600], ['elipse', 700, 500, 850, 600], ['linea', 500, 650, 800, 700]]) { await A.click('[data-t=linea]'); await A.click(`[data-st=${t}]`); await A.mouse.move(box.x + x0, box.y + y0); await A.mouse.down(); await A.mouse.move(box.x + x1, box.y + y1, { steps: 6 }); await A.mouse.up(); }
  const ts = await tipos(A); ok(['sh:flecha', 'sh:rect', 'sh:elipse', 'sh:linea'].every(k => ts.includes(k)), 'formas ' + ts.join(','));
  // --- lazo, mover, escalar, girar, duplicar, copiar, pegar, borrar, deshacer
  await A.click('[data-t=lazo]'); const pts = [[480, 380], [900, 380], [900, 720], [480, 720]]; await A.mouse.move(box.x + pts[0][0], box.y + pts[0][1]); await A.mouse.down(); for (const p of pts.slice(1)) await A.mouse.move(box.x + p[0], box.y + p[1], { steps: 4 }); await A.mouse.move(box.x + 485, box.y + 385, { steps: 3 }); await A.mouse.up();
  let ns = await A.evaluate(() => CUAD_TEST.S.sel.length); ok(ns === 4, 'lazo selecciona las 4 formas (' + ns + ')');
  const scr = () => A.evaluate(() => { const bb = CUAD_TEST.bbox(CUAD_TEST.S.sel), V = CUAD_TEST.V, r = document.getElementById('cuadCv').getBoundingClientRect(); return { bb, hx: V.ox + (bb.x + bb.w) * V.s, hy: V.oy + (bb.y + bb.h) * V.s, rx: V.ox + (bb.x + bb.w / 2) * V.s, ry: V.oy + (bb.y - 44 / V.s) * V.s, cx: V.ox + (bb.x + bb.w / 2) * V.s, cy: V.oy + (bb.y + bb.h / 2) * V.s }; });
  let g = await scr(); await A.mouse.move(box.x + g.cx, box.y + g.cy); await A.mouse.down(); await A.mouse.move(box.x + g.cx + 40, box.y + g.cy + 30, { steps: 4 }); await A.mouse.up();
  let g2 = await scr(); ok(Math.abs(g2.bb.x - g.bb.x - 40 / (await A.evaluate(() => CUAD_TEST.V.s))) < 2, 'mover la selección');
  g = g2; await A.mouse.move(box.x + g.hx, box.y + g.hy); await A.mouse.down(); await A.mouse.move(box.x + g.hx + 80, box.y + g.hy + 50, { steps: 4 }); await A.mouse.up(); g2 = await scr(); ok(g2.bb.w > g.bb.w * 1.1, 'cambiar tamaño ' + g.bb.w.toFixed(0) + '→' + g2.bb.w.toFixed(0));
  g = g2; await A.mouse.move(box.x + g.rx, box.y + g.ry); await A.mouse.down(); await A.mouse.move(box.x + g.rx + 120, box.y + g.ry + 60, { steps: 5 }); await A.mouse.up(); const rot = await A.evaluate(() => CUAD_TEST.S.sel.filter(i => i.rot).length); ok(rot >= 1, 'girar (' + rot + ' con rotación)');
  await A.screenshot({ path: 'c156a.png' });
  const nAntes = (await tipos(A)).length; await A.click('[data-s=dup]'); ok((await tipos(A)).length === nAntes + 4, 'duplicar'); await A.click('[data-a=deshacer]'); ok((await tipos(A)).length === nAntes, 'deshacer duplicar');
  await A.click('[data-t=lazo]'); await A.mouse.move(box.x + 20, box.y + 340); await A.mouse.down(); for (const p of [[1150, 340], [1150, 900], [20, 900], [25, 345]]) await A.mouse.move(box.x + p[0], box.y + p[1], { steps: 4 }); await A.mouse.up(); ok((await A.evaluate(() => CUAD_TEST.S.sel.length)) >= 4, 'lazo grande vuelve a seleccionar');
  await A.click('[data-s=copiar]'); ok(await A.$eval('[data-a=pegar]', e => !e.hidden), 'aparece Pegar'); await A.click('[data-a=nuevaP]'); await A.waitForTimeout(300); await A.click('[data-a=pegar]'); ok((await tipos(A)).length === (await A.evaluate(() => CUAD_TEST.clip.length)), 'pegar en otra página');
  await A.click('[data-s=borrar]'); ok((await tipos(A)).length === 0, 'eliminar selección');
  // --- foto + plantillas
  const png = (() => { const zlib = require('zlib'), W = 64, H = 48, raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * (W * 3 + 1) + 1 + x * 3; raw[o] = x * 4; raw[o + 1] = y * 5; raw[o + 2] = 120; } const crc = (b) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let r = 0xffffffff; for (const x of b) r = t[(r ^ x) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; }; const ch = (ty, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(ty), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }; const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))]); })(); await A.setInputFiles('#cuadFoto', { name: 'f.png', mimeType: 'image/png', buffer: png }); await A.waitForTimeout(500);
  ok((await tipos(A)).includes('img'), 'foto insertada desde la cámara/galería');
  ok(await A.evaluate(() => CUAD_TEST.S.tool === 'lazo' && CUAD_TEST.S.sel.length === 1 && CUAD_TEST.S.sel[0].t === 'img'), 'al insertar la imagen queda seleccionada y aparecen sus opciones');
  ok(await A.$eval('[data-s=rotar]', e => !!e.offsetParent), 'opciones de imagen visibles (girar 90°, frente, fondo, pie)');
  await A.click('[data-s=rotar]'); ok(Math.abs((await A.evaluate(() => CUAD_TEST.S.sel[0].rot)) - Math.PI / 2) < 1e-6, 'girar 90°');
  A.once('dialog', d => d.accept('Pie de prueba')); await A.click('[data-s=pie]'); ok((await A.evaluate(() => CUAD_TEST.S.sel[0].cap)) === 'Pie de prueba', 'pie de foto');
  await A.click('[data-s=copiar]'); await A.click('[data-s=cortar]'); ok(!(await tipos(A)).includes('img'), 'cortar quita la imagen'); await A.click('[data-a=pegar]'); ok((await tipos(A)).includes('img'), 'pegar la devuelve');
  await A.click('[data-a=deshacer]'); await A.click('[data-a=rehacer]'); ok((await tipos(A)).includes('img'), 'deshacer y rehacer');
  await A.click('[data-t=borra]'); ok(await A.$eval('[data-er="40"]', e => !!e.offsetParent), 'borrador: tamaños'); await A.click('[data-er="40"]'); ok((await A.evaluate(() => CUAD_TEST.S.er)) === 40, 'tamaño del borrador');
  await A.click('[data-t=texto]'); ok(await A.$eval('[data-ts]', e => !!e.offsetParent), 'texto: tamaño, negrita, cursiva'); await A.click('[data-sty=b]'); ok(await A.evaluate(() => CUAD_TEST.S.tb), 'negrita activada'); await A.click('[data-sty=b]');
  await A.click('[data-t=lapiz]'); ok(await A.$eval('[data-st=resal]', e => !!e.offsetParent), 'pluma: lápiz/resaltador, grosor, colores'); await A.selectOption('#cuadFondo', 'cuad').catch(() => {});
  await A.click('[data-t=imagen]'); ok(await A.$eval('[data-a=galeria]', e => !!e.offsetParent), 'imagen: foto, galería, plano, 3D');
  await A.screenshot({ path: 'c157_img.png' });
  await A.click('[data-a=mas]');
  for (const f of ['mili', 'iso', 'cornell', 'g_obs', 'g_mues', 'g_sond', 'g_frente', 'g_insp']) { await A.selectOption('#cuadFondo', f); await A.waitForTimeout(80); await A.click('[data-a=mas]');  if (f === 'g_obs' || f === 'g_sond' || f === 'g_frente') { await A.screenshot({ path: 'c156_' + f + '.png' }); } if (f !== 'g_insp') { await A.click('[data-a=nuevaP]'); await A.click('[data-a=mas]'); } }
  const [dl] = await Promise.all([A.waitForEvent('download', { timeout: 20000 }), (async()=>{await A.click('[data-a=pdf]');await A.click('[data-a=pdfT]')})()]); await dl.saveAs('c156.pdf'); ok(fs.statSync('c156.pdf').size > 10000, 'PDF con plantillas ' + fs.statSync('c156.pdf').size);
  ok(A.errs.length === 0, 'sin errores de JS en A ' + JSON.stringify(A.errs));
  // --- sincronización entre dos equipos
  await login(A); await A.click('[data-a=nube]'); await A.waitForTimeout(2500);
  console.log('estado nube A:', await A.$eval('#cuadNube', e => e.textContent + ' ' + e.title), await A.$eval('#cuadMsg', e => e.textContent)); ok(db.pags.size >= 8 && db.cuads.size === 1, 'A subió páginas ' + db.pags.size + ' y cuadernos ' + db.cuads.size); ok(db.imgs.size === 1, 'imagen subida aparte');
  const B = await nuevo(b, db, { width: 820, height: 1180 }, true); await login(B); await B.evaluate(() => abrirCuaderno()); await B.waitForTimeout(3500);
  const bi = await B.evaluate(() => ({ cuads: CUAD_TEST.IDX.cuads.map(c => [c.nombre, c.pags.length]), pag: CUAD_TEST.PAG && CUAD_TEST.PAG.items.length })); ok(bi.cuads.length === 1 && bi.cuads[0][1] === db.cuads.get([...db.cuads.keys()][0]).pags.length, 'B recibió el cuaderno de A sin duplicar el vacío ' + JSON.stringify(bi));
  const iconos = await B.evaluate(async () => { const out = []; for (const id of CUAD_TEST.IDX.cuads[0].pags) { const p = await idbGet('cuad-p:' + id); out.push(p.items.map(i => i.t + (i.t === 'img' ? (i.src ? ':src' : ':SINSRC') : '')).join(',')); } return out; }); console.log('páginas de B:', iconos.join(' | '));
  ok(iconos.some(x => x.includes('img:src')), 'B bajó la imagen');
  // edición en B → A
  await B.evaluate(() => { document.querySelector('[data-t=lapiz]').click(); });
  const cb = await B.$eval('#cuadCv', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top }; });
  await B.mouse.move(cb.x + 200, cb.y + 200); await B.mouse.down(); await B.mouse.move(cb.x + 400, cb.y + 260, { steps: 6 }); await B.mouse.up(); await B.click('[data-a=nube]'); await B.waitForTimeout(2000);
  await A.click('[data-a=nube]'); await A.waitForTimeout(2500);
  const pid = await B.evaluate(() => CUAD_TEST.PAG.id); const enA = await A.evaluate(async id => { const p = await idbGet('cuad-p:' + id); return p ? p.items.length : -1; }, pid); const enB = await B.evaluate(() => CUAD_TEST.PAG.items.length); ok(enA === enB && enB > 0, 'el trazo de B llegó a A (' + enA + '/' + enB + ')');
  // conflicto: ambos editan la misma página
  await A.evaluate(id => abrirCuaderno(), 0); await A.waitForTimeout(300);
  for (let i = 0; i < 9; i++) { await A.click('[data-a=ant]'); await A.waitForTimeout(120); }
  const ca = await A.$eval('#cuadCv', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top }; });
  const pagA = await A.evaluate(() => CUAD_TEST.PAG.id); const pagB = await B.evaluate(() => CUAD_TEST.PAG.id);
  console.log('páginas abiertas', pagA === pagB ? 'misma' : 'distinta');
  await A.click('[data-t=lapiz]'); await A.mouse.move(ca.x + 300, ca.y + 400); await A.mouse.down(); await A.mouse.move(ca.x + 500, ca.y + 420, { steps: 5 }); await A.mouse.up();
  await B.mouse.move(cb.x + 300, cb.y + 500); await B.mouse.down(); await B.mouse.move(cb.x + 500, cb.y + 520, { steps: 5 }); await B.mouse.up();
  await A.click('[data-a=nube]'); await A.waitForTimeout(2000); await B.click('[data-a=nube]'); await B.waitForTimeout(3000);
  const confB = await B.evaluate(() => CUAD_TEST.IDX.cuads[0].pags.length); const msgB = await B.$eval('#cuadMsg', e => e.textContent); console.log('B tras conflicto: páginas', confB, 'msg:', msgB);
  const pagsServ = db.pags.size; ok(pagsServ >= 10, 'conflicto conserva ambas versiones (servidor tiene ' + pagsServ + ' páginas)');
  await A.screenshot({ path: 'c156b.png' }); await B.screenshot({ path: 'c156c.png' });
  ok(A.errs.length === 0 && B.errs.length === 0, 'sin errores de JS ' + JSON.stringify([A.errs, B.errs])); console.log('llamadas', JSON.stringify(db.log.reduce((m, f) => (m[f] = (m[f] || 0) + 1, m), {})));
  await b.close();
})();
