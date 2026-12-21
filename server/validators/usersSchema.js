const Joi = require("joi")

const createUserSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    phone: Joi.string().trim().max(16).pattern(/^\+?[0-9]{7, 15}$/).required().messages({
        "string.pattern.base": "Phone number must be between 7 ans 15 and optional +"
    }),
    password: Joi.string().trim().min(8).max(72).required(),
    role: Joi.string().valid("agent, admin").default("admin"),
    is_active: Joi.boolean().default(true)
})
const updateUserSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100),
    phone: Joi.string().trim().max(16).pattern(/^\+?[0-9]{7, 15}$/),
    password: Joi.string().trim().min(8).max(72),
    role: Joi.string().valid("agent, admin"),
    is_active: Joi.boolean()
}).min(1)

const setActiveSchema = Joi.object({
    is_active: Joi.boolean().strict().required(),
})

module.exports = {
    createUserSchema,
    updateUserSchema,
    setActiveSchema
}