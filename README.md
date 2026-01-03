# 🛡️ Sentinel Gateway - Zero Trust Reverse Proxy

**Sentinel Gateway** is an identity-aware reverse proxy designed to secure internal services. It intercepts traffic, enforces authentication via a dedicated Identity Provider, and sanitizes headers before routing to the destination.

![Tech](https://img.shields.io/badge/Core-Golang-blue)
![Tech](https://img.shields.io/badge/Auth-Node.js-green)
![Tech](https://img.shields.io/badge/Frontend-React-61DAFB)

## 🏗️ Architecture

1.  **Edge Proxy (Go):** Runs on port `:8081`. Intercepts requests, validates JWT cookies, and handles CORS sanitization using `httputil.ReverseProxy`.
2.  **Identity Provider (Node.js):** Runs on port `:4000`. Issues HTTP-Only cookies upon verification.
3.  **Dashboard (React):** A secured UI that fetches data only after successful authentication.

## 🚀 How to Run

```bash
# 1. Start Auth Service
cd auth-service && npm run dev

# 2. Start Proxy
cd edge-proxy && go run main.go

# 3. Start Dashboard
cd dashboard && npm run dev