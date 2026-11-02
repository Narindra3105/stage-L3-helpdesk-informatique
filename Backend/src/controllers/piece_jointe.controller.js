const fs = require('fs');
const path = require('path');
const pieceJointeModel = require('../models/piece_jointe.model');
const ticketModel = require('../models/ticket.model');
const AppError = require('../utils/AppError');
const { DOSSIER } = require('../middlewares/upload.middleware');

const chargerTicketAccessible = async (ticketId, user) => {
    const ticket = await ticketModel.findById(ticketId);
    if (!ticket) {
        throw new AppError('Ticket introuvable', 404);
    }
    if (user.role === 'demandeur' && ticket.demandeur_id !== user.id) {
        throw new AppError('Accès refusé à ce ticket', 403);
    }
    return ticket;
};

const supprimerFichiers = async (fichiers = []) => {
    await Promise.all(fichiers.map((f) => fs.promises.unlink(f.path).catch(() => {})));
};

exports.getByTicket = async (req, res) => {
    const ticketId = Number(req.query.ticket_id);
    await chargerTicketAccessible(ticketId, req.user);
    const pieces = await pieceJointeModel.findByTicket(ticketId);
    res.json(pieces);
};

exports.create = async (req, res) => {
    const fichiers = req.files || [];

    try {
        const ticketId = Number(req.body.ticket_id);
        if (!Number.isInteger(ticketId) || ticketId < 1) {
            throw new AppError('Ticket invalide', 400);
        }
        if (fichiers.length === 0) {
            throw new AppError('Aucun fichier envoyé', 400);
        }

        const ticket = await chargerTicketAccessible(ticketId, req.user);
        if (ticket.est_final) {
            throw new AppError("Impossible d'ajouter un fichier à un ticket clos", 409);
        }

        const pieces = await pieceJointeModel.creerPlusieurs(ticketId, req.user.id, fichiers);
        res.status(201).json(pieces);
    } catch (err) {
        await supprimerFichiers(fichiers);
        throw err;
    }
};

exports.telecharger = async (req, res) => {
    const piece = await pieceJointeModel.findById(req.params.id);
    if (!piece) {
        throw new AppError('Fichier introuvable', 404);
    }

    await chargerTicketAccessible(piece.ticket_id, req.user);

    const chemin = path.join(DOSSIER, piece.nom_stocke);
    if (!fs.existsSync(chemin)) {
        throw new AppError('Fichier introuvable sur le serveur', 404);
    }

    res.download(chemin, piece.nom_original);
};

exports.remove = async (req, res) => {
    const piece = await pieceJointeModel.findById(req.params.id);
    if (!piece) {
        throw new AppError('Fichier introuvable', 404);
    }

    if (piece.utilisateur_id !== req.user.id && req.user.role !== 'admin') {
        throw new AppError('Vous ne pouvez supprimer que vos propres fichiers', 403);
    }

    await pieceJointeModel.remove(piece.id);
    await fs.promises.unlink(path.join(DOSSIER, piece.nom_stocke)).catch(() => {});

    res.status(204).send();
};