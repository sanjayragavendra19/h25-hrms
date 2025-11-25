const { body, validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

const loginValidation = [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  validateRequest
];

const employeeValidation = [
  body('firstName').notEmpty(),
  body('lastName').notEmpty(),
  body('employeeId').notEmpty(),
  validateRequest
];

module.exports = {
  loginValidation,
  employeeValidation
};