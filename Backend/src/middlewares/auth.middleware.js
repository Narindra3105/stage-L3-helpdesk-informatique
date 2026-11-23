const { verifierToken } = require('../utils/jwt');
const utilisateurModel = require('../models/utilisateur.model');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  const token = authHeader.split(' ')[1];

  let payload;
  try {
    payload = verifierToken(token);
  } catch (err) {
    console.log('Erreur JWT:', err.message);
    return res.status(401).json({ message: 'Token invalide ou expiré' });
  }

  const compte = await utilisateurModel.findPourAuth(payload.id);

  if (!compte) {
    return res.status(401).json({ message: 'Compte introuvable' });
  }

  if (compte.statut === 'inactif') {
    return res.status(401).json({ message: 'Compte désactivé' });
  }

  if ((payload.tv ?? 0) !== compte.token_version) {
    return res.status(401).json({ message: 'Session expirée, veuillez vous reconnecter' });
  }

  req.user = { id: compte.id, role: compte.role };

  next();
};

module.exports = authMiddleware;