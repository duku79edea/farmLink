const validate = require('../middlewares/validation_handler')
const { createTownSchema, updateTownSchema,} = require('../validators/townSchema')
const controller = require('../controllers/townController')
const express = require('express')

const router = express.Router();

router.get('/', controller.listTown)
router.post('/', validate(createTownSchema), controller.createTown)
router.put('/:id', validate(updateTownSchema), controller.updateTown)

module.exports = router