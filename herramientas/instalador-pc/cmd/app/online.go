//go:build windows

package main

// Actualización por internet desde el GitHub del usuario (rehudany-source/blasthole-leyes).
// Si hay internet, descarga en segundo plano el instalador nuevo a
// %LOCALAPPDATA%\BlastHoleLeyes\actualizaciones y lo verifica con SHA-256.
// Sin internet no pasa nada: sigue funcionando la actualización desde Descargas.

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

var urlBase = "https://rehudany-source.github.io/blasthole-leyes/pc/"

type versionOnline struct {
	Version int    `json:"version"`
	Archivo string `json:"archivo"`
	SHA256  string `json:"sha256"`
	Bytes   int64  `json:"bytes"`
}

func carpetaActualizaciones() string {
	return filepath.Join(os.Getenv("LOCALAPPDATA"), "BlastHoleLeyes", "actualizaciones")
}

func sha256Archivo(ruta string) (string, error) {
	f, err := os.Open(ruta)
	if err != nil {
		return "", err
	}
	defer f.Close()
	h := sha256.New()
	if _, err := io.Copy(h, f); err != nil {
		return "", err
	}
	return hex.EncodeToString(h.Sum(nil)), nil
}

// Devuelve la versión descargada (0 si no había nada nuevo).
func descargarActualizacionOnline() (int, error) {
	cli := &http.Client{Timeout: 20 * time.Second}
	resp, err := cli.Get(urlBase + "version.json?t=" + strconv.FormatInt(time.Now().Unix(), 10))
	if err != nil {
		return 0, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		return 0, fmt.Errorf("version.json: HTTP %d", resp.StatusCode)
	}
	var v versionOnline
	if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<16)).Decode(&v); err != nil {
		return 0, err
	}
	if v.Version <= versionActual() {
		return 0, nil
	}
	m := reSetup.FindStringSubmatch(v.Archivo)
	if m == nil || strings.ContainsAny(v.Archivo, `/\`) || m[1] != strconv.Itoa(v.Version) || len(v.SHA256) != 64 {
		return 0, errors.New("version.json no válido")
	}
	dir := carpetaActualizaciones()
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return 0, err
	}
	dest := filepath.Join(dir, v.Archivo)
	if s, err := sha256Archivo(dest); err == nil && strings.EqualFold(s, v.SHA256) {
		_ = os.WriteFile(dest+".sha256", []byte(strings.ToLower(v.SHA256)), 0o644)
		return v.Version, nil // ya estaba descargado
	}
	big := &http.Client{Timeout: 15 * time.Minute}
	r2, err := big.Get(urlBase + v.Archivo)
	if err != nil {
		return 0, err
	}
	defer r2.Body.Close()
	if r2.StatusCode != 200 {
		return 0, fmt.Errorf("instalador: HTTP %d", r2.StatusCode)
	}
	part := dest + ".part"
	f, err := os.Create(part)
	if err != nil {
		return 0, err
	}
	h := sha256.New()
	_, err = io.Copy(io.MultiWriter(f, h), io.LimitReader(r2.Body, 200<<20))
	f.Close()
	if err != nil {
		os.Remove(part)
		return 0, err
	}
	if got := hex.EncodeToString(h.Sum(nil)); !strings.EqualFold(got, v.SHA256) {
		os.Remove(part)
		return 0, errors.New("el instalador descargado no coincide (SHA-256)")
	}
	if err := os.Rename(part, dest); err != nil {
		os.Remove(part)
		return 0, err
	}
	_ = os.WriteFile(dest+".sha256", []byte(strings.ToLower(v.SHA256)), 0o644)
	// borrar instaladores descargados más viejos
	if ents, err := os.ReadDir(dir); err == nil {
		for _, e := range ents {
			if mm := reSetup.FindStringSubmatch(e.Name()); mm != nil {
				if n, _ := strconv.Atoi(mm[1]); n < v.Version {
					os.Remove(filepath.Join(dir, e.Name()))
					os.Remove(filepath.Join(dir, e.Name()+".sha256"))
				}
			}
		}
	}
	return v.Version, nil
}

// Al abrir el programa: si ya hay una versión descargada y verificada, se instala sola
// (una sola vez por versión, para no entrar en bucle si algo falla).
func instalarDescargadaAlAbrir() bool {
	dir := carpetaActualizaciones()
	ents, err := os.ReadDir(dir)
	if err != nil {
		return false
	}
	mejor, ruta := 0, ""
	for _, e := range ents {
		mm := reSetup.FindStringSubmatch(e.Name())
		if mm == nil {
			continue
		}
		n, _ := strconv.Atoi(mm[1])
		if n > versionActual() && n > mejor {
			mejor, ruta = n, filepath.Join(dir, e.Name())
		}
	}
	if ruta == "" {
		return false
	}
	marca := filepath.Join(dir, fmt.Sprintf("intentado_V%d", mejor))
	if _, err := os.Stat(marca); err == nil {
		return false
	}
	esperado, err := os.ReadFile(ruta + ".sha256")
	if err != nil {
		return false
	}
	if s, err := sha256Archivo(ruta); err != nil || !strings.EqualFold(s, strings.TrimSpace(string(esperado))) {
		return false
	}
	if _, motivo := validarSetup(ruta); motivo != "" {
		return false
	}
	_ = os.WriteFile(marca, []byte(time.Now().Format(time.RFC3339)), 0o644)
	return exec.Command(ruta, "/S", "/actualizar").Start() == nil
}
