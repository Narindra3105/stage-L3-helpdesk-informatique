const router = require('express').Router();

const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const {
  idRule,
  listeRules,
  creerTicketRules,
  modifierTicketRules,
  assignationRules,
  transfertRules,
  changementStatutRules,
} = require('../validators/ticket.validator');
const ticketController = require('../controllers/ticket.controller');

router.use(authMiddleware);

router.get('/', listeRules, validate, ticketController.getAll);
router.get('/:id', idRule, validate, ticketController.getOne);
router.post('/', creerTicketRules, validate, ticketController.create);

router.put(
  '/:id',
  roleMiddleware('admin'),
  idRule,
  modifierTicketRules,
  validate,
  ticketController.update
);
router.patch(
  '/:id/assignation',
  roleMiddleware('admin'),
  idRule,
  assignationRules,
  validate,
  ticketController.assigner
);
router.patch(
  '/:id/prendre',
  roleMiddleware('technicien'),
  idRule,
  validate,
  ticketController.prendre
);
router.patch(
  '/:id/transfert',
  roleMiddleware('technicien'),
  idRule,
  transfertRules,
  validate,
  ticketController.transferer
);
router.patch(
  '/:id/statut',
  roleMiddleware('admin', 'technicien'),
  idRule,
  changementStatutRules,
  validate,
  ticketController.changerStatut
);
router.delete(
  '/:id',
  roleMiddleware('admin', 'demandeur'),
  idRule,
  validate,
  ticketController.remove
);

module.exports = router;