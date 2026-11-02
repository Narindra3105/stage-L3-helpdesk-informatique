const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const AppError = require('../utils/AppError');

const DOSSIER = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(DOSSIER, { recursive: true });

const EXTENSIONS = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'application/pdf': '.pdf',
    'text/plain': '.txt',
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, DOSSIER),
    filename: (req, file, cb) =>
        cb(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`),
});

const fileFilter = (req, file, cb) => {
    if (!EXTENSIONS[file.mimetype]) {
        return cb(new AppError('Type de fichier non autorisé (images, PDF ou texte)', 400));
    }
    cb(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024, files: 3 },
}).array('fichiers', 3);

const uploadFichiers = (req, res, next) => {
    upload(req, res, (err) => {
        if (!err) {
            return next();
        }
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return next(new AppError('Fichier trop volumineux (5 Mo maximum)', 400));
            }
            if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
                return next(new AppError('3 fichiers maximum par envoi', 400));
            }
        }
        next(err);
    });
};

module.exports = { uploadFichiers, DOSSIER };