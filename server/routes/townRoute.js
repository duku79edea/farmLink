const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validation_handler');
const { createTownSchema, updateTownSchema,} = require('../validators/townSchema');
const controller = require('../controllers/townController');
const express = require('express');

const router = express.Router();

router.get('/', controller.listTown);
router.post('/', auth, requireRole('admin'), validate(createTownSchema), controller.createTown);
router.put('/:id', auth, requireRole('admin'), validate(updateTownSchema), controller.updateTown);

module.exports = router;