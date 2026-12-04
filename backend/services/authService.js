const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/userRepository');
const { JWT_SECRET } = require('../config/auth');

class AuthService {
    async register({ email, username, password, confirmPassword }) {
        const cleanEmail = (email || '').trim().toLowerCase();
        const cleanUsername = (username || '').trim();

        if (!cleanEmail || !cleanUsername || !password || !confirmPassword) {
            throw new Error('Todos los campos son obligatorios.');
        }
        if (cleanEmail.length > 48) {
            throw new Error('El correo electrónico no puede exceder 48 caracteres.');
        }
        if (cleanUsername.length > 32) {
            throw new Error('El nombre de usuario no puede exceder 32 caracteres.');
        }
        if (password.length > 16 || password.length < 4) {
            throw new Error('La contraseña debe tener entre 4 y 16 caracteres.');
        }
        if (password !== confirmPassword) {
            throw new Error('Las contraseñas no coinciden.');
        }

        const existing = await userRepository.findByEmailOrUsername(cleanEmail, cleanUsername);
        if (existing) {
            throw new Error('El correo electrónico o nombre de usuario ya está registrado.');
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const id = await userRepository.create({
            email: cleanEmail,
            username: cleanUsername,
            passwordHash
        });

        return {
            id,
            email: cleanEmail,
            username: cleanUsername,
            role: 'visitante',
            message: 'Cuenta registrada como visitante.'
        };
    }

    async login({ email, password }) {
        const cleanEmail = (email || '').trim().toLowerCase();
        if (!cleanEmail || !password) {
            throw new Error('Ingresa tu correo electrónico y contraseña.');
        }

        const user = await userRepository.findByEmail(cleanEmail);
        if (!user) {
            throw new Error('Credenciales inválidas.');
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            throw new Error('Credenciales inválidas.');
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                role: user.role
            }
        };
    }
}

module.exports = new AuthService();