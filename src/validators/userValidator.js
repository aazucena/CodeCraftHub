const Joi = require('joi');

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

exports.validateRegistration = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().trim().lowercase(),
    password: Joi.string().pattern(passwordPattern).required().messages({
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    }),
    passwordConfirm: Joi.string().valid(Joi.ref('password')).required().messages({
      'any.only': 'Passwords do not match'
    }),
    name: Joi.object({
      first: Joi.string().max(100).required().trim(),
      last: Joi.string().max(100).required().trim()
    }).required(),
    role: Joi.string().valid('student', 'instructor')
  });

  return schema.validate(data, { abortEarly: false });
};

exports.validateLogin = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().trim().lowercase(),
    password: Joi.string().required()
  });

  return schema.validate(data, { abortEarly: false });
};

exports.validateUpdate = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().trim().lowercase(),
    name: Joi.object({
      first: Joi.string().max(100).trim(),
      last: Joi.string().max(100).trim()
    }),
    bio: Joi.string().max(500),
    skills: Joi.array().items(Joi.string().max(50)),
    preferences: Joi.object({
      emailNotifications: Joi.boolean(),
      darkMode: Joi.boolean()
    })
  });

  return schema.validate(data, { abortEarly: false });
};

exports.validatePasswordUpdate = (data) => {
  const schema = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().pattern(passwordPattern).required().messages({
      'string.pattern.base': 'New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    }),
    newPasswordConfirm: Joi.string().valid(Joi.ref('newPassword')).required().messages({
      'any.only': 'Passwords do not match'
    })
  });

  return schema.validate(data, { abortEarly: false });
};
