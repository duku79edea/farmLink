const validate = require('../middlewares/validation_handler')
const { createCropSchema, updateCropSchema } = require('../validators/cropSchema')
const controller = require('../controllers/cropController')
const express = require('express')

const router = express.Router()

router.get('/', controller.listCrops)
router.get('/:id', controller.getOneCrop)
router.post('/', validate(createCropSchema), controller.createCrop)
router.put('/:id', validate(updateCropSchema), controller.updateCrop)

module.exports = router