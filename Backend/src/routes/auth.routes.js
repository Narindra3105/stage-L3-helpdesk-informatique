const router = require('express').Router();

const validate = require('../middlewares/validate.middleware');
const authMiddleware = require('../middlewares/auth.middleware');
const {
  limiteConnexionIp,
  limiteConnexion,
  limiteInscription,
} = require('../middlewares/rateLimit.middleware');
const { registerRules, loginRules } = require('../validators/auth.validator');
const authController = require('../controllers/auth.controller');

router.post('/register', limiteInscription, registerRules, validate, authController.register);
router.post(
  '/login',
  limiteConnexionIp,
  limiteConnexion,
  loginRules,
  validate,
  authController.login
);

router.get('/me', authMiddleware, authController.me);

module.exports = router;