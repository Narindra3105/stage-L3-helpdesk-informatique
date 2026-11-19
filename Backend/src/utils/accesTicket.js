const AppError = require('./AppError');

const verifierAccesTicket = (ticket, user) => {
    if (user.role === 'demandeur' && ticket.demandeur_id !== user.id) {
        throw new AppError('Accès refusé à ce ticket', 403);
    }

    if (
        user.role === 'technicien' &&
        ticket.technicien_id !== null &&
        ticket.technicien_id !== user.id
    ) {
        throw new AppError('Ticket introuvable', 404);
    }
};

module.exports = { verifierAccesTicket };