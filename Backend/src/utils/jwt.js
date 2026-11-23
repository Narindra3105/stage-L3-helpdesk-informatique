const jwt = require('jsonwebtoken');

const DUREE_PAR_DEFAUT = '8h';

const genererToken = (utilisateur) => {
    const payload = {
        id: utilisateur.id,
        role: utilisateur.role,
        tv: utilisateur.token_version ?? 0,
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn:
            process.env.JWT_EXPIRES_IN || process.env.JWT_EXPRESS_IN || DUREE_PAR_DEFAUT,
    });
};

const verifierToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = { genererToken, verifierToken };