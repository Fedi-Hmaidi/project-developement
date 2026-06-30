const express = require('express');
const { body, validationResult } = require('express-validator');
const { register, login, refresh, logout } = require('../controllers/authController');
const { authenticateJWT } = require('../middlewares/auth');

const router = express.Router();

// Validation errors middleware handler
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// @route   POST api/auth/register
// @desc    Register a Formateur or Parent
router.post(
  '/register',
  [
    body('first_name', 'First name is required').notEmpty().trim(),
    body('last_name', 'Last name is required').notEmpty().trim(),
    body('username', 'Username must be at least 3 characters and alphanumeric').isLength({ min: 3 }).isAlphanumeric().trim(),
    body('email', 'Please include a valid email').isEmail().normalizeEmail(),
    body('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
    body('role', 'Role is required').isIn(['parent', 'formateur']),
    validate
  ],
  register
);

// @route   POST api/auth/login
// @desc    Authenticate user & get token
router.post(
  '/login',
  [
    body('email', 'Please include a valid email').isEmail().normalizeEmail(),
    body('password', 'Password is required').exists(),
    validate
  ],
  login
);

// @route   POST api/auth/refresh
// @desc    Refresh access token
router.post('/refresh', refresh);

// @route   POST api/auth/logout
// @desc    Logout user & clear cookie
router.post('/logout', logout);

// @route   GET api/auth/me
// @desc    Get current user profile
router.get('/me', authenticateJWT, (req, res) => {
  const user = req.user.toJSON();
  delete user.password;
  delete user.refresh_token;
  res.json(user);
});

module.exports = router;
