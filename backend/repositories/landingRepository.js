const pool = require('../config/db');

class LandingRepository {
    // ------------------------------------------------------------------------
    // A. PERFIL / INTRODUCCIÓN
    // ------------------------------------------------------------------------
    async getProfile() {
        const [rows] = await pool.query(
            `SELECT id, nombre, titulo, descripcion,
                    DATE_FORMAT(fecha_actualizacion, '%d/%m/%Y') AS fecha_actualizacion,
                    imagen_perfil
             FROM landing_profile
             WHERE id = 1
             LIMIT 1`
        );
        return rows[0] || null;
    }

    async upsertProfile({ nombre, titulo, descripcion, fechaActualizacionSql, imagenPerfil }) {
        await pool.query(
            `INSERT INTO landing_profile (id, nombre, titulo, descripcion, fecha_actualizacion, imagen_perfil)
             VALUES (1, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
                nombre = VALUES(nombre),
                titulo = VALUES(titulo),
                descripcion = VALUES(descripcion),
                fecha_actualizacion = VALUES(fecha_actualizacion),
                imagen_perfil = VALUES(imagen_perfil)`,
            [nombre, titulo, descripcion, fechaActualizacionSql, imagenPerfil]
        );
        return this.getProfile();
    }

    // ------------------------------------------------------------------------
    // B. DESCRIPCIONES DE SECCIÓN
    // ------------------------------------------------------------------------
    async getSections() {
        const [rows] = await pool.query(
            `SELECT section_key, descripcion FROM landing_sections`
        );
        const sections = {};
        for (const row of rows) {
            sections[row.section_key] = row.descripcion;
        }
        return sections;
    }

    async upsertSection(sectionKey, descripcion) {
        await pool.query(
            `INSERT INTO landing_sections (section_key, descripcion)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion)`,
            [sectionKey, descripcion]
        );
        return { section_key: sectionKey, descripcion };
    }

    // ------------------------------------------------------------------------
    // C. TECNOLOGÍAS
    // ------------------------------------------------------------------------
    async getAllTechnologies() {
        const [rows] = await pool.query(
            `SELECT id, nombre, descripcion, progreso, imagen
             FROM technologies
             ORDER BY id ASC`
        );
        return rows;
    }

    async getTechnologyById(id) {
        const [rows] = await pool.query(
            `SELECT id, nombre, descripcion, progreso, imagen
             FROM technologies
             WHERE id = ?
             LIMIT 1`,
            [id]
        );
        return rows[0] || null;
    }

    async createTechnology({ nombre, descripcion, progreso, imagen }) {
        const [result] = await pool.query(
            `INSERT INTO technologies (nombre, descripcion, progreso, imagen)
             VALUES (?, ?, ?, ?)`,
            [nombre, descripcion, progreso, imagen]
        );
        return this.getTechnologyById(result.insertId);
    }

    async updateTechnology(id, { nombre, descripcion, progreso, imagen }) {
        const [result] = await pool.query(
            `UPDATE technologies
             SET nombre = ?, descripcion = ?, progreso = ?, imagen = ?
             WHERE id = ?`,
            [nombre, descripcion, progreso, imagen, id]
        );
        if (result.affectedRows === 0) return null;
        return this.getTechnologyById(id);
    }

    async deleteTechnology(id) {
        const [result] = await pool.query(`DELETE FROM technologies WHERE id = ?`, [id]);
        return result.affectedRows;
    }

    // ------------------------------------------------------------------------
    // D. PROYECTOS DESTACADOS
    // ------------------------------------------------------------------------
    async getAllProjects() {
        const [rows] = await pool.query(
            `SELECT p.id, p.tipo_aplicacion,
                    DATE_FORMAT(p.fecha_lanzamiento, '%d/%m/%Y') AS fecha_lanzamiento,
                    p.nombre, p.descripcion, p.tipo_proyecto, p.link_repositorio, p.imagen,
                    GROUP_CONCAT(t.name ORDER BY t.id ASC) AS tags
             FROM projects p
             LEFT JOIN project_tags pt ON p.id = pt.project_id
             LEFT JOIN tags t ON pt.tag_id = t.id
             GROUP BY p.id
             ORDER BY p.fecha_lanzamiento DESC, p.id DESC`
        );
        return rows.map((row) => ({
            ...row,
            tags: row.tags ? row.tags.split(',').filter(Boolean) : []
        }));
    }

    async getProjectById(id) {
        const [rows] = await pool.query(
            `SELECT p.id, p.tipo_aplicacion,
                    DATE_FORMAT(p.fecha_lanzamiento, '%d/%m/%Y') AS fecha_lanzamiento,
                    p.nombre, p.descripcion, p.tipo_proyecto, p.link_repositorio, p.imagen,
                    GROUP_CONCAT(t.name ORDER BY t.id ASC) AS tags
             FROM projects p
             LEFT JOIN project_tags pt ON p.id = pt.project_id
             LEFT JOIN tags t ON pt.tag_id = t.id
             WHERE p.id = ?
             GROUP BY p.id`,
            [id]
        );
        if (!rows[0]) return null;
        return {
            ...rows[0],
            tags: rows[0].tags ? rows[0].tags.split(',').filter(Boolean) : []
        };
    }

    async _syncProjectTags(conn, projectId, tags) {
        await conn.query(`DELETE FROM project_tags WHERE project_id = ?`, [projectId]);
        for (const tagName of tags) {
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
                    `INSERT IGNORE INTO project_tags (project_id, tag_id) VALUES (?, ?)`,
                    [projectId, tagRows[0].id]
                );
            }
        }
    }

    async createProject({ tipo_aplicacion, fecha_lanzamiento_sql, nombre, descripcion, tipo_proyecto, link_repositorio, imagen, tags }) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.query(
                `INSERT INTO projects (tipo_aplicacion, fecha_lanzamiento, nombre, descripcion, tipo_proyecto, link_repositorio, imagen)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [tipo_aplicacion, fecha_lanzamiento_sql, nombre, descripcion, tipo_proyecto, link_repositorio, imagen]
            );
            const projectId = result.insertId;
            await this._syncProjectTags(conn, projectId, tags);
            await conn.commit();
            return this.getProjectById(projectId);
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async updateProject(id, { tipo_aplicacion, fecha_lanzamiento_sql, nombre, descripcion, tipo_proyecto, link_repositorio, imagen, tags }) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.query(
                `UPDATE projects
                 SET tipo_aplicacion = ?, fecha_lanzamiento = ?, nombre = ?, descripcion = ?,
                     tipo_proyecto = ?, link_repositorio = ?, imagen = ?
                 WHERE id = ?`,
                [tipo_aplicacion, fecha_lanzamiento_sql, nombre, descripcion, tipo_proyecto, link_repositorio, imagen, id]
            );
            if (result.affectedRows === 0) {
                await conn.rollback();
                return null;
            }
            await this._syncProjectTags(conn, id, tags);
            await conn.commit();
            return this.getProjectById(id);
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async deleteProject(id) {
        const [result] = await pool.query(`DELETE FROM projects WHERE id = ?`, [id]);
        return result.affectedRows;
    }

    // ------------------------------------------------------------------------
    // E. CERTIFICADOS Y LOGROS
    // ------------------------------------------------------------------------
    async getAllCertificates() {
        const [rows] = await pool.query(
            `SELECT id,
                    DATE_FORMAT(fecha_obtencion, '%d/%m/%Y') AS fecha_obtencion,
                    nombre, descripcion, imagen, documento_pdf
             FROM certificates
             ORDER BY fecha_obtencion DESC, id DESC`
        );
        return rows;
    }

    async getCertificateById(id) {
        const [rows] = await pool.query(
            `SELECT id,
                    DATE_FORMAT(fecha_obtencion, '%d/%m/%Y') AS fecha_obtencion,
                    nombre, descripcion, imagen, documento_pdf
             FROM certificates
             WHERE id = ?
             LIMIT 1`,
            [id]
        );
        return rows[0] || null;
    }

    async createCertificate({ fecha_obtencion_sql, nombre, descripcion, imagen, documento_pdf }) {
        const [result] = await pool.query(
            `INSERT INTO certificates (fecha_obtencion, nombre, descripcion, imagen, documento_pdf)
             VALUES (?, ?, ?, ?, ?)`,
            [fecha_obtencion_sql, nombre, descripcion, imagen, documento_pdf]
        );
        return this.getCertificateById(result.insertId);
    }

    async updateCertificate(id, { fecha_obtencion_sql, nombre, descripcion, imagen, documento_pdf }) {
        const [result] = await pool.query(
            `UPDATE certificates
             SET fecha_obtencion = ?, nombre = ?, descripcion = ?, imagen = ?, documento_pdf = ?
             WHERE id = ?`,
            [fecha_obtencion_sql, nombre, descripcion, imagen, documento_pdf, id]
        );
        if (result.affectedRows === 0) return null;
        return this.getCertificateById(id);
    }

    async deleteCertificate(id) {
        const [result] = await pool.query(`DELETE FROM certificates WHERE id = ?`, [id]);
        return result.affectedRows;
    }

    // ------------------------------------------------------------------------
    // F. FOOTER DE CONTACTO
    // ------------------------------------------------------------------------
    async getAllContacts() {
        const [rows] = await pool.query(
            `SELECT id, nombre, link, imagen
             FROM contacts
             ORDER BY id ASC`
        );
        return rows;
    }

    async getContactById(id) {
        const [rows] = await pool.query(
            `SELECT id, nombre, link, imagen
             FROM contacts
             WHERE id = ?
             LIMIT 1`,
            [id]
        );
        return rows[0] || null;
    }

    async createContact({ nombre, link, imagen }) {
        const [result] = await pool.query(
            `INSERT INTO contacts (nombre, link, imagen)
             VALUES (?, ?, ?)`,
            [nombre, link, imagen]
        );
        return this.getContactById(result.insertId);
    }

    async updateContact(id, { nombre, link, imagen }) {
        const [result] = await pool.query(
            `UPDATE contacts
             SET nombre = ?, link = ?, imagen = ?
             WHERE id = ?`,
            [nombre, link, imagen, id]
        );
        if (result.affectedRows === 0) return null;
        return this.getContactById(id);
    }

    async deleteContact(id) {
        const [result] = await pool.query(`DELETE FROM contacts WHERE id = ?`, [id]);
        return result.affectedRows;
    }
}

module.exports = new LandingRepository();
