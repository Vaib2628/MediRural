const User = require('../../models/UserModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async ({ userId, phone }) => {
  const user = await User.findById(userId);
  if (!user) {
    throw createError(404, MESSAGES.USER_NOT_FOUND);
  }

  if (!user.googleId) {
    throw createError(400, MESSAGES.GOOGLE_ONLY_ROUTE);
  }

  user.phone = phone;
  await user.save();

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      googleId: user.googleId,
    },
  };
};
