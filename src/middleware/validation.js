const APIError = require('../utils/APIError');

exports.validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error } = schema.validate(req[property], { abortEarly: false });
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return next(new APIError(errorMessage, 400));
    }
    
    next();
  };
};
