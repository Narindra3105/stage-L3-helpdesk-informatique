const CODES_STATUT = ['ouvert', 'en_cours', 'en_attente', 'resolu', 'clos'];
const CODES_FINAUX = ['resolu', 'clos'];

const estCoherent = (code, estFinal) => {
    if (!code) {
        return true;
    }
    return CODES_FINAUX.includes(code) === Boolean(estFinal);
};

module.exports = { CODES_STATUT, CODES_FINAUX, estCoherent };