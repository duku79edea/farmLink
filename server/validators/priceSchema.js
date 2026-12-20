const Joi = require('joi');
const { idRule } = require('./commonSchemas');

const createPriceSchema = Joi.object({
    market_id: idRule.required(),
    crop_id: idRule.required(),
    user_id: idRule.optional(),
    price: Joi.number()
        .greater(0)
        .max(9999999999.99)
        .precision(2)
        .required(),
    recorded_at: Joi.date().iso().max('now').optional()
});

const updatePriceSchema = Joi.object({
    market_id: idRule,
    crop_id: idRule,
    price: Joi.number().greater(0).max(9999999999.99).precision(2),
    recorded_at: Joi.date().iso().max('now')
}).min(1);

module.exports = {
    createPriceSchema,
    updatePriceSchema
};
