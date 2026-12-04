const pool = require('../config/db');

class UserRepository {
    async findByEmail(email) {
        const [rows] = await pool.query(
            'SELECT id, email, username, password_hash, role FROM users WHERE email = ? LIMIT 1',
            [email]
        );
        return rows[0];
    }

    async findByEmailOrUsername(email, username) {
        const [rows] = await pool.query(
            'SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1',
            [email, username]
        );
        return rows[0];
    }

    async create({ email, username, passwordHash }) {
        const [result] = await pool.query(
            `INSERT INTO users (email, username, password_hash, role)
             VALUES (?, ?, ?, 'visitante')`,
            [email, username, passwordHash]
        );
        return result.insertId;
    }
}

module.exports = new UserRepository();