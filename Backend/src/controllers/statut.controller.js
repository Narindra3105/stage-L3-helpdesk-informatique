const statutModel = require('../models/statut.model');
const AppError = require('../utils/AppError');
const handleDbError = require('../utils/handleDbError');
const { estCoherent } = require('../utils/statutCodes');

const MESSAGES_NOM = { duplicate: 'Un statut avec ce nom existe déjà' };

const verifierCode = async (code, estFinal, excludeId) => {
    if (!code) {
        return;
    }
    if (!estCoherent(code, estFinal)) {
        throw new AppError(
            'Les rôles « résolu » et « clos » doivent être des statuts finaux, les autres non',
            400
        );
    }
    if (await statutModel.findByCode(code, excludeId)) {
        throw new AppError('Un autre statut porte déjà ce rôle', 409);
    }
};

exports.getAll = async (req, res) =>{
    const statuts = await statutModel.findAll();
    res.json(statuts);
};

exports.getOne = async (req, res) =>{
    const statut = await statutModel.findById(req.params.id);
    if(!statut){
        throw new AppError('Statut introuvable',404);
    }
    res.json(statut);
};

exports.create = async (req, res) => {
    await verifierCode(req.body.code, req.body.est_final, 0);
    try {
        const statut = await statutModel.create(req.body);
        res.status(201).json(statut);
    } catch (err) {
        handleDbError(err, MESSAGES_NOM);
    }
};

exports.update = async (req, res) => {
    const existant = await statutModel.findById(req.params.id);
    if (!existant) {
        throw new AppError('Statut introuvable', 404);
    }

    const code = req.body.code !== undefined ? req.body.code : existant.code;
    const estFinal = req.body.est_final !== undefined ? req.body.est_final : existant.est_final;
    await verifierCode(code, estFinal, existant.id);

    try {
        const statut = await statutModel.update(req.params.id, { ...req.body, code });
        res.json(statut);
    } catch (err) {
        handleDbError(err, MESSAGES_NOM);
    }
};

exports.remove = async (req, res) => {
    const existant = await statutModel.findById(req.params.id);
    if (!existant) {
        throw new AppError('Statut introuvable', 404);
    }
    if (existant.code) {
        throw new AppError(
            "Ce statut a un rôle dans l'application : retirez son rôle avant de le supprimer",
            409
        );
    }
    try {
        await statutModel.remove(req.params.id);
        res.status(204).send();
    } catch (err) {
        handleDbError(err, { referenced: 'Ce statut est utilisé par des tickets' });
    }
};