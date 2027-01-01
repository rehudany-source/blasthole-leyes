//go:build windows

package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"unsafe"

	"golang.org/x/sys/windows"
)

// appVersion se fija al compilar: -ldflags "-X main.appVersion=N"
var appVersion = "1"

var reSetup = regexp.MustCompile(`(?i)^BlastHoleLeyes_PC_Setup_V(\d+)(?:\s*\(\d+\))?\.exe$`)

func versionActual() int { n, _ := strconv.Atoi(appVersion); return n }

type actualizacion struct {
	Version int    `json:"version"`
	Ruta    string `json:"ruta"`
	Nombre  string `json:"nombre"`
	Carpeta string `json:"carpeta"`
}

func carpetasBusqueda() []string {
	out := []string{}
	for _, id := range []*windows.KNOWNFOLDERID{windows.FOLDERID_Downloads, windows.FOLDERID_Desktop, windows.FOLDERID_Documents} {
		if p, err := windows.KnownFolderPath(id, 0); err == nil {
			out = append(out, p)
		}
	}
	out = append(out, filepath.Join(os.Getenv("LOCALAPPDATA"), "BlastHoleLeyes", "actualizaciones"))
	return out
}

// Busca en Descargas, Escritorio y Documentos un instalador más nuevo que el instalado.
func buscarActualizacion() *actualizacion {
	var mejor *actualizacion
	for _, dir := range carpetasBusqueda() {
		ents, err := os.ReadDir(dir)
		if err != nil {
			continue
		}
		for _, e := range ents {
			if e.IsDir() {
				continue
			}
			m := reSetup.FindStringSubmatch(e.Name())
			if m == nil {
				continue
			}
			v, _ := strconv.Atoi(m[1])
			if v > versionActual() && (mejor == nil || v > mejor.Version) {
				mejor = &actualizacion{Version: v, Ruta: filepath.Join(dir, e.Name()), Nombre: e.Name(), Carpeta: filepath.Base(dir)}
			}
		}
	}
	return mejor
}

func validarSetup(ruta string) (*actualizacion, string) {
	base := filepath.Base(ruta)
	m := reSetup.FindStringSubmatch(base)
	if m == nil {
		return nil, "Ese archivo no es un instalador de BlastHole Leyes (debe llamarse BlastHoleLeyes_PC_Setup_V…exe)."
	}
	v, _ := strconv.Atoi(m[1])
	if v <= versionActual() {
		return nil, "Ese instalador es la versión V" + m[1] + " y ya tienes la V" + appVersion + "."
	}
	f, err := os.Open(ruta)
	if err != nil {
		return nil, "No se pudo abrir el archivo."
	}
	defer f.Close()
	hdr := make([]byte, 2)
	if _, err := f.Read(hdr); err != nil || string(hdr) != "MZ" {
		return nil, "El archivo está dañado o no es un programa de Windows."
	}
	return &actualizacion{Version: v, Ruta: ruta, Nombre: base, Carpeta: filepath.Base(filepath.Dir(ruta))}, ""
}

// Lanza el instalador nuevo en modo actualización (sin ventanas) y cierra el programa.
func lanzarActualizacion(ruta string) error {
	cmd := exec.Command(ruta, "/S", "/actualizar")
	return cmd.Start()
}

// ---- Diálogo nativo "Abrir archivo" ----
type openFileNameW struct {
	lStructSize       uint32
	hwndOwner         uintptr
	hInstance         uintptr
	lpstrFilter       *uint16
	lpstrCustomFilter *uint16
	nMaxCustFilter    uint32
	nFilterIndex      uint32
	lpstrFile         *uint16
	nMaxFile          uint32
	lpstrFileTitle    *uint16
	nMaxFileTitle     uint32
	lpstrInitialDir   *uint16
	lpstrTitle        *uint16
	flags             uint32
	nFileOffset       uint16
	nFileExtension    uint16
	lpstrDefExt       *uint16
	lCustData         uintptr
	lpfnHook          uintptr
	lpTemplateName    *uint16
	pvReserved        uintptr
	dwReserved        uint32
	flagsEx           uint32
}

var procGetOpenFileNameW = windows.NewLazySystemDLL("comdlg32.dll").NewProc("GetOpenFileNameW")

func elegirArchivo(owner uintptr) string {
	filtro := "Instalador de BlastHole Leyes\x00BlastHoleLeyes_PC_Setup_V*.exe\x00Programas (*.exe)\x00*.exe\x00\x00"
	f16 := windows.StringToUTF16(filtro)
	buf := make([]uint16, 1024)
	titulo, _ := windows.UTF16PtrFromString("Elegir la versión nueva de BlastHole Leyes")
	ini := ""
	if p, err := windows.KnownFolderPath(windows.FOLDERID_Downloads, 0); err == nil {
		ini = p
	}
	ini16, _ := windows.UTF16PtrFromString(ini)
	ofn := openFileNameW{
		hwndOwner: owner, lpstrFilter: &f16[0], nFilterIndex: 1,
		lpstrFile: &buf[0], nMaxFile: uint32(len(buf)), lpstrInitialDir: ini16, lpstrTitle: titulo,
		flags: 0x00001000 | 0x00000800 | 0x00080000 | 0x00000008, // FILEMUSTEXIST|PATHMUSTEXIST|EXPLORER|NOCHANGEDIR
	}
	ofn.lStructSize = uint32(unsafe.Sizeof(ofn))
	r, _, _ := procGetOpenFileNameW.Call(uintptr(unsafe.Pointer(&ofn)))
	if r == 0 {
		return ""
	}
	return strings.TrimSpace(windows.UTF16ToString(buf))
}
