const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const MINUTE_MS = 60 * 1000;

const messageAttente = (req) => {
  const reinitialisation = req.rateLimit && req.rateLimit.resetTime;
  const minutes = reinitialisation
    ? Math.max(1, Math.ceil((reinitialisation.getTime() - Date.now()) / MINUTE_MS))
    : 1;
  return `Trop de tentatives. Réessayez dans ${minutes} minute${minutes > 1 ? 's' : ''}.`;
};

const reponseLimite = (req, res) => {
  res.status(429).json({ message: messageAttente(req) });
};

const emailDe = (req) => {
  return String((req.body && req.body.email) || '').trim().toLowerCase();
};

const optionsCommunes = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: reponseLimite,
};

const limiteConnexionIp = rateLimit({
  ...optionsCommunes,
  windowMs: 15 * MINUTE_MS,
  limit: 30,
  skipSuccessfulRequests: true,
});

const limiteConnexion = rateLimit({
  ...optionsCommunes,
  windowMs: 15 * MINUTE_MS,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${emailDe(req)}`,
});

const limiteInscription = rateLimit({
  ...optionsCommunes,
  windowMs: 60 * MINUTE_MS,
  limit: 5,
});

module.exports = { limiteConnexionIp, limiteConnexion, limiteInscription };