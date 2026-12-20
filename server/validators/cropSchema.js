const Joi = require('joi');

const createCropSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    unit: Joi.string().trim().min(1).max(30).required()
});

const updateCropSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100),
    unit: Joi.string().trim().min(1).max(30)
}).min(1);

module.exports = {
    createCropSchema,
    updateCropSchema
};
