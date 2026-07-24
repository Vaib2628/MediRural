const User = require('../../models/UserModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw createError(404, MESSAGES.USER_NOT_FOUND);
  }

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};
