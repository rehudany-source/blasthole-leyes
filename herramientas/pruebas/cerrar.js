/* V151: el _C de MinePlan a veces trae un bloque dibujado solo con una línea abierta que se apoya en los bordes de los bloques vecinos
   (p. ej. S26-5-658-016: el bloque F es la franja entre una polilínea abierta y el borde del bloque G). Aquí se arman esas caras cerradas
   para que el bloque tenga su polígono. Solo se agregan huecos limitados en parte por una línea abierta y que no estén dentro de otro bloque. */
function cerrarHuecosC(polys) {
  try {
    const cer = polys.filter(p => p.closed && p.pts.length >= 3), abi = polys.filter(p => !p.closed && p.pts.length >= 2);
    if (!abi.length || !cer.length) return polys;
    const TOL = 0.05, V = [], idx = new Map();
    const vid = (x, y) => { const k = Math.round(x / TOL) + ',' + Math.round(y / TOL); for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { const kk = (Math.round(x / TOL) + dx) + ',' + (Math.round(y / TOL) + dy); if (idx.has(kk)) return idx.get(kk); } V.push({ x, y }); idx.set(k, V.length - 1); return V.length - 1; };
    const segs = [];
    const add = (pts, cerrado, abierta) => { const n = pts.length; for (let i = 0; i < (cerrado ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n]; if (Math.hypot(b.x - a.x, b.y - a.y) > TOL) segs.push({ a, b, abierta }); } };
    cer.forEach(p => add(p.pts, true, false)); abi.forEach(p => add(p.pts, false, true));
    if (segs.length > 4000) return polys;
    // cortar cada tramo en los cruces y en los vértices que caen sobre él
    const pts0 = []; segs.forEach(s => { pts0.push(s.a, s.b); });
    const aristas = new Map();
    segs.forEach((s, si) => {
      const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, L2 = dx * dx + dy * dy, L = Math.sqrt(L2), ts = [0, 1];
      pts0.forEach(q => { const t = ((q.x - s.a.x) * dx + (q.y - s.a.y) * dy) / L2; if (t <= 1e-9 || t >= 1 - 1e-9) return; const d = Math.abs((q.x - s.a.x) * dy - (q.y - s.a.y) * dx) / L; if (d < TOL) ts.push(t); });
      segs.forEach((o, oi) => { if (oi === si) return; const ex = o.b.x - o.a.x, ey = o.b.y - o.a.y, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) return; const t = ((o.a.x - s.a.x) * ey - (o.a.y - s.a.y) * ex) / den, u = ((o.a.x - s.a.x) * dy - (o.a.y - s.a.y) * dx) / den; if (t > 1e-9 && t < 1 - 1e-9 && u > -1e-9 && u < 1 + 1e-9) ts.push(t); });
      ts.sort((p, q) => p - q);
      let prev = vid(s.a.x, s.a.y);
      for (let k = 1; k < ts.length; k++) { const t = ts[k]; const v = k === ts.length - 1 ? vid(s.b.x, s.b.y) : vid(s.a.x + dx * t, s.a.y + dy * t); if (v === prev) continue; const key = prev < v ? prev + '-' + v : v + '-' + prev; const e = aristas.get(key); if (e) e.abierta = e.abierta || s.abierta; else aristas.set(key, { u: prev, v, abierta: s.abierta }); prev = v; }
    });
    // medias aristas ordenadas por ángulo alrededor de cada vértice
    const sal = V.map(() => []);
    aristas.forEach(e => { sal[e.u].push({ to: e.v, e }); sal[e.v].push({ to: e.u, e }); });
    sal.forEach((l, i) => { l.forEach(h => { h.ang = Math.atan2(V[h.to].y - V[i].y, V[h.to].x - V[i].x); }); l.sort((p, q) => p.ang - q.ang); });
    const visto = new Set(), caras = [];
    for (let i = 0; i < V.length; i++) for (const h0 of sal[i]) {
      if (visto.has(i + '>' + h0.to)) continue;
      const cara = [], vs = []; let u = i, h = h0, abierta = false, ok = true;
      for (let g = 0; g < 5000; g++) {
        const k = u + '>' + h.to; if (visto.has(k)) { ok = k === i + '>' + h0.to; break; }
        visto.add(k); vs.push(u); if (h.e.abierta) abierta = true;
        const v = h.to, l = sal[v]; const j = l.findIndex(x => x.to === u);
        const nx = l[(j - 1 + l.length) % l.length]; // siguiente en sentido horario desde la arista de vuelta → cara a la izquierda
        u = v; h = nx;
      }
      if (!ok || vs.length < 3) continue;
      const P = vs.map(k => ({ x: V[k].x, y: V[k].y }));
      let a2 = 0; for (let k = 0, j = P.length - 1; k < P.length; j = k++) a2 += (P[j].x - P[k].x) * (P[j].y + P[k].y);
      caras.push({ P, area: a2 / 2, abierta });
    }
    const nuevos = [];
    caras.forEach(c => {
      if (!c.abierta || c.area < 20) return; // cara interior (antihoraria) con algún borde de línea abierta
      // un punto interior: centroide o, si cae fuera, el medio de un corte horizontal
      let ip = null; const cx = c.P.reduce((s, q) => s + q.x, 0) / c.P.length, cy = c.P.reduce((s, q) => s + q.y, 0) / c.P.length;
      if (pointInPoly(cx, cy, c.P)) ip = { x: cx, y: cy };
      else { const ys = c.P.map(q => q.y), y0 = Math.min(...ys), y1 = Math.max(...ys); for (let f = 1; f < 20 && !ip; f++) { const y = y0 + (y1 - y0) * f / 20, xs = []; for (let k = 0, j = c.P.length - 1; k < c.P.length; j = k++) { const a = c.P[j], b = c.P[k]; if ((a.y > y) !== (b.y > y)) xs.push(a.x + (y - a.y) * (b.x - a.x) / (b.y - a.y)); } xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) if (xs[k + 1] - xs[k] > 0.3) { ip = { x: (xs[k] + xs[k + 1]) / 2, y }; break; } } }
      if (!ip || cer.some(p => pointInPoly(ip.x, ip.y, p.pts))) return;
      nuevos.push({ layer: cer[0].layer, name: '', pts: c.P, closed: true, armado: true });
    });
    return nuevos.length ? polys.concat(nuevos) : polys;
  } catch (e) { return polys; }
}
