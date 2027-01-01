# BlastHole Leyes — guía para Claude Code

Programa del geólogo/QC de la mina de hierro Shougang (minas 5, 14, 14A=mina 22 en la base, 9) para plotear taladros (blastholes) con sus leyes, armar polígonos de minado y sacar el promedio ponderado por tonelaje de cada avance diario.

## Cómo trabajar con el usuario
- Respuestas cortas, en español. Buscar la causa real antes de parchar. Gastar pocos tokens.
- Publicar directo cuando el cambio está probado (no pedir permiso para cada versión).
- Al terminar cada versión avisar: **"reabre la versión de prueba hasta que diga Pruebas vN"**.
- Decir siempre qué se probó y que no se probó con sus datos reales / su equipo.

## Qué hay en el repo
- `index.html` — TODA la app (PWA de un solo archivo, ~12 000 líneas). Es lo único que normalmente se edita.
- `beta/` — canal de pruebas ("Pruebas vN"). Lo genera `herramientas/publicar.py`; no editar a mano.
- `sw.js`, `beta/sw.js` — service workers; el script les cambia la versión de caché.
- `pc/` — instalador de Windows publicado + `pc/version.json` (versión, archivo, sha256, bytes) que usa la actualización automática.
- `android/`, `android-src/` — APK (WebView que carga la web; no hace falta recompilar por cada versión).
- `herramientas/` — script de publicación, código del instalador (Go + WebView2), dependencias Go locales y pruebas Playwright.

## Publicar la versión N (la siguiente a la última en `pc/version.json`)
1. Editar `index.html`. Comentar los cambios con `// VN: …` (así está todo el código).
2. Probar (ver abajo).
3. `herramientas/publicar.sh N` → actualiza la etiqueta de versión, genera `beta/index.html`, los `sw.js`, compila el instalador y reemplaza el `.exe` en `pc/` + `pc/version.json`.
4. `git add -A && git commit -m "VN: …" && git push origin HEAD:main` (GitHub Pages publica en 1–2 min).

Requisitos: Python 3, Go ≥ 1.24 (compila para Windows desde cualquier sistema; dependencias en `herramientas/gosrc`), Node + Playwright (`npm i -g playwright && npx playwright install chromium`).

Sitio: https://rehudany-source.github.io/blasthole-leyes/ (beta en `/beta/`).

## Pruebas
`NODE_PATH=$(npm root -g) node herramientas/pruebas/<prueba>.js index.html [archivos…]`
- Regresión básica: `cuad.js`, `cuad3.js`, `cuad156.js`, `tam.js`, `pdf1.js`, `conf167.js`, `equipo.js index.html beta/index.html`.
- Bloques/modelo (_C, _P, _R, PDF): `blq*.js`, `p49.js` con los archivos reales de `herramientas/pruebas/datos/` (ignorados por git: el repo es público, nunca subirlos).
- Cada prueba carga la página en `http://app.local/` y bloquea Supabase/Google; imprime `ERR [...]` con los errores de JS (debe quedar vacío).

## Datos y conceptos clave
- Supabase proyecto `brzznlqndfoklaiaylns`: tablas `bhl_*` (proyectos, avances, limites, topos, fotos, cuad_*, errores). Sincronización con conflictos resueltos por fecha (`_mod`, `leyesBaseFecha`).
- Base de leyes (CSV `blasthole_AAAA-MM-DD.csv`, columnas PROYECTO, GRUPO, FE_pct…): **la última cargada reemplaza todo** (V180). Cada proyecto guarda una copia `leyesBase` para otros equipos.
- Archivos del modelo por proyecto: `_P.csv` (bloques, manda), `_C.dxf` (contorno; se ignora si hay _P), `_R.csv` (toneladas/leyes por bloque), PDF del plano; `_AVANCE.dxf` se ignora si hay _P. Códigos con o sin ceros (049 = 49): `codP()`.
- Clases Fe: Alta >50.1 · Baja 40.1–50 · Evaluación 30.1–40 · Marginal 20.1–30 · Desmonte <20. Material M1–M5 por S/FeS (<0.30, 0.30–0.60, 0.60–0.90, 0.90–1.50, ≥1.50). Óxido: Fe>20 y Fe/FeO>5 (V176).
- Polígonos de minado: leyes "In situ" o "Proyección (nivel superior)", nunca mezcladas (V179).
- El Cuaderno solo lo ve la cuenta de administrador (V166).
