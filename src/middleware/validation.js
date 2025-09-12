const APIError = require('../utils/APIError');

exports.validate = (validateFn, property = "body") => {
  return (req, res, next) => {
    const { error } = validateFn(req[property]);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return next(new APIError(errorMessage, 400));
    }
    
    next();
  };
};
