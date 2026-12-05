const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOADS_ROOT = path.join(__dirname, '..', 'uploads');
const IMAGES_DIR = path.join(UPLOADS_ROOT, 'images');
const PDFS_DIR = path.join(UPLOADS_ROOT, 'pdfs');

fs.mkdirSync(IMAGES_DIR, { recursive: true });
fs.mkdirSync(PDFS_DIR, { recursive: true });

const ALLOWED_IMAGE_MIMES = new Set([
    'image/png',
    'image/webp',
    'image/jpeg',
    'image/jpg'
]);
const ALLOWED_IMAGE_EXTS = new Set(['.png', '.webp', '.jpeg', '.jpg']);

const storage = multer.diskStorage({
    destination(req, file, cb) {
        if (file.fieldname === 'documento_pdf') {
            return cb(null, PDFS_DIR);
        }
        return cb(null, IMAGES_DIR);
    },
    filename(req, file, cb) {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    }
});

function fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();

    if (file.fieldname === 'documento_pdf') {
        if (mime === 'application/pdf' && ext === '.pdf') {
            return cb(null, true);
        }
        return cb(new Error('El documento del certificado debe ser un archivo PDF (.pdf).'));
    }

    if (ALLOWED_IMAGE_MIMES.has(mime) && ALLOWED_IMAGE_EXTS.has(ext)) {
        return cb(null, true);
    }

    return cb(new Error('Formato de imagen no permitido. Usa PNG, WEBP, JPG o JPEG.'));
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB máximo
    }
});

/**
 * Envuelve un middleware de multer para devolver errores JSON 400 limpios.
 */
function withUploadErrorHandling(multerMiddleware) {
    return (req, res, next) => {
        multerMiddleware(req, res, (err) => {
            if (err) {
                return res.status(400).json({ error: err.message || 'Error al subir archivo.' });
            }
            next();
        });
    };
}

/**
 * Convierte el archivo subido por multer en una ruta pública relativa (/uploads/...).
 */
function toPublicUploadPath(file) {
    if (!file) return null;
    const folder = file.fieldname === 'documento_pdf' ? 'pdfs' : 'images';
    return `/uploads/${folder}/${file.filename}`;
}

/**
 * Elimina de forma segura un archivo previamente guardado en backend/uploads/.
 */
function deleteUploadedFile(filePath) {
    if (!filePath || typeof filePath !== 'string') return;
    const normalized = filePath.replace(/\\/g, '/').replace(/^\/+/, '');
    if (!normalized.startsWith('uploads/')) return;

    const relativeInsideUploads = normalized.slice('uploads/'.length);
    const fullPath = path.resolve(UPLOADS_ROOT, relativeInsideUploads);
    if (!fullPath.startsWith(path.resolve(UPLOADS_ROOT))) return;

    try {
        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
        }
    } catch (err) {
        console.error('No se pudo eliminar el archivo antiguo:', err.message);
    }
}

module.exports = {
    UPLOADS_ROOT,
    uploadProfileImage: withUploadErrorHandling(upload.single('imagen_perfil')),
    uploadImage: withUploadErrorHandling(upload.single('imagen')),
    uploadCertificateFiles: withUploadErrorHandling(
        upload.fields([
            { name: 'imagen', maxCount: 1 },
            { name: 'documento_pdf', maxCount: 1 }
        ])
    ),
    toPublicUploadPath,
    deleteUploadedFile
};
