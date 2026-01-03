require('dotenv').config(); // <--- 1. Cargar variables de entorno
const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();

// 2. Configuración Dinámica (Si no hay .env, usa valores por defecto)
const PORT = process.env.PORT || 4000;
const SECRET_KEY = process.env.JWT_SECRET || "DEV_SECRET_KEY_UNSAFE"; 
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';

app.use(express.json());

// 3. CORS Configurado desde entorno
app.use(cors({ 
    origin: ALLOWED_ORIGIN, 
    credentials: true 
}));

app.use(cookieParser());

// Base de datos de usuarios Mock
const USERS = {
    "admin": "password123",
    "dev": "code4life"
};

// Endpoint de Login
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!USERS[username] || USERS[username] !== password) {
        return res.status(401).json({ error: "Credenciales inválidas" });
    }

    // Firmar con la llave del .env
    const token = jwt.sign(
        { user: username, role: username === 'admin' ? 'admin' : 'user' },
        SECRET_KEY,
        { expiresIn: '1h' }
    );

    res.cookie('sentinel_token', token, {
        httpOnly: true,
        // secure: process.env.NODE_ENV === 'production', // Ideal para futuro
    });

    console.log(`🔑 [AUTH] Token emitido para: ${username}`);
    res.json({ message: "Login exitoso", token_preview: token.substring(0, 15) + "..." });
});

// Endpoint de Verificación
app.get('/verify', (req, res) => {
    const token = req.cookies.sentinel_token;
    if (!token) return res.status(401).json({ error: "No hay token" });

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        res.json({ status: "Valid", user: decoded });
    } catch (e) {
        res.status(403).json({ error: "Token inválido o expirado" });
    }
});

app.listen(PORT, () => {
    console.log(`🛂 Sentinel Auth Service corriendo en puerto ${PORT}`);
    console.log(`🔒 Origen permitido: ${ALLOWED_ORIGIN}`);
});