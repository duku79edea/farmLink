const Joi = require('joi')

const createTownSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    state: Joi.string().trim().min(2).max(100).required()
})
const updateTownSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100),
    state: Joi.string().trim().min(2).max(100)
}).min(1)

module.exports = {
    createTownSchema,
    updateTownSchema,
}