const pool = require('../config/db');

class PostRepository {
    // 1. Obtener todos los posts (con paginación y sus etiquetas unidas)
    async findAll(limit = 5, offset = 0) {
        const query = `
            SELECT p.id, p.title, p.description, 
                   DATE_FORMAT(p.created_at, '%d/%m/%Y') AS date,
                   GROUP_CONCAT(t.name) AS tags
            FROM posts p
            LEFT JOIN post_tags pt ON p.id = pt.post_id
            LEFT JOIN tags t ON pt.tag_id = t.id
            GROUP BY p.id
            ORDER BY p.id DESC
            LIMIT ? OFFSET ?;
        `;
        // Pasamos los parámetros de forma segura (evita inyección SQL)
        const [rows] = await pool.query(query, [limit, offset]);
        return rows;
    }

    // 2. Obtener un post específico por su ID (para la vista detallada)
    async findById(id) {
        const query = `
            SELECT p.id, p.title, p.description, p.content,
                   DATE_FORMAT(p.created_at, '%d/%m/%Y') AS date,
                   GROUP_CONCAT(t.name) AS tags
            FROM posts p
            LEFT JOIN post_tags pt ON p.id = pt.post_id
            LEFT JOIN tags t ON pt.tag_id = t.id
            WHERE p.id = ?
            GROUP BY p.id;
        `;
        const [rows] = await pool.query(query, [id]);
        return rows[0]; // Retorna el post único o undefined si no existe
    }

    // 3. Crear un nuevo post
    async create(postData) {
        const { title, description, content } = postData;
        const query = `INSERT INTO posts (title, description, content) VALUES (?, ?, ?)`;
        const [result] = await pool.query(query, [title, description, content]);
        return result.insertId; // Retorna el ID del post recién creado
    }

    // 4. Eliminar un post por ID
    async delete(id) {
        const query = `DELETE FROM posts WHERE id = ?`;
        const [result] = await pool.query(query, [id]);
        return result.affectedRows; // Retorna cuántas filas fueron borradas
    }
}

module.exports = new PostRepository();