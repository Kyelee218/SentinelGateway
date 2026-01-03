package main

import (
	"fmt"
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"time"
)

// CONFIGURACIÓN
const (
	PROXY_PORT   = ":8081"
	TARGET_URL   = "https://dummyjson.com"
	AUTH_SERVICE = "http://localhost:4000/verify"
)

func main() {
	target, _ := url.Parse(TARGET_URL)
	proxy := httputil.NewSingleHostReverseProxy(target)

	// ============================================================
	// 🔧 FIX CRÍTICO: El Silenciador (ModifyResponse)
	// dummyjson.com intenta enviar sus propios permisos CORS ('*').
	// Los borramos para que SOLO valgan los nuestros y el navegador no se confunda.
	// ============================================================
	proxy.ModifyResponse = func(r *http.Response) error {
		r.Header.Del("Access-Control-Allow-Origin")
		r.Header.Del("Access-Control-Allow-Credentials")
		return nil
	}
	// ============================================================

	originalDirector := proxy.Director
	proxy.Director = func(req *http.Request) {
		originalDirector(req)

		// Configuración para HTTPS
		req.URL.Scheme = "https"
		req.URL.Host = target.Host
		req.Host = target.Host

		req.Header.Set("X-Sentinel-Protection", "Active")
	}

	// Middleware de Seguridad (El Portero)
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()

		// ============================================================
		// 🚨 CORS: Los Modales del Navegador
		// ============================================================
		// 1. Permitimos que React (puerto 5173) nos hable
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		// 2. Permitimos el envío de Cookies/Credenciales
		w.Header().Set("Access-Control-Allow-Credentials", "true")
		// 3. Métodos permitidos
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		// 4. Headers permitidos
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Cookie")

		// 5. Si el navegador pregunta "¿Puedo pasar?" (OPTIONS), decimos SÍ y cortamos.
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}
		// ============================================================

		// 1. Extraer la cookie del pasaporte
		cookie, err := r.Cookie("sentinel_token")
		if err != nil {
			w.Header().Set("Content-Type", "text/plain; charset=utf-8")
			w.WriteHeader(http.StatusUnauthorized)
			w.Write([]byte("⛔ ACCESO DENEGADO: No tienes Pasaporte (Token)"))

			logAccess(r, "BLOCKED (No Token)", time.Since(start))
			return
		}

		// 2. Preguntar al Auth Service si el token es válido
		client := &http.Client{Timeout: 2 * time.Second}
		authReq, _ := http.NewRequest("GET", AUTH_SERVICE, nil)
		authReq.AddCookie(cookie)

		resp, err := client.Do(authReq)
		if err != nil || resp.StatusCode != 200 {
			w.Header().Set("Content-Type", "text/plain; charset=utf-8")
			w.WriteHeader(http.StatusForbidden)
			w.Write([]byte("⛔ ACCESO DENEGADO: Pasaporte Falso o Expirado"))

			logAccess(r, "BLOCKED (Invalid Token)", time.Since(start))
			return
		}

		// 3. ¡Aprobado! Dejar pasar al Proxy
		r.Header.Set("X-Sentinel-User", "Verified-Admin")
		logAccess(r, "ALLOWED", time.Since(start))
		proxy.ServeHTTP(w, r)
	})

	fmt.Printf("🛡️ Sentinel Gateway BLINDADO (Con CORS Fix) corriendo en http://localhost%s\n", PROXY_PORT)
	if err := http.ListenAndServe(PROXY_PORT, nil); err != nil {
		log.Fatal(err)
	}
}

func logAccess(r *http.Request, status string, duration time.Duration) {
	color := "\033[32m" // Verde
	if status != "ALLOWED" {
		color = "\033[31m" // Rojo
	}
	reset := "\033[0m"
	fmt.Printf("%s[%s] %s %s (%v)%s\n", color, status, r.Method, r.URL.Path, duration, reset)
}