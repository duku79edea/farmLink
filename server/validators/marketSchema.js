const Joi =  require('joi')
const { idRule } =  require('../middlewares/validation_handler')

const createMarketSchema = Joi.object({
    town_id: idRule.required(),
    name: Joi.string().trim().min(2).max(100).required(),
})

const updateMarketSchema = Joi.object({
    town_id: idRule,
    name: Joi.string().trim().min(2).max(100),
}).min(1)

module.exports = {
    createMarketSchema,
    updateMarketSchema
}