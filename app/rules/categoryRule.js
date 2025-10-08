const Joi = require('joi');

const commonFields = {
  name: Joi.string().required(),
}

const createCategorySchema = Joi.object({
  ...commonFields
})

const updateCategorySchema = Joi.object({
  id: Joi.string().required(),
  ...commonFields
})

module.exports = {
  createCategorySchema,
  updateCategorySchema
}