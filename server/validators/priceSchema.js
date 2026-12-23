const Joi = require('joi');
const { idRule } = require('./common');

const priceBody = Joi.object({
    market_id: idRule.required(),
    crop_id: idRule.required(),
    price: Joi.number()
        .strict()
        .greater(0)
        .max(9999999999.99)
        .precision(2)
        .required()
        .messages({ 'number.greater': 'Price must be greater than zero' }),
});

const listQuery = Joi.object({
    town: idRule,
    crop: idRule,
    page: Joi.number().integer().min(1).default(1),
});

const historyQuery = Joi.object({
    crop: idRule.required(),
    market: idRule,
    page: Joi.number().integer().min(1).default(1),
});

const pageQuery = Joi.object({
    page: Joi.number().integer().min(1).default(1),
});

module.exports = {
    priceBody,
    createPriceSchema: priceBody,
    updatePriceSchema: priceBody,
    listQuery,
    historyQuery,
    pageQuery,
};