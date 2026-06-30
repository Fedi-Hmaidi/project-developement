const express = require('express');
const { body, validationResult } = require('express-validator');
const {
  getUsers,
  createUser,
  updateUser,
  toggleUserStatus,
  resetUserPassword,
  deleteUser,
  getDashboardStats,
  getDashboardCharts
} = require('../controllers/adminController');
const { createSubject, updateSubject, deleteSubject } = require('../controllers/subjectController');
const { authenticateJWT, requireRoles } = require('../middlewares/auth');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Protect all admin routes
router.use(authenticateJWT);
router.use(requireRoles('admin'));

// @route   GET api/admin/users
// @desc    Get all parents and formateurs (with search & pagination)
router.get('/users', getUsers);

// @route   POST api/admin/users
// @desc    Create a parent or formateur
router.post(
  '/users',
  [
    body('first_name', 'First name is required').notEmpty().trim(),
    body('last_name', 'Last name is required').notEmpty().trim(),
    body('username', 'Username must be at least 3 characters and alphanumeric').isLength({ min: 3 }).isAlphanumeric().trim(),
    body('email', 'Please include a valid email').isEmail().normalizeEmail(),
    body('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
    body('role', 'Role is required and must be parent or formateur').isIn(['parent', 'formateur']),
    validate
  ],
  createUser
);

// @route   PUT api/admin/users/:id
// @desc    Update a parent or formateur's details
router.put(
  '/users/:id',
  [
    body('first_name', 'First name is required').optional().notEmpty().trim(),
    body('last_name', 'Last name is required').optional().notEmpty().trim(),
    body('username', 'Username must be at least 3 characters and alphanumeric').optional().isLength({ min: 3 }).isAlphanumeric().trim(),
    body('email', 'Please include a valid email').optional().isEmail().normalizeEmail(),
    validate
  ],
  updateUser
);

// @route   PATCH api/admin/users/:id/status
// @desc    Suspend or activate user
router.patch(
  '/users/:id/status',
  [
    body('is_active', 'is_active boolean is required').isBoolean(),
    validate
  ],
  toggleUserStatus
);

// @route   PATCH api/admin/users/:id/password
// @desc    Reset user password
router.patch(
  '/users/:id/password',
  [
    body('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
    validate
  ],
  resetUserPassword
);

// @route   DELETE api/admin/users/:id
// @desc    Delete user
router.delete('/users/:id', deleteUser);

// @route   GET api/admin/stats
// @desc    Get dashboard statistics
router.get('/stats', getDashboardStats);

// @route   GET api/admin/charts
// @desc    Get dashboard charts
router.get('/charts', getDashboardCharts);

// @route   POST api/admin/subjects
// @desc    Create a new educational subject
router.post(
  '/subjects',
  [
    body('name', 'Subject name is required').notEmpty().trim(),
    body('slug', 'Subject slug is required and must be alphanumeric/dashes').notEmpty().isSlug().trim(),
    validate
  ],
  createSubject
);

// @route   PUT api/admin/subjects/:id
// @desc    Update a subject
router.put(
  '/subjects/:id',
  [
    body('name', 'Subject name cannot be empty').optional().notEmpty().trim(),
    body('slug', 'Subject slug must be alphanumeric/dashes').optional().isSlug().trim(),
    validate
  ],
  updateSubject
);

// @route   DELETE api/admin/subjects/:id
// @desc    Delete a subject
router.delete('/subjects/:id', deleteSubject);

module.exports = router;
