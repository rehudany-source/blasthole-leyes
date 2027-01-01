// V152: botones del 3D ordenados en una sola columna a la derecha (antes Tinta y Perfil tapaban la leyenda de leyes y Regla/Promedio/Salir se encimaban)
(() => {
  const w3 = document.getElementById('v3dWrap'); if (!w3) return;
  const st = document.createElement('style');
  st.textContent = `#v3dDock{position:absolute;z-index:7;right:10px;top:10px;display:flex;flex-direction:column;align-items:stretch;gap:8px;pointer-events:none;max-height:calc(100% - 20px)}
#v3dDock>button{position:static!important;inset:auto!important;margin:0!important;pointer-events:auto;text-align:left;white-space:nowrap}
#v3dWrap.v3full #v3dDock{right:calc(10px + env(safe-area-inset-right,0px));top:calc(10px + env(safe-area-inset-top,0px))}
#v3dWrap.v3narrow #v3dDock{gap:6px}
#v3dWrap.v3narrow #v3dDock>button{font-size:.78rem!important;padding:6px 9px!important;min-height:38px!important}
#v3dWrap.v3narrow #v3dPmLegend{transform:scale(.82);transform-origin:top left}`;
  document.head.appendChild(st);
  const dock = document.createElement('div'); dock.id = 'v3dDock'; w3.appendChild(dock);
  const orden = () => {
    const rg = [...w3.querySelectorAll(':scope > .regla-btn')];
    const regla = rg.find(b => /Regla/.test(b.textContent)), prom = rg.find(b => /Promedio/.test(b.textContent));
    [document.getElementById('v3dPant'), regla, prom, document.getElementById('btnPerfil3'), document.getElementById('btnTinta3')].forEach(b => { if (b && b.parentNode !== dock) dock.appendChild(b); });
  };
  orden();
  try { new MutationObserver(orden).observe(w3, { childList: true }); } catch (e) {}
  const medir = () => { try { const leg = document.getElementById('v3dPmLegend'), lw = leg && leg.offsetParent ? leg.offsetWidth : 0; w3.classList.toggle('v3narrow', w3.clientWidth < lw + dock.offsetWidth + 40 || w3.clientWidth < 620); } catch (e) {} };
  try { new ResizeObserver(medir).observe(w3); } catch (e) {} window.addEventListener('resize', medir); setInterval(medir, 3000);
})();
