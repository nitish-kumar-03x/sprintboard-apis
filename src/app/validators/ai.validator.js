const Joi = require("joi");

const improveDescriptionSchema = Joi.object({
  title: Joi.string().trim().min(2).max(255).required(),
  description: Joi.string().trim().min(2).max(5000).required(),
});

module.exports = {
  improveDescriptionSchema,
};
