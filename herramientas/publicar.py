# Arma V(N): web (index.html), beta, y el HTML del programa de PC, a partir del index.html editado
import re, sys, time, hashlib, os
V = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(H) + '/'
t = open(R + 'index.html', encoding='utf8').read()
t = re.sub(r'id="verBadge">iPad v\d+<', f'id="verBadge">iPad v{V}<', t); assert f'iPad v{V}<' in t
open(R + 'index.html', 'w', encoding='utf8').write(t)
i0 = t.index('<body>\n<title>') + len('<body>\n'); i1 = t.index('\n<script>\n// App instalable')
frag = t[i0:i1] + '\n'
pc = frag.replace('id="verBadge">iPad v' + V + '<', 'id="verBadge">V' + V + '<')
pc = re.sub(r'const VERSION_APP = \d+;', f'const VERSION_APP = {V};', pc); assert f'const VERSION_APP = {V};' in pc
os.makedirs(H + '/instalador-pc/cmd/setup/payload', exist_ok=True)
open(H + '/instalador-pc/cmd/setup/payload/BlastHoleLeyes.html', 'w', encoding='utf8').write(pc)
b = t.replace(f'iPad v{V}<', f'Pruebas v{V}<').replace("window.BHL_CANAL = 'normal'", "window.BHL_CANAL = 'beta'").replace('content="BH Leyes"', 'content="BH Pruebas"')
open(R + 'beta/index.html', 'w', encoding='utf8').write(b)
ts = str(int(time.time()))
for f in ['sw.js', 'beta/sw.js']:
    s = open(R + f, encoding='utf8').read(); s = re.sub(r"const CACHE = PREF \+ '\d+-\d+';", f"const CACHE = PREF + '{V}-{ts}';", s); open(R + f, 'w', encoding='utf8').write(s)
print('ok', len(t), len(pc))
