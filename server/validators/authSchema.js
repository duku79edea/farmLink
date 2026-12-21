const Joi = require('joi')

const authSchema = Joi.object({
    phone: Joi.string().trim().required(),
    password: Joi.string().required(),
})

module.exports = { loginSchema: authSchema }