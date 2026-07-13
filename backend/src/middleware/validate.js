const { validationResult } = require('express-validator');
const { AppError } = require('./errorHandler');

// Wraps async controller functions so errors are passed to next()
exports.catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Runs after express-validator check() chains to collect and throw errors
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return next(new AppError(messages.join(', '), 400));
  }
  next();
};
