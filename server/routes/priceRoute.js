const router = require('express').Router();
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validation_handler');
const { listQuery, historyQuery, pageQuery, priceBody } = require('../validators/priceSchema');
const controller = require('../controllers/priceController');

const staff = [auth, requireRole('agent', 'admin')];

// Public
router.get('/', validate(listQuery, 'query'), controller.list);
router.get('/history', validate(historyQuery, 'query'), controller.history);

// Agent and admin (static paths before /:id)
router.get('/mine', ...staff, validate(pageQuery, 'query'), controller.mine);
router.post('/', ...staff, validate(priceBody), controller.create);
router.get('/:id', ...staff, controller.getOne);
router.put('/:id', ...staff, validate(priceBody), controller.update);
router.delete('/:id', ...staff, controller.remove);

module.exports = router;