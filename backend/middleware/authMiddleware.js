const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/auth');

function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token no proporcionado.' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // { id, username, role }
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido o expirado.' });
    }
}

function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'administrador') {
        return res.status(403).json({ error: 'Acceso denegado: se requiere rol de administrador.' });
    }
    next();
}

module.exports = { verifyToken, requireAdmin };