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
  const A = await nuevo(b, db, { width: 1180, height: 1050 }); await login(A); await A.evaluate(() => abrirCuaderno()); await A.waitForTimeout(400);
  await ev(A,'mouse','pointerdown',200,200); await ev(A,'mouse','pointermove',300,260); await ev(A,'mouse','pointerup',300,260);
  await A.evaluate(() => CUAD_TEST.sincronizar()); await A.waitForTimeout(1500);
  // B escribe ANTES de iniciar sesión (su propio «Mi cuaderno»), luego sincroniza
  const B = await nuevo(b, db, { width: 1180, height: 1050 }); await B.evaluate(() => abrirCuaderno()); await B.waitForTimeout(400);
  await ev(B,'mouse','pointerdown',200,400); await ev(B,'mouse','pointermove',350,420); await ev(B,'mouse','pointerup',350,420);
  await login(B); await B.evaluate(() => CUAD_TEST.sincronizar()); await B.waitForTimeout(2500);
  await A.evaluate(() => CUAD_TEST.sincronizar()); await A.waitForTimeout(2500);
  const st = p => p.evaluate(() => CUAD_TEST.IDX.cuads.map(c => c.nombre + ':' + c.pags.length));
  console.log('A', await st(A), 'B', await st(B), 'nube', [...db.cuads.values()].map(c => c.nombre + ':' + c.pags.length + (c.del ? ':del' : '')));
  ok(JSON.stringify(await st(A)) === '["Mi cuaderno:2"]' && JSON.stringify(await st(B)) === '["Mi cuaderno:2"]', 'un solo cuaderno con las 2 hojas en ambos equipos');
  db.pags.set('px9', { id: 'px9', cuad: 'cx9', fondo: 'cuad', items: [], del: false, upd: new Date(db.t += 7).toISOString() });
  db.cuads.set('cx9', { id: 'cx9', nombre: 'Mi cuaderno', pags: ['px9'], del: false, upd: new Date(db.t += 7).toISOString() });
  await A.evaluate(() => CUAD_TEST.sincronizar()); await A.waitForTimeout(2500); await B.evaluate(() => CUAD_TEST.sincronizar()); await B.waitForTimeout(2500);
  console.log('2) A', await st(A), 'B', await st(B), 'nube', [...db.cuads.values()].map(c => c.nombre + ':' + c.pags.length + (c.del ? ':del' : '')));
  console.log('ERR', A.errs, B.errs); await b.close();
})();
