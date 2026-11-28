const fs = require('fs');
const path = require('path');
const ticketModel = require('../models/ticket.model');
const pieceJointeModel = require('../models/piece_jointe.model');
const AppError = require('../utils/AppError');
const handleDbError = require('../utils/handleDbError');
const utilisateurModel = require('../models/utilisateur.model');
const statutModel = require('../models/statut.model');
const { verifierAccesTicket } = require('../utils/accesTicket');
const { DOSSIER } = require('../middlewares/upload.middleware');

const MESSAGES_DB = {
    referenced: 'Ce ticket est lié à des commentaires',
    missing: {
        fk_ticket_equipe:"L'équipe indiquée n'existe pas",
        fk_ticket_priorite:"La priorité indiquée n'existe pas",
        fk_ticket_categorie:"La catégorie indiquée n'existe pas",
    },
};

exports.getAll = async (req, res) => {
    const { role, id } = req.user;

    if (role === 'demandeur') {
        const tickets = await ticketModel.findAll({ demandeurId: id });
        return res.json(tickets);
    }

    if (role === 'technicien') {
        const vue = req.query.vue ?? 'mes-tickets';
        const tickets =
            vue === 'file-attente'
                ? await ticketModel.findAll({ fileAttente: true })
                : await ticketModel.findAll({ technicienId: id });
        return res.json(tickets);
    }

    const tickets = await ticketModel.findAll();
    res.json(tickets);
};

exports.getOne = async (req, res) => {
    const ticket = await ticketModel.findById(req.params.id);
    if (!ticket) {
        throw new AppError('Ticket introuvable', 404);
    }
    verifierAccesTicket(ticket, req.user);
    res.json(ticket);
};

exports.create = async(req, res) =>{
    const {sujet, description, equipe_id, priorite_id, categorie_id} = req.body;

    let equipeId = equipe_id;

    if (req.user.role === 'demandeur') {
        equipeId = await ticketModel.equipeParDefaut();
        if (!equipeId) {
            throw new AppError("Aucune équipe de support par défaut n'est configurée", 500);
        }
    } else if (!equipeId) {
        throw new AppError("L'équipe est obligatoire", 400);
    }

    try{
        const ticket = await ticketModel.create({
            sujet,
            description,
            equipe_id: equipeId,
            priorite_id,
            categorie_id,
            demandeur_id:req.user.id,
        });
        res.status(201).json(ticket);
    }catch(err){
        handleDbError(err, MESSAGES_DB);
    }
};

exports.update = async (req, res) => {
    const existant = await ticketModel.findById(req.params.id);
    if(!existant){
        throw new AppError('Ticket introuvable', 404);
    }
    const {sujet, description} = req.body;

    const ticket = await ticketModel.update(req.params.id, {
        sujet,
        description : description !== undefined ? description : existant.description,
    });

    res.json(ticket);
};
exports.assigner = async (req, res) => {
    const ticket = await ticketModel.findById(req.params.id);
    if (!ticket) {
        throw new AppError('Ticket introuvable', 404);
    }

    if (ticket.est_final) {
        throw new AppError("Impossible d'assigner un ticket clos", 409);
    }

    const { technicien_id } = req.body;

    if (technicien_id !== null) {
        const technicien = await utilisateurModel.findById(technicien_id);

        if (!technicien) {
            throw new AppError("Cet utilisateur n'existe pas", 400);
        }
        if (technicien.role !== 'technicien') {
            throw new AppError("Cet utilisateur n'est pas un technicien", 400);
        }
        if (technicien.statut !== 'actif') {
            throw new AppError(
                `Ce technicien n'est pas disponible (statut : ${technicien.statut})`,
                400
            );
        }
    }

    const ticketMaj = await ticketModel.assigner(ticket.id, technicien_id);
    res.json(ticketMaj);
};
exports.changerStatut = async (req, res) => {
    const ticket = await ticketModel.findById(req.params.id);
    if (!ticket) {
        throw new AppError('Ticket introuvable', 404);
    }

    if (req.user.role === 'technicien' && ticket.technicien_id !== req.user.id) {
        throw new AppError("Ce ticket ne vous est pas assigné", 403);
    }

    const { statut_id } = req.body;

    if (statut_id === ticket.statut_id) {
        throw new AppError('Le ticket a déjà ce statut', 400);
    }

    const nouveauStatut = await statutModel.findById(statut_id);
    if (!nouveauStatut) {
        throw new AppError("Ce statut n'existe pas", 400);
    }

    const [statutInitial] = await statutModel.findAll();
    const quitteLeStatutInitial = ticket.statut_id === statutInitial.id;

    if (quitteLeStatutInitial && ticket.technicien_id === null) {
        throw new AppError('Assignez un technicien avant de faire avancer ce ticket', 400);
    }

    const estFinalAvant = Boolean(ticket.est_final);
    const estFinalApres = Boolean(nouveauStatut.est_final);

    const ticketMaj = await ticketModel.changerStatut(ticket.id, nouveauStatut.id, {
        resolution: !estFinalAvant && estFinalApres,
        reouverture: estFinalAvant && !estFinalApres,
        premiereReponse: quitteLeStatutInitial,
    });

    res.json(ticketMaj);
};

exports.prendre = async (req, res) => {
    const ticket = await ticketModel.findById(req.params.id);
    if (!ticket) {
        throw new AppError('Ticket introuvable', 404);
    }

    if (ticket.est_final) {
        throw new AppError('Impossible de prendre un ticket clos', 409);
    }

    if (ticket.technicien_id !== null) {
        throw new AppError('Ce ticket a déjà été pris en charge', 409);
    }

    const technicien = await utilisateurModel.findById(req.user.id);
    if (!technicien || technicien.statut !== 'actif') {
        throw new AppError('Vous devez être disponible (statut actif) pour prendre un ticket', 400);
    }

    const pris = await ticketModel.prendre(ticket.id, req.user.id);
    if (!pris) {
        throw new AppError('Ce ticket a déjà été pris en charge', 409);
    }

    const ticketMaj = await ticketModel.findById(ticket.id);
    res.json(ticketMaj);
};
exports.transferer = async (req, res) => {
    const ticket = await ticketModel.findById(req.params.id);
    if (!ticket) {
        throw new AppError('Ticket introuvable', 404);
    }

    if (ticket.est_final) {
        throw new AppError('Impossible de transférer un ticket clos', 409);
    }

    if (ticket.technicien_id !== req.user.id) {
        throw new AppError('Ce ticket ne vous est pas assigné', 403);
    }

    const { technicien_id } = req.body;

    if (technicien_id === req.user.id) {
        throw new AppError('Vous ne pouvez pas vous transférer le ticket à vous-même', 400);
    }

    const collegue = await utilisateurModel.findById(technicien_id);
    if (!collegue) {
        throw new AppError("Cet utilisateur n'existe pas", 400);
    }
    if (collegue.role !== 'technicien') {
        throw new AppError("Cet utilisateur n'est pas un technicien", 400);
    }
    if (collegue.statut !== 'actif') {
        throw new AppError(
            `Ce technicien n'est pas disponible (statut : ${collegue.statut})`,
            400
        );
    }

    const transfere = await ticketModel.transferer(ticket.id, req.user.id, technicien_id);
    if (!transfere) {
        throw new AppError("Ce ticket ne vous est plus assigné", 409);
    }

    const ticketMaj = await ticketModel.findById(ticket.id);
    res.json(ticketMaj);
};

const supprimerFichiersDuDisque = async (nomsStockes) => {
    await Promise.all(
        nomsStockes.map((nom) => fs.promises.unlink(path.join(DOSSIER, nom)).catch(() => {}))
    );
};

exports.remove = async (req, res) => {
    const existant = await ticketModel.findById(req.params.id);
    if (!existant) {
        throw new AppError('Ticket introuvable', 404);
    }

    const { role, id: userId } = req.user;

    if (role !== 'admin' && role !== 'demandeur') {
        throw new AppError('Accès refusé : droits insuffisants', 403);
    }

    if (role === 'demandeur' && existant.demandeur_id !== userId) {
        throw new AppError('Accès refusé à ce ticket', 403);
    }

    const nomsStockes = await pieceJointeModel.nomsStockesParTicket(existant.id);

    try {
        if (role === 'admin') {
            await ticketModel.remove(existant.id);
        } else {
            const [statutInitial] = await statutModel.findAll();
            const supprime = await ticketModel.removeParDemandeur(
                existant.id,
                userId,
                statutInitial.id
            );
            if (!supprime) {
                throw new AppError(
                    'Ce ticket est déjà pris en charge et ne peut plus être annulé',
                    409
                );
            }
        }
    } catch (err) {
        if (err instanceof AppError) {
            throw err;
        }
        handleDbError(err, MESSAGES_DB);
    }

    await supprimerFichiersDuDisque(nomsStockes);
    res.status(204).send();
};