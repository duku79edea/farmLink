const Joi = require('joi')

const idRule = Joi.number().integer().positive()
const idParams = Joi.object({
    id: idRule.required()
})

module.exports = { idParams, idRule }