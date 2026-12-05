const SECTION_LIMITS = {
    technologies: 128,
    projects: 256,
    certificates: 256
};

const FIELD_LIMITS = {
    profile: {
        nombre: 32,
        titulo: 48,
        descripcion: 256
    },
    technology: {
        nombre: 16,
        descripcion: 32,
        minProgreso: 0,
        maxProgreso: 100
    },
    project: {
        tipo_aplicacion: 32,
        nombre: 48,
        descripcion: 128,
        tipo_proyecto: 32,
        link_repositorio: 128,
        maxTags: 5,
        tagMaxLength: 16
    },
    certificate: {
        nombre: 64,
        descripcion: 256
    },
    contact: {
        nombre: 32,
        link: 256
    }
};

/**
 * Valida una fecha en formato dd/mm/aaaa y la convierte a YYYY-MM-DD para MySQL.
 */
function parseDdMmYyyyToSqlDate(dateStr, fieldLabel = 'fecha') {
    const clean = String(dateStr || '').trim();
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(clean);
    if (!match) {
        throw new Error(`El campo ${fieldLabel} debe tener el formato dd/mm/aaaa.`);
    }

    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);

    const parsed = new Date(year, month - 1, day);
    if (
        parsed.getFullYear() !== year ||
        parsed.getMonth() !== month - 1 ||
        parsed.getDate() !== day
    ) {
        throw new Error(`El campo ${fieldLabel} no es una fecha válida.`);
    }

    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
}

function getTodaySqlDate() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

module.exports = {
    SECTION_LIMITS,
    FIELD_LIMITS,
    parseDdMmYyyyToSqlDate,
    getTodaySqlDate
};
