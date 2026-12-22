const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).max(128).required(),
  role: Joi.string().valid("employee", "manager").default("employee"),
  managerCode: Joi.when("role", {
    is: "manager",
    then: Joi.string().trim().required().messages({
      "any.required": "managerCode is required for manager signup",
      "string.empty": "managerCode is required for manager signup",
    }),
    otherwise: Joi.string().trim().allow("", null).optional(),
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().email().required(),
});

const resetPasswordSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  otp: Joi.alternatives()
    .try(Joi.string().length(6), Joi.number().integer().min(100000).max(999999))
    .required(),
  newPassword: Joi.string().min(6).max(128).required(),
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
