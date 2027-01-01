//go:build windows

// Instalador de BlastHole Leyes (por usuario, sin permisos de administrador).
// Uso:  BlastHoleLeyes_PC_Setup_V1.exe        instala con ventanas de confirmación
//       BlastHoleLeyes_PC_Setup_V1.exe /S     instalación silenciosa
//       BlastHoleLeyes_desinstalar.exe        desinstala (también /S)
package main

import (
	_ "embed"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"golang.org/x/sys/windows"
	"golang.org/x/sys/windows/registry"
)

const (
	nombre    = "BlastHole Leyes"
	appExe    = "BlastHoleLeyes.exe"
	appHTML   = "BlastHoleLeyes.html"
	appIco    = "blasthole.ico"
	desinst   = "BlastHoleLeyes_desinstalar.exe"
	regKey    = `Software\Microsoft\Windows\CurrentVersion\Uninstall\BlastHoleLeyes`
	editor    = "BlastHole Leyes"
)

//go:embed payload/BlastHoleLeyes.exe
var binApp []byte

//go:embed payload/BlastHoleLeyes.html
var binHTML []byte

//go:embed payload/blasthole.ico
var binIco []byte

// version se fija al compilar: -ldflags "-X main.version=N"
var version = "1"

var silencioso, actualizando bool

func msg(texto string, flags uint32) int32 {
	if silencioso {
		return 6 // IDYES
	}
	t, _ := windows.UTF16PtrFromString(texto)
	c, _ := windows.UTF16PtrFromString(nombre + " · Instalador")
	r, _ := windows.MessageBox(0, t, c, flags|windows.MB_SETFOREGROUND)
	return r
}

func carpetaPrograma() string {
	return filepath.Join(os.Getenv("LOCALAPPDATA"), "Programs", "BlastHoleLeyes")
}
func carpetaDatos() string { return filepath.Join(os.Getenv("LOCALAPPDATA"), "BlastHoleLeyes") }

func escritorio() string {
	if p, err := windows.KnownFolderPath(windows.FOLDERID_Desktop, 0); err == nil {
		return p
	}
	return filepath.Join(os.Getenv("USERPROFILE"), "Desktop")
}
func menuInicio() string {
	if p, err := windows.KnownFolderPath(windows.FOLDERID_Programs, 0); err == nil {
		return p
	}
	return filepath.Join(os.Getenv("APPDATA"), `Microsoft\Windows\Start Menu\Programs`)
}

// PowerShell oculto para crear accesos directos (.lnk)
func powershell(script string) error {
	cmd := exec.Command("powershell.exe", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script)
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	return cmd.Run()
}
func q(s string) string { return "'" + strings.ReplaceAll(s, "'", "''") + "'" }

func crearAcceso(lnk, destino, dir, icono, desc string) error {
	return powershell(fmt.Sprintf(`$s=(New-Object -ComObject WScript.Shell).CreateShortcut(%s);$s.TargetPath=%s;$s.WorkingDirectory=%s;$s.IconLocation=%s;$s.Description=%s;$s.Save()`,
		q(lnk), q(destino), q(dir), q(icono+",0"), q(desc)))
}

// El programa abierto mantiene este mutex; si existe, está en uso.
func appAbierta() bool {
	n, _ := windows.UTF16PtrFromString("Local\\BlastHoleLeyes_UnaInstancia")
	h, err := windows.OpenMutex(windows.SYNCHRONIZE, false, n)
	if err != nil {
		return false
	}
	windows.CloseHandle(h)
	return true
}

func instalar() {
	dest := carpetaPrograma()
	if msg(fmt.Sprintf("Se instalará %s (versión %s) en:\n%s\n\n• No necesita permisos de administrador.\n• Crea accesos directos en el escritorio y en el menú Inicio.\n• Si ya lo tenías instalado, tus proyectos, avances y base de leyes se conservan.\n\n¿Continuar?", nombre, version, dest), windows.MB_YESNO|windows.MB_ICONQUESTION) != 6 {
		return
	}
	if silencioso {
		// Actualización desde el programa: esperar a que se cierre (máx. 30 s)
		for i := 0; i < 60 && appAbierta(); i++ {
			time.Sleep(500 * time.Millisecond)
		}
	}
	for appAbierta() {
		if msg("BlastHole Leyes está abierto. Ciérralo y pulsa Reintentar.", windows.MB_RETRYCANCEL|windows.MB_ICONWARNING) != 4 {
			return
		}
	}
	if err := os.MkdirAll(dest, 0o755); err != nil {
		msg("No se pudo usar esa carpeta:\n"+err.Error(), windows.MB_ICONERROR)
		os.Exit(1)
	}
	_ = os.MkdirAll(filepath.Join(carpetaDatos(), "datos"), 0o755)
	archivos := map[string][]byte{appExe: binApp, appHTML: binHTML, appIco: binIco}
	for n, b := range archivos {
		var err error
		for i := 0; i < 10; i++ { // el .exe puede seguir bloqueado unos instantes
			if err = os.WriteFile(filepath.Join(dest, n), b, 0o644); err == nil {
				break
			}
			time.Sleep(500 * time.Millisecond)
		}
		if err != nil {
			msg("No se puede escribir en esa carpeta:\n"+err.Error()+"\n\nSi el programa está abierto, ciérralo y vuelve a intentar.", windows.MB_ICONERROR)
			os.Exit(1)
		}
	}
	// El propio instalador queda como desinstalador
	if self, err := os.Executable(); err == nil {
		if b, err := os.ReadFile(self); err == nil {
			_ = os.WriteFile(filepath.Join(dest, desinst), b, 0o755)
		}
	}
	exe := filepath.Join(dest, appExe)
	errs := []string{}
	if err := crearAcceso(filepath.Join(escritorio(), nombre+".lnk"), exe, dest, exe, "Taladros, leyes y promedios por avance"); err != nil {
		errs = append(errs, "escritorio")
	}
	if err := crearAcceso(filepath.Join(menuInicio(), nombre+".lnk"), exe, dest, exe, "Taladros, leyes y promedios por avance"); err != nil {
		errs = append(errs, "menú Inicio")
	}
	registrar(dest)
	texto := fmt.Sprintf("Listo. %s quedó instalado.\n\nÁbrelo con el icono del escritorio o desde el menú Inicio.", nombre)
	if len(errs) > 0 {
		texto += "\n\nNo se pudo crear el acceso directo en: " + strings.Join(errs, ", ") + ". Puedes abrir el programa desde:\n" + exe
	}
	if actualizando {
		_ = exec.Command(exe).Start() // se reabre ya actualizado
		return
	}
	if msg(texto+"\n\n¿Abrir ahora?", windows.MB_YESNO|windows.MB_ICONINFORMATION) == 6 && !silencioso {
		_ = exec.Command(exe).Start()
	}
}

func registrar(dest string) {
	k, _, err := registry.CreateKey(registry.CURRENT_USER, regKey, registry.SET_VALUE)
	if err != nil {
		return
	}
	defer k.Close()
	exe := filepath.Join(dest, appExe)
	un := filepath.Join(dest, desinst)
	_ = k.SetStringValue("DisplayName", nombre)
	_ = k.SetStringValue("DisplayVersion", version)
	_ = k.SetStringValue("Publisher", editor)
	_ = k.SetStringValue("DisplayIcon", exe)
	_ = k.SetStringValue("InstallLocation", dest)
	_ = k.SetStringValue("UninstallString", `"`+un+`"`)
	_ = k.SetStringValue("QuietUninstallString", `"`+un+`" /S`)
	_ = k.SetDWordValue("NoModify", 1)
	_ = k.SetDWordValue("NoRepair", 1)
	_ = k.SetDWordValue("EstimatedSize", uint32((len(binApp)+len(binHTML)+len(binIco))/1024*2))
}

func desinstalar() {
	if msg(fmt.Sprintf("¿Desinstalar %s?", nombre), windows.MB_YESNO|windows.MB_ICONQUESTION) != 6 {
		return
	}
	for appAbierta() {
		if msg("BlastHole Leyes está abierto. Ciérralo y pulsa Reintentar.", windows.MB_RETRYCANCEL|windows.MB_ICONWARNING) != 4 {
			return
		}
	}
	borrarDatos := false
	if !silencioso {
		borrarDatos = msg("¿Borrar también tus proyectos, avances y base de leyes guardados?\n\nSí = borrar todo\nNo = conservarlos (si reinstalas, vuelven a aparecer)", windows.MB_YESNO|windows.MB_ICONWARNING|windows.MB_DEFBUTTON2) == 6
	}
	dest := carpetaPrograma()
	_ = os.Remove(filepath.Join(escritorio(), nombre+".lnk"))
	_ = os.Remove(filepath.Join(menuInicio(), nombre+".lnk"))
	_ = registry.DeleteKey(registry.CURRENT_USER, regKey)
	for _, n := range []string{appExe, appHTML, appIco} {
		_ = os.Remove(filepath.Join(dest, n))
	}
	if borrarDatos {
		_ = os.RemoveAll(carpetaDatos())
	}
	// El desinstalador se borra a sí mismo cuando termina
	cmd := exec.Command("cmd.exe", "/C", fmt.Sprintf(`ping 127.0.0.1 -n 3 >nul & del /f /q "%s" & rmdir "%s"`, filepath.Join(dest, desinst), dest))
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	_ = cmd.Start()
	if borrarDatos {
		msg(nombre+" y sus datos se borraron.", windows.MB_ICONINFORMATION)
	} else {
		msg(nombre+" se desinstaló. Tus proyectos y avances siguen guardados en:\n"+filepath.Join(carpetaDatos(), "datos"), windows.MB_ICONINFORMATION)
	}
}

func main() {
	for _, a := range os.Args[1:] {
		switch strings.ToLower(a) {
		case "/s", "-s", "/silent", "--silent":
			silencioso = true
		case "/actualizar":
			actualizando = true
		}
	}
	self, _ := os.Executable()
	modoDesinstalar := strings.Contains(strings.ToLower(filepath.Base(self)), "desinstalar")
	for _, a := range os.Args[1:] {
		if strings.EqualFold(a, "/uninstall") || strings.EqualFold(a, "/desinstalar") {
			modoDesinstalar = true
		}
	}
	if modoDesinstalar {
		desinstalar()
	} else {
		instalar()
	}
}
