const Joi = require('joi')
const { idRule } = require('./commonSchemas')

const createAdviceSchema = Joi.object({
    crop_id: idRule.required(),
    user_id: idRule.optional(),
    title: Joi.string().trim().min(3).max(150).required(),
    body: Joi.string().trim().min(10).required(),
    season: Joi.string().trim().min(2).max(50).required()
});

const updateAdviceSchema = Joi.object({
    crop_id: idRule,
    title: Joi.string().trim().min(3).max(150),
    body: Joi.string().trim().min(10),
    season: Joi.string().trim().min(2).max(50)
}).min(1)

module.exports = {
    createAdviceSchema,
    updateAdviceSchema
};
