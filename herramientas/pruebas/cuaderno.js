// ===== V154: Cuaderno (pizarra tipo GoodNotes): cuadernos con páginas, lápiz, resaltador, borrador, pantallazo del plano y del 3D, PDF =====
(() => {
  const PW = 1240, PH = 1754; // hoja A4 (150 ppp)
  const COLS = ['#1d1d1f', '#1f5fd1', '#d62d2d', '#1f9d55', '#e8a200'], ANCH = [2.5, 5, 10];
  const st = document.createElement('style');
  st.textContent = `#cuadDlg{position:fixed;inset:0;z-index:80;background:#2b2f33;display:flex;flex-direction:column;-webkit-user-select:none;user-select:none}
#cuadDlg[hidden]{display:none}
#cuadBar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:calc(6px + env(safe-area-inset-top,0px)) calc(8px + env(safe-area-inset-right,0px)) 6px calc(8px + env(safe-area-inset-left,0px));background:#1c1f22;color:#eef0f2;font:600 .85rem system-ui,sans-serif;border-bottom:1px solid #3a4046}
body.esipad #cuadBar{padding-top:calc(50px + env(safe-area-inset-top,0px))}
#cuadBar button,#cuadBar select{min-height:38px;padding:5px 10px;border-radius:9px;border:1px solid #4a535b;background:#2a3138;color:#fff;font:600 .85rem system-ui,sans-serif;touch-action:manipulation}
#cuadBar button[aria-pressed=true]{background:#ffd60a;color:#1a1500;border-color:#ffd60a}
#cuadBar .cu-g{display:flex;gap:4px;align-items:center;padding:0 4px;border-left:1px solid #3a4046}
#cuadBar .cu-c{width:30px;min-height:30px!important;height:30px;padding:0!important;border-radius:50%!important}
#cuadBar .cu-c[aria-pressed=true]{outline:3px solid #ffd60a;outline-offset:1px;background:inherit}
#cuadBar .cu-w i{display:block;background:#fff;border-radius:50%}
#cuadBar .cu-pag{min-width:54px;text-align:center}
#cuadBar select{max-width:190px}
#cuadMsg{color:#9fd3a8;font-weight:600;padding:0 4px}
#cuadCv{flex:1;min-height:0;width:100%;touch-action:none;display:block;cursor:crosshair}`;
  document.head.appendChild(st);
  const dlg = document.createElement('div'); dlg.id = 'cuadDlg'; dlg.hidden = true;
  dlg.innerHTML = `<div id="cuadBar">
<button type="button" data-a="cerrar">✕ Cerrar</button>
<select id="cuadSel" aria-label="Cuaderno"></select><button type="button" data-a="nuevoC" title="Nuevo cuaderno">＋ Cuaderno</button><button type="button" data-a="renC" title="Cambiar nombre">✎</button>
<span class="cu-g"><button type="button" data-a="ant" aria-label="Página anterior">◀</button><span class="cu-pag" id="cuadPag">1/1</span><button type="button" data-a="sig" aria-label="Página siguiente">▶</button><button type="button" data-a="nuevaP">＋ Página</button><button type="button" data-a="borrP" title="Borrar página">🗑</button>
<select id="cuadFondo" aria-label="Fondo de la página"><option value="blanco">Blanco</option><option value="cuad">Cuadrícula</option><option value="lineas">Líneas</option><option value="puntos">Puntos</option></select></span>
<span class="cu-g"><button type="button" data-t="lapiz">✏️ Lápiz</button><button type="button" data-t="resal">🖍 Resaltador</button><button type="button" data-t="borra">🧽 Borrador</button><button type="button" data-t="mover">✋ Mover</button></span>
<span class="cu-g">${COLS.map(c => `<button type="button" class="cu-c" data-c="${c}" style="background:${c}" aria-label="color"></button>`).join('')}</span>
<span class="cu-g">${ANCH.map(w => `<button type="button" class="cu-w" data-w="${w}" aria-label="grosor"><i style="width:${w + 4}px;height:${w + 4}px"></i></button>`).join('')}</span>
<span class="cu-g"><button type="button" data-a="deshacer" title="Deshacer">↩</button><button type="button" data-a="dedo" title="Dibujar con el dedo">☝ Dedo</button><button type="button" data-a="quitarImg" hidden>🗑 Imagen</button></span>
<span class="cu-g"><button type="button" data-a="capPlano" title="Pegar lo que se ve en el plano">📸 Plano</button><button type="button" data-a="cap3d" title="Pegar lo que se ve en el 3D">📸 3D</button><button type="button" data-a="pdf">📄 PDF</button></span>
<span id="cuadMsg"></span></div><canvas id="cuadCv"></canvas>`;
  document.body.appendChild(dlg);
  const q = s => dlg.querySelector(s), cv = q('#cuadCv'), bar = q('#cuadBar'), msg = q('#cuadMsg');
  const aviso = (t, ms) => { msg.textContent = t; clearTimeout(aviso.t); if (t) aviso.t = setTimeout(() => { msg.textContent = ''; }, ms || 3500); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ---------- datos (en este equipo) ----------
  let IDX = null, PAG = null, hist = [];
  const S = { tool: 'lapiz', col: COLS[0], w: ANCH[1], dedo: false, sel: null };
  try { Object.assign(S, JSON.parse(localStorage.getItem('bhl-cuad-pref') || '{}')); } catch (e) {}
  const guardaPref = () => { try { localStorage.setItem('bhl-cuad-pref', JSON.stringify({ tool: S.tool === 'mover' ? 'lapiz' : S.tool, col: S.col, w: S.w, dedo: S.dedo })); } catch (e) {} };
  const cuadAct = () => IDX.cuads.find(c => c.id === IDX.act) || IDX.cuads[0];
  async function cargarIdx() {
    if (IDX) return; IDX = await idbGet('cuad-idx');
    if (!IDX || !IDX.cuads || !IDX.cuads.length) { const p = uid(); IDX = { cuads: [{ id: uid(), nombre: 'Mi cuaderno', pags: [p] }], pag: 0 }; IDX.act = IDX.cuads[0].id; await idbSet('cuad-p:' + p, { id: p, fondo: 'cuad', items: [] }); await idbSet('cuad-idx', IDX); }
  }
  const guardarIdx = () => idbSet('cuad-idx', IDX);
  async function abrirPag(i) {
    const c = cuadAct(); IDX.pag = Math.max(0, Math.min(c.pags.length - 1, i)); const id = c.pags[IDX.pag];
    PAG = (await idbGet('cuad-p:' + id)) || { id, fondo: 'cuad', items: [] }; hist = []; S.sel = null; guardarIdx(); pintarBarra(); encajar(); dibujar();
  }
  let tG = null; const guardarPag = () => { clearTimeout(tG); const p = PAG; tG = setTimeout(() => idbSet('cuad-p:' + p.id, p), 500); };
  async function nuevaPag(dibujarYa) {
    const c = cuadAct(), id = uid(), fondo = PAG ? PAG.fondo : 'cuad'; await idbSet('cuad-p:' + id, { id, fondo, items: [] });
    c.pags.splice((IDX.pag || 0) + 1, 0, id); await guardarIdx(); if (dibujarYa !== false) await abrirPag(IDX.pag + 1); return id;
  }

  // ---------- vista ----------
  const V = { s: 1, ox: 0, oy: 0 }; let dpr = 1;
  function tam() { dpr = Math.min(2, window.devicePixelRatio || 1); const r = cv.getBoundingClientRect(); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
  function encajar() { const r = cv.getBoundingClientRect(); V.s = Math.min((r.width - 32) / PW, 3); V.ox = (r.width - PW * V.s) / 2; V.oy = 16; }
  const aPag = (x, y) => [(x - V.ox) / V.s, (y - V.oy) / V.s];
  const imgs = new Map();
  const imgDe = it => { let im = imgs.get(it.id); if (!im) { im = new Image(); im.onload = () => dibujar(); im.src = it.src; imgs.set(it.id, im); } return im; };
  function trazo(g, s) {
    const P = s.p; if (!P.length) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = s.c;
    if (s.h) { g.globalAlpha = 0.33; g.lineWidth = s.w * 4; g.lineCap = 'butt'; } else g.lineWidth = s.w;
    g.beginPath(); g.moveTo(P[0][0], P[0][1]); if (P.length === 1) g.lineTo(P[0][0] + 0.1, P[0][1]);
    for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
    if (P.length > 1) g.lineTo(P[P.length - 1][0], P[P.length - 1][1]); g.stroke(); g.restore();
  }
  function hoja(g, pag, sel) { // dibuja la hoja en coordenadas de página
    g.fillStyle = '#fff'; g.fillRect(0, 0, PW, PH);
    g.save(); g.strokeStyle = '#c9d6e3'; g.fillStyle = '#b8c4d0'; g.lineWidth = 1;
    if (pag.fondo === 'cuad') { g.beginPath(); for (let x = 40; x < PW; x += 40) { g.moveTo(x, 0); g.lineTo(x, PH); } for (let y = 40; y < PH; y += 40) { g.moveTo(0, y); g.lineTo(PW, y); } g.globalAlpha = 0.6; g.stroke(); }
    else if (pag.fondo === 'lineas') { g.beginPath(); for (let y = 140; y < PH - 40; y += 48) { g.moveTo(60, y); g.lineTo(PW - 60, y); } g.stroke(); g.strokeStyle = '#f2b8b8'; g.beginPath(); g.moveTo(120, 0); g.lineTo(120, PH); g.stroke(); }
    else if (pag.fondo === 'puntos') { for (let x = 40; x < PW; x += 40) for (let y = 40; y < PH; y += 40) g.fillRect(x - 1.5, y - 1.5, 3, 3); }
    g.restore();
    pag.items.forEach(it => {
      if (it.t === 'img') { const im = imgDe(it); if (im.complete && im.naturalWidth) g.drawImage(im, it.x, it.y, it.w, it.h); else { g.fillStyle = '#eee'; g.fillRect(it.x, it.y, it.w, it.h); }
        g.strokeStyle = '#9aa4ad'; g.lineWidth = 1; g.strokeRect(it.x, it.y, it.w, it.h);
        if (it.cap) { g.fillStyle = '#3a4046'; g.font = '600 22px system-ui, sans-serif'; g.textBaseline = 'bottom'; g.fillText(it.cap, it.x, it.y - 8, it.w); }
        if (sel === it) { g.strokeStyle = '#ffb800'; g.lineWidth = 4; g.strokeRect(it.x - 3, it.y - 3, it.w + 6, it.h + 6); g.fillStyle = '#ffb800'; g.beginPath(); g.arc(it.x + it.w, it.y + it.h, 16, 0, 7); g.fill(); } }
      else trazo(g, it);
    });
  }
  function dibujar() {
    if (dlg.hidden || !PAG) return; const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#5b6268'; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(dpr * V.s, 0, 0, dpr * V.s, dpr * V.ox, dpr * V.oy); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 12; g.fillStyle = '#fff'; g.fillRect(0, 0, PW, PH); g.shadowBlur = 0;
    g.save(); g.beginPath(); g.rect(0, 0, PW, PH); g.clip(); hoja(g, PAG, S.sel); g.restore();
  }
  function pintarBarra() {
    const c = cuadAct(); q('#cuadSel').innerHTML = IDX.cuads.map(x => `<option value="${x.id}"${x.id === c.id ? ' selected' : ''}>📓 ${esc(x.nombre)}</option>`).join('');
    q('#cuadPag').textContent = (IDX.pag + 1) + '/' + c.pags.length; q('#cuadFondo').value = PAG ? PAG.fondo : 'cuad';
    bar.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === S.tool)));
    bar.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === S.col)));
    bar.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.w === S.w)));
    q('[data-a=dedo]').setAttribute('aria-pressed', String(S.dedo)); q('[data-a=quitarImg]').hidden = !S.sel;
    cv.style.cursor = S.tool === 'mover' ? 'grab' : 'crosshair';
  }
  const memo = () => { hist.push(PAG.items.map(it => it.t === 'img' ? Object.assign({}, it) : it)); if (hist.length > 60) hist.shift(); };

  // ---------- lápiz, dedo, pellizco ----------
  const ptrs = new Map(); let modo = null, cur = null, pin = null, arr = null, lapizActivo = false;
  const hitImg = (x, y) => { for (let i = PAG.items.length - 1; i >= 0; i--) { const it = PAG.items[i]; if (it.t === 'img' && x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) return it; } return null; };
  function borrarEn(x, y) { const r = Math.max(10, 16 / V.s); const n0 = PAG.items.length; PAG.items = PAG.items.filter(it => it.t === 'img' || !it.p.some(p => Math.abs(p[0] - x) < r + it.w && Math.abs(p[1] - y) < r + it.w)); if (PAG.items.length !== n0) dibujar(); }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => {
    if (!PAG) return; if (e.pointerType === 'touch' && lapizActivo) return; // palma apoyada mientras se usa el lápiz
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    const [sx, sy] = pos(e); ptrs.set(e.pointerId, { x: sx, y: sy, tipo: e.pointerType });
    if (e.pointerType === 'pen') lapizActivo = true;
    if (ptrs.size === 2 && [...ptrs.values()].every(p => p.tipo === 'touch')) {
      if (modo === 'dibujo' && cur && cur.p.length <= 4) { PAG.items = PAG.items.filter(x => x !== cur); hist.pop(); }
      cur = null; const [a, b] = [...ptrs.values()]; pin = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, s: V.s, ox: V.ox, oy: V.oy }; modo = 'pinza'; dibujar(); return;
    }
    if (ptrs.size > 1) return;
    const [x, y] = aPag(sx, sy);
    if (S.tool === 'mover') {
      const s = S.sel; if (s && Math.hypot(x - (s.x + s.w), y - (s.y + s.h)) < 30 / V.s + 10) { memo(); modo = 'tam'; arr = { x, y, w: s.w, h: s.h }; return; }
      const it = hitImg(x, y); S.sel = it; pintarBarra(); dibujar();
      if (it) { memo(); modo = 'arr'; arr = { x, y, ix: it.x, iy: it.y }; } else { modo = 'pan'; arr = { sx, sy, ox: V.ox, oy: V.oy }; } return;
    }
    const dibuja = e.pointerType === 'pen' || (e.pointerType === 'mouse' && e.button === 0) || (e.pointerType === 'touch' && S.dedo);
    if (!dibuja) { modo = 'pan'; arr = { sx, sy, ox: V.ox, oy: V.oy }; return; }
    memo();
    if (S.tool === 'borra') { modo = 'borra'; borrarEn(x, y); return; }
    cur = { t: 's', c: S.col, w: S.w, h: S.tool === 'resal' || undefined, p: [[Math.round(x * 10) / 10, Math.round(y * 10) / 10]] }; PAG.items.push(cur); modo = 'dibujo'; dibujar();
  });
  cv.addEventListener('pointermove', e => {
    const pt = ptrs.get(e.pointerId); if (!pt) return; const [sx, sy] = pos(e); pt.x = sx; pt.y = sy;
    if (modo === 'pinza' && ptrs.size >= 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const s = Math.max(0.15, Math.min(6, pin.s * d / pin.d)); V.s = s; V.ox = mx - (pin.mx - pin.ox) * s / pin.s; V.oy = my - (pin.my - pin.oy) * s / pin.s; dibujar(); return; }
    if (modo === 'pan') { V.ox = arr.ox + sx - arr.sx; V.oy = arr.oy + sy - arr.sy; dibujar(); return; }
    const [x, y] = aPag(sx, sy);
    if (modo === 'arr' && S.sel) { S.sel.x = arr.ix + x - arr.x; S.sel.y = arr.iy + y - arr.y; dibujar(); return; }
    if (modo === 'tam' && S.sel) { const k = Math.max(0.1, (arr.w + x - arr.x) / arr.w); S.sel.w = arr.w * k; S.sel.h = arr.h * k; dibujar(); return; }
    if (modo === 'borra') { borrarEn(x, y); return; }
    if (modo === 'dibujo' && cur) {
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; const r = cv.getBoundingClientRect();
      evs.forEach(ev => { const [px, py] = aPag(ev.clientX - r.left, ev.clientY - r.top), L = cur.p[cur.p.length - 1]; if (Math.hypot(px - L[0], py - L[1]) * V.s >= 1.2) cur.p.push([Math.round(px * 10) / 10, Math.round(py * 10) / 10]); });
      dibujar();
    }
  });
  const fin = e => {
    if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (e.pointerType === 'pen') lapizActivo = false;
    if (modo === 'pinza') { if (ptrs.size < 2) { modo = ptrs.size ? 'nada' : null; } return; }
    if (ptrs.size) return;
    if (modo === 'dibujo' || modo === 'borra' || modo === 'arr' || modo === 'tam') guardarPag();
    modo = null; cur = null; arr = null; dibujar();
  };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
  cv.addEventListener('wheel', e => { e.preventDefault(); const [sx, sy] = pos(e);
    if (e.ctrlKey || e.metaKey) { const k = Math.exp(-e.deltaY * 0.0025), s = Math.max(0.15, Math.min(6, V.s * k)); V.ox = sx - (sx - V.ox) * s / V.s; V.oy = sy - (sy - V.oy) * s / V.s; V.s = s; }
    else { V.ox -= e.deltaX; V.oy -= e.deltaY; } dibujar(); }, { passive: false });
  // gestos de Safari en iPad/iPhone: que no hagan zoom a la página entera
  ['gesturestart', 'gesturechange'].forEach(t => cv.addEventListener(t, e => e.preventDefault()));

  // ---------- pantallazos ----------
  async function agregarImagen(canvas, cap) {
    if (!canvas || canvas.width < 20 || canvas.height < 20) { aviso('⚠️ No hay nada que copiar: abre primero esa vista.'); return; }
    const M = 1600, k = Math.min(1, M / Math.max(canvas.width, canvas.height)), c = document.createElement('canvas'); c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(canvas, 0, 0, c.width, c.height);
    const src = c.toDataURL('image/jpeg', 0.84);
    const w = Math.min(PW - 120, c.width), h = w * c.height / c.width;
    let y = 90; PAG.items.forEach(it => { const b = it.t === 'img' ? it.y + it.h : Math.max(...it.p.map(p => p[1])); if (b + 70 > y) y = b + 70; });
    if (y + h > PH - 40) { await nuevaPag(); y = 90; }
    memo(); const it = { t: 'img', id: uid(), x: (PW - w) / 2, y, w, h, src, cap }; PAG.items.push(it); S.sel = it; S.tool = 'mover';
    guardarPag(); pintarBarra(); V.oy = Math.min(16, cv.getBoundingClientRect().height / 2 - (y + h / 2) * V.s); dibujar(); aviso('✓ Pegado. Con ✋ Mover lo acomodas o cambias de tamaño (círculo amarillo).');
  }
  const ahora = () => new Date().toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  function capPlano() {
    const src = document.getElementById('cad2'); try { if (typeof pv !== 'undefined') pv.draw(); } catch (e) {}
    const m = (document.getElementById('t2sMina') || {}).textContent || '', n = (document.getElementById('t2sNivel') || {}).textContent || '';
    return agregarImagen(src, ['Plano', m && 'Mina ' + m.replace(/^Mina\s*/i, ''), n && 'Nivel ' + n.replace(/^Nivel\s*/i, ''), ahora()].filter(Boolean).join(' · '));
  }
  function cap3d() {
    try { if (typeof v3Dibujar === 'function') v3Dibujar(); } catch (e) {}
    const a = document.getElementById('v3dCv'), b = document.getElementById('v3dTxt'); if (!a || a.width < 20) return agregarImagen(null);
    const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const g = c.getContext('2d'); g.drawImage(a, 0, 0); if (b && b.width) g.drawImage(b, 0, 0, c.width, c.height);
    const L = document.getElementById('v3dPmLegend'); // la leyenda también va en la imagen
    if (L && L.offsetParent && L.innerText.trim()) { const filas = [...L.querySelectorAll('div')].filter(d => !d.querySelector('div') && d.innerText.trim()).map(d => { const sw = d.querySelector('span,i,b'); const col = sw ? getComputedStyle(sw).backgroundColor : ''; return [d.innerText.trim(), col]; });
      const tit = (L.firstElementChild && !L.firstElementChild.matches('div') ? L.firstElementChild.innerText : '') || ''; const k = c.width / (a.getBoundingClientRect().width || c.width), f = Math.round(13 * k), lh = Math.round(19 * k), pad = Math.round(8 * k);
      g.font = `600 ${f}px system-ui, sans-serif`; const ww = Math.max(g.measureText(tit).width, ...filas.map(r => g.measureText(r[0]).width)) + pad * 3 + f; const hh = (filas.length + (tit ? 1 : 0)) * lh + pad * 2;
      g.fillStyle = 'rgba(20,24,28,.85)'; g.fillRect(pad, pad, ww, hh); g.textBaseline = 'middle'; let yy = pad * 2 + lh / 2 - pad / 2;
      if (tit) { g.fillStyle = '#fff'; g.fillText(tit, pad * 2, yy); yy += lh; }
      filas.forEach(([t, col]) => { if (col && col !== 'rgba(0, 0, 0, 0)') { g.fillStyle = col; g.fillRect(pad * 2, yy - f / 2, f, f); } g.fillStyle = '#eef0f2'; g.fillText(t, pad * 2 + (col ? f + pad : 0), yy); yy += lh; }); }
    return agregarImagen(c, 'Vista 3D · ' + ahora());
  }

  // ---------- PDF (una hoja A4 por página) ----------
  async function pdf() {
    aviso('Armando el PDF…', 60000); await new Promise(r => setTimeout(r, 30));
    if (PAG) await idbSet('cuad-p:' + PAG.id, PAG);
    const c = cuadAct(), enc = new TextEncoder(), partes = [], ofs = []; let n = 0;
    const add = b => { partes.push(b); n += b.length; }, obj = (i, cuerpo) => { ofs[i] = n; add(enc.encode(`${i} 0 obj\n`)); cuerpo(); add(enc.encode('\nendobj\n')); };
    const kids = c.pags.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    add(enc.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'));
    obj(1, () => add(enc.encode('<< /Type /Catalog /Pages 2 0 R >>')));
    obj(2, () => add(enc.encode(`<< /Type /Pages /Kids [${kids}] /Count ${c.pags.length} >>`)));
    const cvP = document.createElement('canvas'); cvP.width = PW; cvP.height = PH; const g = cvP.getContext('2d');
    for (let i = 0; i < c.pags.length; i++) {
      const pg = (c.pags[i] === (PAG && PAG.id) ? PAG : await idbGet('cuad-p:' + c.pags[i])) || { fondo: 'blanco', items: [] };
      await Promise.all(pg.items.filter(it => it.t === 'img').map(it => new Promise(r => { const im = imgDe(it); if (im.complete) r(); else { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); } })));
      g.setTransform(1, 0, 0, 1, 0, 0); hoja(g, pg, null);
      const jpg = new Uint8Array(await (await new Promise(r => cvP.toBlob(r, 'image/jpeg', 0.88))).arrayBuffer());
      const o = 3 + i * 3, W = 595.28, H = 841.89, cont = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
      obj(o, () => add(enc.encode(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${o + 2} 0 R >> >> /Contents ${o + 1} 0 R >>`)));
      obj(o + 1, () => add(enc.encode(`<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`)));
      obj(o + 2, () => { add(enc.encode(`<< /Type /XObject /Subtype /Image /Width ${PW} /Height ${PH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`)); add(jpg); add(enc.encode('\nendstream')); });
    }
    const tot = 3 + c.pags.length * 3, xr = n; let x = `xref\n0 ${tot}\n0000000000 65535 f \n`; for (let i = 1; i < tot; i++) x += String(ofs[i]).padStart(10, '0') + ' 00000 n \n';
    add(enc.encode(x + `trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`));
    const blob = new Blob(partes, { type: 'application/pdf' }), nombre = 'Cuaderno ' + c.nombre.replace(/[\\/:*?"<>|]/g, '') + '.pdf';
    aviso(''); try { await compartirArchivo(blob, nombre, c.nombre, msg); } catch (e) { aviso('⚠️ No se pudo exportar: ' + (e.message || e)); }
  }
  window.CUAD_TEST = { pdf, agregarImagen, get PAG() { return PAG; }, get IDX() { return IDX; }, hoja };

  // ---------- botones ----------
  bar.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) { S.tool = b.dataset.t; if (S.tool !== 'mover') S.sel = null; guardaPref(); pintarBarra(); dibujar(); return; }
    if (b.dataset.c) { S.col = b.dataset.c; if (S.tool === 'borra' || S.tool === 'mover') S.tool = 'lapiz'; guardaPref(); pintarBarra(); return; }
    if (b.dataset.w) { S.w = +b.dataset.w; guardaPref(); pintarBarra(); return; }
    const a = b.dataset.a, c = cuadAct();
    if (a === 'cerrar') cerrar();
    else if (a === 'ant') { if (IDX.pag > 0) { await idbSet('cuad-p:' + PAG.id, PAG); abrirPag(IDX.pag - 1); } }
    else if (a === 'sig') { await idbSet('cuad-p:' + PAG.id, PAG); if (IDX.pag < c.pags.length - 1) abrirPag(IDX.pag + 1); else nuevaPag(); }
    else if (a === 'nuevaP') { await idbSet('cuad-p:' + PAG.id, PAG); nuevaPag(); }
    else if (a === 'borrP') {
      if (!confirm('¿Borrar esta página del cuaderno? No se puede deshacer.')) return;
      const id = c.pags[IDX.pag]; c.pags.splice(IDX.pag, 1); idbDel('cuad-p:' + id);
      if (!c.pags.length) { const p = uid(); c.pags.push(p); await idbSet('cuad-p:' + p, { id: p, fondo: 'cuad', items: [] }); }
      await guardarIdx(); abrirPag(Math.min(IDX.pag, c.pags.length - 1));
    }
    else if (a === 'nuevoC') { const nom = (prompt('Nombre del cuaderno nuevo:', 'Cuaderno ' + (IDX.cuads.length + 1)) || '').trim(); if (!nom) return; await idbSet('cuad-p:' + PAG.id, PAG); const p = uid(); await idbSet('cuad-p:' + p, { id: p, fondo: 'cuad', items: [] }); const nc = { id: uid(), nombre: nom, pags: [p] }; IDX.cuads.push(nc); IDX.act = nc.id; await guardarIdx(); abrirPag(0); }
    else if (a === 'renC') { const nom = (prompt('Nombre del cuaderno:', c.nombre) || '').trim(); if (!nom) return; c.nombre = nom; await guardarIdx(); pintarBarra(); }
    else if (a === 'deshacer') { const h = hist.pop(); if (h) { PAG.items = h; S.sel = null; guardarPag(); pintarBarra(); dibujar(); } }
    else if (a === 'dedo') { S.dedo = !S.dedo; guardaPref(); pintarBarra(); aviso(S.dedo ? 'El dedo dibuja (dos dedos para mover y hacer zoom).' : 'El dedo mueve la hoja; dibuja con el lápiz o el mouse.'); }
    else if (a === 'quitarImg') { if (S.sel) { memo(); PAG.items = PAG.items.filter(x => x !== S.sel); S.sel = null; guardarPag(); pintarBarra(); dibujar(); } }
    else if (a === 'capPlano') capPlano();
    else if (a === 'cap3d') cap3d();
    else if (a === 'pdf') pdf();
  });
  q('#cuadSel').addEventListener('change', async e => { await idbSet('cuad-p:' + PAG.id, PAG); IDX.act = e.target.value; await guardarIdx(); abrirPag(0); });
  q('#cuadFondo').addEventListener('change', e => { PAG.fondo = e.target.value; guardarPag(); dibujar(); });
  window.addEventListener('keydown', e => { if (dlg.hidden) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); q('[data-a=deshacer]').click(); } else if (e.key === 'Escape') cerrar(); });
  window.addEventListener('resize', () => { if (!dlg.hidden) { tam(); dibujar(); } });

  async function abrir() {
    dlg.hidden = false; document.body.style.overflow = 'hidden'; await cargarIdx(); tam();
    if (!PAG) await abrirPag(IDX.pag || 0); else { pintarBarra(); dibujar(); }
  }
  function cerrar() { if (PAG) idbSet('cuad-p:' + PAG.id, PAG); dlg.hidden = true; document.body.style.overflow = ''; }
  window.abrirCuaderno = abrir; window.cerrarCuaderno = cerrar;

  // ---------- entradas: pestaña en PC/web, botón en la barra de la app, y botón 📓 en el plano y el 3D ----------
  const nav = document.querySelector('nav.tabs');
  if (nav) { const t = document.createElement('button'); t.type = 'button'; t.id = 'tabBtn4'; t.textContent = '4 · Cuaderno'; t.setAttribute('aria-selected', 'false'); t.addEventListener('click', abrir); nav.appendChild(t); }
  const ab = document.getElementById('appBar');
  if (ab) { const t = document.createElement('button'); t.type = 'button'; t.dataset.cuad = '1'; t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M6 3v18M4 7h4M4 12h4M4 17h4M10 8h6"/></svg><span>Cuaderno</span>';
    t.addEventListener('click', e => { e.stopPropagation(); abrir(); }); const aj = ab.querySelector('[data-at=ajustes]'); ab.insertBefore(t, aj || null); }
  const atajo = (host, fn, id) => { if (!host) return; const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'regla-btn cu-atajo'; b.textContent = '📓 Al cuaderno'; b.title = 'Pegar esta vista en el cuaderno';
    b.addEventListener('click', async () => { await abrir(); fn(); }); host.appendChild(b); return b; };
  const b3 = atajo(document.getElementById('v3dWrap'), cap3d, 'btnCuad3'); // el dock del 3D lo pone en la columna
  const st2 = document.createElement('style'); st2.textContent = `#btnCuad2{top:calc(46% + 116px);right:12px;z-index:7}body.app #btnCuad2{min-height:44px;font-size:.95rem}@media (max-width:899px){#btnCuad2{top:calc(46% + 58px)}}.cadwrap.split3>#btnCuad2{right:calc(50% + 12px)!important}`; document.head.appendChild(st2);
  atajo(document.getElementById('cad2wrap'), capPlano, 'btnCuad2');
})();
