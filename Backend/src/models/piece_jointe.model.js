const pool = require('../config/db');

const COLONNES = `
    p.id, p.ticket_id, p.utilisateur_id,
    u.nom AS auteur_nom, u.prenom AS auteur_prenom,
    p.nom_original, p.type_mime, p.taille, p.date_creation
`;

const findByTicket = async (ticketId) => {
    const [rows] = await pool.query(
        `SELECT ${COLONNES}
         FROM piece_jointe p
         JOIN utilisateur u ON u.id = p.utilisateur_id
         WHERE p.ticket_id = ?
         ORDER BY p.date_creation ASC, p.id ASC`,
        [ticketId]
    );
    return rows;
};

const findById = async (id) => {
    const [rows] = await pool.query(
        `SELECT ${COLONNES}, p.nom_stocke
         FROM piece_jointe p
         JOIN utilisateur u ON u.id = p.utilisateur_id
         WHERE p.id = ?`,
        [id]
    );
    return rows[0];
};

const nomsStockesParTicket = async (ticketId) => {
    const [rows] = await pool.query(
        'SELECT nom_stocke FROM piece_jointe WHERE ticket_id = ?',
        [ticketId]
    );
    return rows.map((r) => r.nom_stocke);
};

const creerPlusieurs = async (ticketId, utilisateurId, fichiers) => {
    const valeurs = fichiers.map((f) => [
        ticketId,
        utilisateurId,
        Buffer.from(f.originalname, 'latin1').toString('utf8').slice(0, 255),
        f.filename,
        f.mimetype,
        f.size,
    ]);

    await pool.query(
        `INSERT INTO piece_jointe
            (ticket_id, utilisateur_id, nom_original, nom_stocke, type_mime, taille)
         VALUES ?`,
        [valeurs]
    );

    return findByTicket(ticketId);
};

const remove = async (id) => {
    await pool.query('DELETE FROM piece_jointe WHERE id = ?', [id]);
};

module.exports = { findByTicket, findById, nomsStockesParTicket, creerPlusieurs, remove };