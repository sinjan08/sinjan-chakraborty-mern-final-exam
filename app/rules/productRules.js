const { name } = require('ejs');
const Joi = require('joi');

const commonFields = {
  name: Joi.string().required(),
  category: Joi.string().required(),
  description: Joi.string().required(),
}

const createProductSchema = Joi.object({
  ...commonFields,
})

const updateProductSchema = Joi.object({
  id: Joi.string().required(),
  ...commonFields,
})

module.exports = {
  createProductSchema,
  updateProductSchema
}