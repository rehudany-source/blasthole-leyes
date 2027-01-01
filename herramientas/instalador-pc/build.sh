#!/bin/bash
# Uso: herramientas/instalador-pc/build.sh N  -> herramientas/dist/BlastHoleLeyes_PC_Setup_VN.exe
# Antes: python3 herramientas/publicar.py N (deja el HTML del programa en cmd/setup/payload/)
set -e
V=${1:?version}
cd "$(dirname "$0")"
mkdir -p ../dist cmd/setup/payload
[ -f cmd/setup/payload/BlastHoleLeyes.exe ] || : > cmd/setup/payload/BlastHoleLeyes.exe
cp blasthole.ico cmd/setup/payload/blasthole.ico
export GOFLAGS=-mod=mod GOOS=windows GOARCH=amd64 CGO_ENABLED=0
go vet ./...
go build -trimpath -ldflags "-H windowsgui -s -w -X main.appVersion=$V" -o cmd/setup/payload/BlastHoleLeyes.exe ./cmd/app
go build -trimpath -ldflags "-H windowsgui -s -w -X main.version=$V" -o ../dist/BlastHoleLeyes_PC_Setup_V$V.exe ./cmd/setup
ls -la ../dist/BlastHoleLeyes_PC_Setup_V$V.exe
