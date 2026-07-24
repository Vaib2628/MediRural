const router = require('express').Router();
const validate = require('../middlewares/validate');
const authValidator = require('../validators/auth');
const asyncHandler = require('../utility/asyncHandler');
const auth = require('../middlewares/auth');

router.post(
  '/register',
  validate(authValidator.registerValidation),
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/auth/register')(req.body);
    return res.success({ ...data, message: 'Registration successful' }, 201);
  })
);

router.post(
  '/login',
  validate(authValidator.loginValidation),
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/auth/login')(req.body);
    return res
      .cookie('token', data.token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      })
      .success({
        ...data,
        message: 'Login successful',
      });
  })
);

router.get(
  '/logout',
  auth,
  asyncHandler(async (req, res) => {
    return res
      .clearCookie('token', {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/',
      })
      .success({ message: 'Logged out successfully' });
  })
);

router.post(
  '/google-auth',
  validate(authValidator.googleAuthValidation),
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/auth/googleAuth')(req.body);
    return res
      .cookie('token', data.token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      })
      .success({
        ...data,
        message: 'Google authentication successful',
      });
  })
);

router.post(
  '/complete-google-profile',
  auth,
  validate(authValidator.completeProfileValidation),
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/auth/completeGoogleProfile')({
      userId: req.user.id,
      phone: req.body.phone,
    });
    return res.success({
      ...data,
      message: 'Profile completed successfully',
    });
  })
);

router.get(
  '/profile',
  auth,
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/auth/profile')(req.user.id);
    return res.success({ ...data });
  })
);

module.exports = router;