#!/bin/bash
# Uso: herramientas/publicar.sh N   (desde la raíz del repo). Arma web + beta + instalador y actualiza pc/.
# No hace commit: revisa, prueba y luego git add/commit/push.
set -e
V=${1:?version}
cd "$(dirname "$0")/.."
python3 herramientas/publicar.py "$V"
herramientas/instalador-pc/build.sh "$V"
git rm -q --ignore-unmatch pc/BlastHoleLeyes_PC_Setup_V*.exe || true
rm -f pc/BlastHoleLeyes_PC_Setup_V*.exe
cp herramientas/dist/BlastHoleLeyes_PC_Setup_V$V.exe pc/
python3 - "$V" <<'P'
import json,hashlib,sys
V=sys.argv[1]; f=f'BlastHoleLeyes_PC_Setup_V{V}.exe'; d=open('pc/'+f,'rb').read()
json.dump({'version':int(V),'archivo':f,'sha256':hashlib.sha256(d).hexdigest(),'bytes':len(d)},open('pc/version.json','w'))
P
echo "Listo V$V. Ahora: git add -A && git commit && git push origin HEAD:main"
