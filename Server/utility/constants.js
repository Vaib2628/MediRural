const MESSAGES = {
  // Auth
  UNAUTHORIZED: 'Unauthorized',
  INVALID_TOKEN: 'Invalid or expired token',
  FORBIDDEN: 'Access denied',

  // User
  USER_NOT_FOUND: 'User not found',
  USER_ALREADY_EXISTS: 'User already exists, please login instead',
  INVALID_CREDENTIALS: 'Invalid email or password',
  GOOGLE_AUTH_INVALID: 'Invalid Google authentication data',
  GOOGLE_ONLY_ROUTE: 'This route is only for Google authenticated users',

  // Order
  ORDER_NOT_FOUND: 'Order not found',
  ORDER_NOT_AUTHORIZED: 'Not authorized to update this order',
  INVALID_SUBSCRIPTION_STATUS: 'Invalid subscription status. Use: active, paused, or cancelled',

  // Medicine
  MEDICINE_NOT_FOUND: 'Medicine not found',

  // Supplier
  SUPPLIER_PINCODE_NOT_FOUND: 'Supplier address pincode not found. Please update your profile.',

  // Generic
  INTERNAL_ERROR: 'Something went wrong',
};

module.exports = MESSAGES;
