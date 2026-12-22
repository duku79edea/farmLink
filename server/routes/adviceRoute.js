const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validation_handler');
const { createAdviceSchema, updateAdviceSchema } = require('../validators/adviceSchema');
const controller = require('../controllers/adviceController');
const express = require('express');

const router = express.Router();
router.use(auth, requireRole('admin'));

router.get('/:id', controller.listByCrop);
router.post('/', validate(createAdviceSchema), controller.createAdvice);
router.put('/:id', validate(updateAdviceSchema), controller.updateAdvice);
router.delete('/:id', controller.deleteAdvice);

module.exports = router;