const router = require('express').Router();

const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { uploadFichiers } = require('../middlewares/upload.middleware');
const { idRule, listeRules } = require('../validators/piece_jointe.validator');
const pieceJointeController = require('../controllers/piece_jointe.controller');

router.use(authMiddleware);

router.get('/', listeRules, validate, pieceJointeController.getByTicket);
router.post('/', uploadFichiers, pieceJointeController.create);
router.get('/:id/telecharger', idRule, validate, pieceJointeController.telecharger);
router.delete('/:id', idRule, validate, pieceJointeController.remove);

module.exports = router;