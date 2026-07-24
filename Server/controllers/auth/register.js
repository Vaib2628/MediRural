const User = require('../../models/UserModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async (body) => {
  const { email } = body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw createError(400, MESSAGES.USER_ALREADY_EXISTS);
  }

  const user = new User(body);
  await user.save();

  return { id: user._id };
};
