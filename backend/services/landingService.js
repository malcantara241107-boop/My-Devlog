const landingRepository = require('../repositories/landingRepository');
const {
    SECTION_LIMITS,
    FIELD_LIMITS,
    parseDdMmYyyyToSqlDate,
    getTodaySqlDate
} = require('../models/landingModel');
const { toPublicUploadPath, deleteUploadedFile } = require('../middleware/uploadMiddleware');

function validateRequiredString(value, fieldLabel, maxLength) {
    const clean = String(value ?? '').trim();
    if (!clean) {
        throw new Error(`El campo ${fieldLabel} es obligatorio.`);
    }
    if (clean.length > maxLength) {
        throw new Error(`El campo ${fieldLabel} no puede exceder ${maxLength} caracteres.`);
    }
    return clean;
}

function normalizeAndValidateTags(rawTags) {
    let parsed = [];
    if (Array.isArray(rawTags)) {
        parsed = rawTags;
    } else if (typeof rawTags === 'string') {
        const trimmed = rawTags.trim();
        if (trimmed.startsWith('[')) {
            try {
                const json = JSON.parse(trimmed);
                if (Array.isArray(json)) parsed = json;
            } catch {
                throw new Error('Formato de tags inválido.');
            }
        } else if (trimmed !== '') {
            parsed = trimmed.split(',');
        }
    }

    const uniqueTags = [];
    const seen = new Set();
    for (const item of parsed) {
        const cleanTag = String(item || '').trim().toLowerCase();
        if (!cleanTag) continue;
        if (cleanTag.length > FIELD_LIMITS.project.tagMaxLength) {
            throw new Error(`Cada tag puede tener máximo ${FIELD_LIMITS.project.tagMaxLength} caracteres.`);
        }
        if (!seen.has(cleanTag)) {
            seen.add(cleanTag);
            uniqueTags.push(cleanTag);
        }
    }

    if (uniqueTags.length > FIELD_LIMITS.project.maxTags) {
        throw new Error(`Se permite un máximo de ${FIELD_LIMITS.project.maxTags} tags por proyecto.`);
    }

    return uniqueTags;
}

class LandingService {
    async getAllLandingData() {
        const [profile, sections, technologies, projects, certificates, contacts] = await Promise.all([
            landingRepository.getProfile(),
            landingRepository.getSections(),
            landingRepository.getAllTechnologies(),
            landingRepository.getAllProjects(),
            landingRepository.getAllCertificates(),
            landingRepository.getAllContacts()
        ]);

        return {
            profile,
            sections,
            technologies,
            projects,
            certificates,
            contacts
        };
    }

    // ------------------------------------------------------------------------
    // A. PERFIL / INTRODUCCIÓN
    // ------------------------------------------------------------------------
    async getProfile() {
        return landingRepository.getProfile();
    }

    async updateProfile(data, file) {
        const uploadedPath = toPublicUploadPath(file);
        try {
            const nombre = validateRequiredString(data.nombre, 'nombre', FIELD_LIMITS.profile.nombre);
            const titulo = validateRequiredString(data.titulo, 'título', FIELD_LIMITS.profile.titulo);
            const descripcion = validateRequiredString(data.descripcion, 'descripción', FIELD_LIMITS.profile.descripcion);

            const existing = await landingRepository.getProfile();
            const imagenPerfil = uploadedPath || existing?.imagen_perfil;
            if (!imagenPerfil) {
                throw new Error('La imagen de perfil es obligatoria.');
            }

            // Actualizar fecha automáticamente si cambió la descripción (o si no existía registro)
            const descripcionChanged = !existing || existing.descripcion !== descripcion;
            const fechaActualizacionSql = descripcionChanged
                ? getTodaySqlDate()
                : parseDdMmYyyyToSqlDate(existing.fecha_actualizacion, 'fecha_actualizacion');

            const updated = await landingRepository.upsertProfile({
                nombre,
                titulo,
                descripcion,
                fechaActualizacionSql,
                imagenPerfil
            });

            if (uploadedPath && existing?.imagen_perfil && existing.imagen_perfil !== uploadedPath) {
                deleteUploadedFile(existing.imagen_perfil);
            }

            return updated;
        } catch (err) {
            if (uploadedPath) deleteUploadedFile(uploadedPath);
            throw err;
        }
    }

    // ------------------------------------------------------------------------
    // B. DESCRIPCIONES DE SECCIÓN
    // ------------------------------------------------------------------------
    async updateSectionDescription(sectionKey, descripcion) {
        if (!Object.prototype.hasOwnProperty.call(SECTION_LIMITS, sectionKey)) {
            throw new Error('Sección no válida.');
        }
        const maxLen = SECTION_LIMITS[sectionKey];
        const cleanDesc = validateRequiredString(descripcion, 'descripción de sección', maxLen);
        return landingRepository.upsertSection(sectionKey, cleanDesc);
    }

    // ------------------------------------------------------------------------
    // C. TECNOLOGÍAS
    // ------------------------------------------------------------------------
    async getTechnologies() {
        return landingRepository.getAllTechnologies();
    }

    async createTechnology(data, file) {
        const uploadedPath = toPublicUploadPath(file);
        try {
            if (!uploadedPath) {
                throw new Error('La imagen de la tecnología es obligatoria.');
            }
            const nombre = validateRequiredString(data.nombre, 'nombre', FIELD_LIMITS.technology.nombre);
            const descripcion = validateRequiredString(data.descripcion, 'descripción', FIELD_LIMITS.technology.descripcion);
            const progreso = Number(data.progreso);
            if (!Number.isInteger(progreso) || progreso < FIELD_LIMITS.technology.minProgreso || progreso > FIELD_LIMITS.technology.maxProgreso) {
                throw new Error('El progreso debe ser un número entero entre 0 y 100.');
            }

            return await landingRepository.createTechnology({
                nombre,
                descripcion,
                progreso,
                imagen: uploadedPath
            });
        } catch (err) {
            if (uploadedPath) deleteUploadedFile(uploadedPath);
            throw err;
        }
    }

    async updateTechnology(id, data, file) {
        const uploadedPath = toPublicUploadPath(file);
        try {
            const existing = await landingRepository.getTechnologyById(id);
            if (!existing) {
                throw new Error('Tecnología no encontrada.');
            }

            const nombre = validateRequiredString(data.nombre, 'nombre', FIELD_LIMITS.technology.nombre);
            const descripcion = validateRequiredString(data.descripcion, 'descripción', FIELD_LIMITS.technology.descripcion);
            const progreso = Number(data.progreso);
            if (!Number.isInteger(progreso) || progreso < FIELD_LIMITS.technology.minProgreso || progreso > FIELD_LIMITS.technology.maxProgreso) {
                throw new Error('El progreso debe ser un número entero entre 0 y 100.');
            }

            const imagen = uploadedPath || existing.imagen;
            const updated = await landingRepository.updateTechnology(id, {
                nombre,
                descripcion,
                progreso,
                imagen
            });

            if (uploadedPath && existing.imagen !== uploadedPath) {
                deleteUploadedFile(existing.imagen);
            }

            return updated;
        } catch (err) {
            if (uploadedPath) deleteUploadedFile(uploadedPath);
            throw err;
        }
    }

    async deleteTechnology(id) {
        const existing = await landingRepository.getTechnologyById(id);
        if (!existing) {
            throw new Error('Tecnología no encontrada.');
        }
        await landingRepository.deleteTechnology(id);
        deleteUploadedFile(existing.imagen);
        return { message: 'Tecnología eliminada correctamente.' };
    }

    // ------------------------------------------------------------------------
    // D. PROYECTOS DESTACADOS
    // ------------------------------------------------------------------------
    async getProjects() {
        return landingRepository.getAllProjects();
    }

    async createProject(data, file) {
        const uploadedPath = toPublicUploadPath(file);
        try {
            if (!uploadedPath) {
                throw new Error('La imagen del proyecto es obligatoria.');
            }

            const tipo_aplicacion = validateRequiredString(data.tipo_aplicacion, 'tipo de aplicación', FIELD_LIMITS.project.tipo_aplicacion);
            const fecha_lanzamiento_sql = parseDdMmYyyyToSqlDate(data.fecha_lanzamiento, 'fecha de lanzamiento');
            const nombre = validateRequiredString(data.nombre, 'nombre', FIELD_LIMITS.project.nombre);
            const descripcion = validateRequiredString(data.descripcion, 'descripción', FIELD_LIMITS.project.descripcion);
            const tipo_proyecto = validateRequiredString(data.tipo_proyecto, 'tipo de proyecto', FIELD_LIMITS.project.tipo_proyecto);
            const link_repositorio = validateRequiredString(data.link_repositorio, 'link del repositorio', FIELD_LIMITS.project.link_repositorio);
            const tags = normalizeAndValidateTags(data.tags);

            return await landingRepository.createProject({
                tipo_aplicacion,
                fecha_lanzamiento_sql,
                nombre,
                descripcion,
                tipo_proyecto,
                link_repositorio,
                imagen: uploadedPath,
                tags
            });
        } catch (err) {
            if (uploadedPath) deleteUploadedFile(uploadedPath);
            throw err;
        }
    }

    async updateProject(id, data, file) {
        const uploadedPath = toPublicUploadPath(file);
        try {
            const existing = await landingRepository.getProjectById(id);
            if (!existing) {
                throw new Error('Proyecto no encontrado.');
            }

            const tipo_aplicacion = validateRequiredString(data.tipo_aplicacion, 'tipo de aplicación', FIELD_LIMITS.project.tipo_aplicacion);
            const fecha_lanzamiento_sql = parseDdMmYyyyToSqlDate(data.fecha_lanzamiento, 'fecha de lanzamiento');
            const nombre = validateRequiredString(data.nombre, 'nombre', FIELD_LIMITS.project.nombre);
            const descripcion = validateRequiredString(data.descripcion, 'descripción', FIELD_LIMITS.project.descripcion);
            const tipo_proyecto = validateRequiredString(data.tipo_proyecto, 'tipo de proyecto', FIELD_LIMITS.project.tipo_proyecto);
            const link_repositorio = validateRequiredString(data.link_repositorio, 'link del repositorio', FIELD_LIMITS.project.link_repositorio);
            const tags = normalizeAndValidateTags(data.tags);

            const imagen = uploadedPath || existing.imagen;
            const updated = await landingRepository.updateProject(id, {
                tipo_aplicacion,
                fecha_lanzamiento_sql,
                nombre,
                descripcion,
                tipo_proyecto,
                link_repositorio,
                imagen,
                tags
            });

            if (uploadedPath && existing.imagen !== uploadedPath) {
                deleteUploadedFile(existing.imagen);
            }

            return updated;
        } catch (err) {
            if (uploadedPath) deleteUploadedFile(uploadedPath);
            throw err;
        }
    }

    async deleteProject(id) {
        const existing = await landingRepository.getProjectById(id);
        if (!existing) {
            throw new Error('Proyecto no encontrado.');
        }
        await landingRepository.deleteProject(id);
        deleteUploadedFile(existing.imagen);
        return { message: 'Proyecto eliminado correctamente.' };
    }

    // ------------------------------------------------------------------------
    // E. CERTIFICADOS Y LOGROS
    // ------------------------------------------------------------------------
    async getCertificates() {
        return landingRepository.getAllCertificates();
    }

    async createCertificate(data, files) {
        const imageFile = files?.imagen?.[0];
        const pdfFile = files?.documento_pdf?.[0];
        const imagePath = toPublicUploadPath(imageFile);
        const pdfPath = toPublicUploadPath(pdfFile);

        try {
            if (!imagePath) {
                throw new Error('La imagen miniatura del certificado es obligatoria.');
            }
            if (!pdfPath) {
                throw new Error('El documento PDF del certificado es obligatorio.');
            }

            const fecha_obtencion_sql = parseDdMmYyyyToSqlDate(data.fecha_obtencion, 'fecha de obtención');
            const nombre = validateRequiredString(data.nombre, 'nombre', FIELD_LIMITS.certificate.nombre);
            const descripcion = validateRequiredString(data.descripcion, 'descripción', FIELD_LIMITS.certificate.descripcion);

            return await landingRepository.createCertificate({
                fecha_obtencion_sql,
                nombre,
                descripcion,
                imagen: imagePath,
                documento_pdf: pdfPath
            });
        } catch (err) {
            if (imagePath) deleteUploadedFile(imagePath);
            if (pdfPath) deleteUploadedFile(pdfPath);
            throw err;
        }
    }

    async updateCertificate(id, data, files) {
        const imageFile = files?.imagen?.[0];
        const pdfFile = files?.documento_pdf?.[0];
        const imagePath = toPublicUploadPath(imageFile);
        const pdfPath = toPublicUploadPath(pdfFile);

        try {
            const existing = await landingRepository.getCertificateById(id);
            if (!existing) {
                throw new Error('Certificado no encontrado.');
            }

            const fecha_obtencion_sql = parseDdMmYyyyToSqlDate(data.fecha_obtencion, 'fecha de obtención');
            const nombre = validateRequiredString(data.nombre, 'nombre', FIELD_LIMITS.certificate.nombre);
            const descripcion = validateRequiredString(data.descripcion, 'descripción', FIELD_LIMITS.certificate.descripcion);

            const imagen = imagePath || existing.imagen;
            const documento_pdf = pdfPath || existing.documento_pdf;

            const updated = await landingRepository.updateCertificate(id, {
                fecha_obtencion_sql,
                nombre,
                descripcion,
                imagen,
                documento_pdf
            });

            if (imagePath && existing.imagen !== imagePath) {
                deleteUploadedFile(existing.imagen);
            }
            if (pdfPath && existing.documento_pdf !== pdfPath) {
                deleteUploadedFile(existing.documento_pdf);
            }

            return updated;
        } catch (err) {
            if (imagePath) deleteUploadedFile(imagePath);
            if (pdfPath) deleteUploadedFile(pdfPath);
            throw err;
        }
    }

    async deleteCertificate(id) {
        const existing = await landingRepository.getCertificateById(id);
        if (!existing) {
            throw new Error('Certificado no encontrado.');
        }
        await landingRepository.deleteCertificate(id);
        deleteUploadedFile(existing.imagen);
        deleteUploadedFile(existing.documento_pdf);
        return { message: 'Certificado eliminado correctamente.' };
    }

    // ------------------------------------------------------------------------
    // F. FOOTER DE CONTACTO
    // ------------------------------------------------------------------------
    async getContacts() {
        return landingRepository.getAllContacts();
    }

    async createContact(data, file) {
        const uploadedPath = toPublicUploadPath(file);
        try {
            if (!uploadedPath) {
                throw new Error('La imagen/ícono del contacto es obligatoria.');
            }
            const nombre = validateRequiredString(data.nombre, 'nombre', FIELD_LIMITS.contact.nombre);
            const link = validateRequiredString(data.link, 'link', FIELD_LIMITS.contact.link);

            return await landingRepository.createContact({
                nombre,
                link,
                imagen: uploadedPath
            });
        } catch (err) {
            if (uploadedPath) deleteUploadedFile(uploadedPath);
            throw err;
        }
    }

    async updateContact(id, data, file) {
        const uploadedPath = toPublicUploadPath(file);
        try {
            const existing = await landingRepository.getContactById(id);
            if (!existing) {
                throw new Error('Contacto no encontrado.');
            }

            const nombre = validateRequiredString(data.nombre, 'nombre', FIELD_LIMITS.contact.nombre);
            const link = validateRequiredString(data.link, 'link', FIELD_LIMITS.contact.link);
            const imagen = uploadedPath || existing.imagen;

            const updated = await landingRepository.updateContact(id, {
                nombre,
                link,
                imagen
            });

            if (uploadedPath && existing.imagen !== uploadedPath) {
                deleteUploadedFile(existing.imagen);
            }

            return updated;
        } catch (err) {
            if (uploadedPath) deleteUploadedFile(uploadedPath);
            throw err;
        }
    }

    async deleteContact(id) {
        const existing = await landingRepository.getContactById(id);
        if (!existing) {
            throw new Error('Contacto no encontrado.');
        }
        await landingRepository.deleteContact(id);
        deleteUploadedFile(existing.imagen);
        return { message: 'Contacto eliminado correctamente.' };
    }
}

module.exports = new LandingService();
