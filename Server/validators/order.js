const { body } = require('express-validator');

const orderValidation = [
  body('shipping.name').notEmpty().withMessage('Name is required'),
  body('shipping.email').isEmail().withMessage('Valid email is required'),
  body('shipping.phone').matches(/^[0-9]{10}$/).withMessage('Valid 10-digit phone is required'),
  body('shipping.address').notEmpty().withMessage('Address is required'),
  body('shipping.city').notEmpty().withMessage('City is required'),
  body('shipping.state').notEmpty().withMessage('State is required'),
  body('shipping.pincode').matches(/^[0-9]{6}$/).withMessage('Valid 6-digit pincode is required'),
  body('shipping.country').notEmpty().withMessage('Country is required'),
];

module.exports = {
  orderValidation,
};
