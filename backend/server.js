const express = require('express');
const cors = require('cors');
const postRoutes = require('./routes/postRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const APP_VERSION = "0.3.2"; // Versión dinámica para el header

// Middlewares
app.use(cors());
app.use(express.json());

// --- RUTAS DE LA API ---

// 1. Endpoint para obtener la versión del sistema
app.get('/api/v1/version', (req, res) => {
    res.json({ version: APP_VERSION });
});

// 2. Rutas del módulo de Posts (Controller -> Service -> Repository -> Model)
app.use('/api/v1', postRoutes);

// 3. Rutas del módulo de Autenticación (Controller -> Service)
app.use('/api/v1', authRoutes);


// Ruta raíz de bienvenida
app.get('/', (req, res) => {
    res.json({ message: "¡Bienvenido al backend de Devlog CMS!" });
});

// Arrancar el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});