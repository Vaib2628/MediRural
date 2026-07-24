const User = require('../../models/UserModel');
const jwt = require('jsonwebtoken');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async (body) => {
  const { idToken, userData } = body;

  if (!idToken || !userData) {
    throw createError(400, MESSAGES.GOOGLE_AUTH_INVALID);
  }

  let user = await User.findOne({ googleId: userData.googleId });

  if (!user) {
    user = await User.findOne({ email: userData.email });

    if (user) {
      user.googleId = userData.googleId;
      user.profilePicture = userData.profilePicture;
      await user.save();
    } else {
      user = new User({
        name: userData.name,
        email: userData.email,
        googleId: userData.googleId,
        profilePicture: userData.profilePicture,
        role: 'customer',
      });
      await user.save();
    }
  }

  const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return {
    token,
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
