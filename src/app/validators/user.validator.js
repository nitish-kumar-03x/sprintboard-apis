const Joi = require("joi");

const updateThemeSchema = Joi.object({
  theme: Joi.string().valid("light", "dark").required(),
});

const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional(),
});

module.exports = {
  updateThemeSchema,
  updateUserSchema,
};
