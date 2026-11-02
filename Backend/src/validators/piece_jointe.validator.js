const { param, query } = require('express-validator');

const idRule = [
    param('id').isInt({ min: 1 }).withMessage("L'identifiant doit être un entier positif").toInt(),
];

const listeRules = [
    query('ticket_id').isInt({ min: 1 }).withMessage('ticket_id doit être un entier positif').toInt(),
];

module.exports = { idRule, listeRules };