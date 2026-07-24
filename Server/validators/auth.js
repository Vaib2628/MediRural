const { body } = require('express-validator');

const registerValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('name').notEmpty().withMessage('Name is required'),
  body('phone').matches(/^[0-9]{10}$/).withMessage('Valid 10-digit phone is required'),
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const googleAuthValidation = [
  body('idToken').notEmpty().withMessage('ID token is required'),
  body('userData').notEmpty().withMessage('User data is required'),
];

const completeProfileValidation = [
  body('phone').matches(/^[0-9]{10}$/).withMessage('Valid 10-digit phone is required'),
];

module.exports = {
  registerValidation,
  loginValidation,
  googleAuthValidation,
  completeProfileValidation,
};
