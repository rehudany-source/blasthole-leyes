//go:build windows

// BlastHole Leyes: ventana nativa (WebView2) que abre el programa instalado.
package main

import (
	"errors"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"time"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
)

const titulo = "BlastHole Leyes"

var (
	user32          = windows.NewLazySystemDLL("user32.dll")
	procShowWindow  = user32.NewProc("ShowWindow")
	procFindWindowW = user32.NewProc("FindWindowW")
	procSetFg       = user32.NewProc("SetForegroundWindow")
)

func msg(texto string, flags uint32) int32 {
	t, _ := windows.UTF16PtrFromString(texto)
	c, _ := windows.UTF16PtrFromString(titulo)
	r, _ := windows.MessageBox(0, t, c, flags)
	return r
}

func main() {
	runtime.LockOSThread()

	// Una sola ventana a la vez: si ya está abierta, la trae al frente.
	nombre, _ := windows.UTF16PtrFromString("Local\\BlastHoleLeyes_UnaInstancia")
	h, err := windows.CreateMutex(nil, false, nombre)
	if err == windows.ERROR_ALREADY_EXISTS {
		t, _ := windows.UTF16PtrFromString(titulo)
		cls, _ := windows.UTF16PtrFromString("webview")
		if hwnd, _, _ := procFindWindowW.Call(uintptr(unsafe.Pointer(cls)), uintptr(unsafe.Pointer(t))); hwnd != 0 {
			procShowWindow.Call(hwnd, 9) // SW_RESTORE
			procSetFg.Call(hwnd)
		}
		return
	}
	defer windows.CloseHandle(h)

	// Si hay una versión nueva ya descargada de internet, se instala sola y el programa se reabre actualizado.
	if instalarDescargadaAlAbrir() {
		return
	}

	exe, _ := os.Executable()
	dir := filepath.Dir(exe)
	html := filepath.Join(dir, "BlastHoleLeyes.html")
	if _, err := os.Stat(html); err != nil {
		msg("No encuentro BlastHoleLeyes.html junto al programa.\nVuelve a ejecutar el instalador.", windows.MB_ICONERROR)
		return
	}
	datos := filepath.Join(os.Getenv("LOCALAPPDATA"), "BlastHoleLeyes", "datos")
	_ = os.MkdirAll(datos, 0o755)

	w := webview2.NewWithOptions(webview2.WebViewOptions{
		Debug:     false,
		AutoFocus: true,
		DataPath:  datos,
		WindowOptions: webview2.WindowOptions{
			Title:  titulo,
			Width:  1440,
			Height: 900,
			IconId: 2,
			Center: true,
		},
	})
	if w == nil {
		if msg("Para abrir BlastHole Leyes falta «Microsoft Edge WebView2 Runtime» (viene con Windows 10 y 11).\n\n¿Abrir la página de descarga de Microsoft?", windows.MB_YESNO|windows.MB_ICONWARNING) == 6 {
			_ = exec.Command("rundll32", "url.dll,FileProtocolHandler", "https://go.microsoft.com/fwlink/p/?LinkId=2124703").Start()
		}
		return
	}
	defer w.Destroy()

	hwnd := uintptr(w.Window())
	if hwnd != 0 {
		procShowWindow.Call(hwnd, 3) // SW_MAXIMIZE
	}

	// Funciones nativas para el programa (actualizaciones sin internet)
	_ = w.Bind("bhlVersion", func() int { return versionActual() })
	_ = w.Bind("bhlBuscarActualizacion", func() *actualizacion { return buscarActualizacion() })
	_ = w.Bind("bhlElegirActualizacion", func() (map[string]interface{}, error) {
		ruta := elegirArchivo(hwnd)
		if ruta == "" {
			return nil, nil
		}
		a, motivo := validarSetup(ruta)
		if a == nil {
			return map[string]interface{}{"error": motivo}, nil
		}
		return map[string]interface{}{"version": a.Version, "ruta": a.Ruta, "nombre": a.Nombre, "carpeta": a.Carpeta}, nil
	})
	_ = w.Bind("bhlInstalarActualizacion", func(ruta string) (bool, error) {
		if _, motivo := validarSetup(ruta); motivo != "" {
			return false, errors.New(motivo)
		}
		if err := lanzarActualizacion(ruta); err != nil {
			return false, errors.New("No se pudo iniciar el instalador: " + err.Error())
		}
		go func() { time.Sleep(700 * time.Millisecond); w.Dispatch(func() { w.Terminate() }) }()
		return true, nil
	})
	// Con internet: busca la versión nueva en GitHub y la descarga en segundo plano
	go func() {
		time.Sleep(6 * time.Second)
		for {
			if v, err := descargarActualizacionOnline(); err == nil && v > 0 {
				w.Dispatch(func() { w.Eval("window.bhlRevisarAct && window.bhlRevisarAct()") })
			}
			time.Sleep(3 * time.Hour)
		}
	}()
	u := url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(html)}
	w.Navigate(u.String())
	w.Run()
}
