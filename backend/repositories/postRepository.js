const pool = require('../config/db');

class PostRepository {
    async findAll({ limit = 5, offset = 0, sort = 'recent', tag = '', title = '' }) {
        const whereClauses = [];
        const params = [];

        if (tag && tag.trim() !== '') {
            whereClauses.push(`EXISTS (
                SELECT 1
                FROM post_tags pt_filter
                INNER JOIN tags t_filter ON pt_filter.tag_id = t_filter.id
                WHERE pt_filter.post_id = p.id
                  AND LOWER(t_filter.name) LIKE LOWER(?)
            )`);
            params.push(`%${tag.trim()}%`);
        }

        if (title && title.trim() !== '') {
            whereClauses.push(`LOWER(p.title) LIKE LOWER(?)`);
            params.push(`%${title.trim()}%`);
        }

        const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
        const orderSql = sort === 'oldest' ? 'ORDER BY p.created_at ASC, p.id ASC' : 'ORDER BY p.created_at DESC, p.id DESC';

        const countQuery = `
            SELECT COUNT(*) AS total
            FROM posts p
            ${whereSql};
        `;
        const [countRows] = await pool.query(countQuery, params);
        const total = countRows[0]?.total || 0;

        const dataQuery = `
            SELECT p.id, p.title, p.description, p.views,
                   DATE_FORMAT(p.created_at, '%d/%m/%Y') AS date,
                   GROUP_CONCAT(t.name) AS tags
            FROM posts p
            LEFT JOIN post_tags pt ON p.id = pt.post_id
            LEFT JOIN tags t ON pt.tag_id = t.id
            ${whereSql}
            GROUP BY p.id
            ${orderSql}
            LIMIT ? OFFSET ?;
        `;
        const [rows] = await pool.query(dataQuery, [...params, limit, offset]);
        return { rows, total };
    }

    async findById(id) {
        const query = `
            SELECT p.id, p.title, p.description, p.content, p.views,
                   DATE_FORMAT(p.created_at, '%d/%m/%Y') AS date,
                   GROUP_CONCAT(t.name) AS tags
            FROM posts p
            LEFT JOIN post_tags pt ON p.id = pt.post_id
            LEFT JOIN tags t ON pt.tag_id = t.id
            WHERE p.id = ?
            GROUP BY p.id;
        `;
        const [rows] = await pool.query(query, [id]);
        return rows[0];
    }

    async create({ title, description, content, tags = [] }) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            const [result] = await conn.query(
                `INSERT INTO posts (title, description, content, views) VALUES (?, ?, ?, 0)`,
                [title, description, content]
            );
            const postId = result.insertId;

            const normalizedTags = [...new Set(
                (Array.isArray(tags) ? tags : [])
                    .map(t => String(t).trim().toLowerCase())
                    .filter(Boolean)
            )].slice(0, 5);

            for (const tagName of normalizedTags) {
                await conn.query(
                    `INSERT INTO tags (name) VALUES (?)
                     ON DUPLICATE KEY UPDATE name = name`,
                    [tagName]
                );
                const [tagRows] = await conn.query(
                    `SELECT id FROM tags WHERE name = ? LIMIT 1`,
                    [tagName]
                );
                if (tagRows[0]) {
                    await conn.query(
                        `INSERT IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)`,
                        [postId, tagRows[0].id]
                    );
                }
            }

            await conn.commit();
            return postId;
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    }

    async incrementViews(id) {
        const [result] = await pool.query(
            `UPDATE posts SET views = views + 1 WHERE id = ?`,
            [id]
        );
        if (result.affectedRows === 0) return null;

        const [rows] = await pool.query(
            `SELECT id, views FROM posts WHERE id = ? LIMIT 1`,
            [id]
        );
        return rows[0];
    }

    async delete(id) {
        const [result] = await pool.query(`DELETE FROM posts WHERE id = ?`, [id]);
        return result.affectedRows;
    }
}

module.exports = new PostRepository();