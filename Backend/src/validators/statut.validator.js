const {body,param}= require('express-validator');
const { CODES_STATUT, estCoherent } = require('../utils/statutCodes');

const idRule = [
    param('id')
        .isInt({min:1})
        .withMessage("L'identifiant doit être un entier positif"),
];

const statutRules = [
    body('nom')
        .trim()
        .notEmpty().withMessage('Le nom de statut est obligatoire').bail()
        .isLength({max:50}).withMessage('Le nom ne doit pas dépasser 50 caractères'),

    body('ordre')
        .isInt({min:1,max:255}).withMessage("L'ordre doit être un entier entre 1 et 255"),

    body('est_final')
        .optional()
        .isBoolean().withMessage('est_final doit être un booléen')
        .toBoolean(),

    body('code')
        .optional({ values: 'null' })
        .isIn(CODES_STATUT).withMessage(`Le rôle doit être : ${CODES_STATUT.join(', ')}`).bail()
        .custom((code, { req }) => estCoherent(code, req.body.est_final))
        .withMessage('Les rôles « résolu » et « clos » doivent être des statuts finaux, les autres non'),
];

module.exports = {idRule, statutRules};