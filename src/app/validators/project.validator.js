const Joi = require("joi");

const createProjectSchema = Joi.object({
  name: Joi.string().trim().min(2).max(255).required(),
  description: Joi.string().allow("").max(5000).optional(),
});

const updateProjectSchema = Joi.object({
  name: Joi.string().trim().min(2).max(255).optional(),
  description: Joi.string().allow("").max(5000).optional(),
}).min(1);

const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

module.exports = {
  createProjectSchema,
  updateProjectSchema,
  idParamSchema,
};
