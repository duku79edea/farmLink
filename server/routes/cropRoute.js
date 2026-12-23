const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validation_handler');
const { createCropSchema, updateCropSchema } = require('../validators/cropSchema');
const controller = require('../controllers/cropController');
const express = require('express');

const router = express.Router();

router.get('/', controller.listCrops);
router.get('/:id', controller.getOneCrop);
router.post('/', auth, requireRole('admin'), validate(createCropSchema), controller.createCrop);
router.put('/:id', auth, requireRole('admin'),validate(updateCropSchema), controller.updateCrop);

module.exports = router;