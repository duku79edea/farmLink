const validate = require('../middlewares/validation_handler')
const { createMarketSchema, updateMarketSchema } = require('../validators/marketSchema')
const controller = require('../controllers/marketController')
const express = require('express')

const router = express.Router();

router.get('/', controller.listMarket)
router.post('/', validate(createMarketSchema), controller.createMarket)
router.put('/:id', validate(updateMarketSchema), controller.updateMarket)

module.exports = router
