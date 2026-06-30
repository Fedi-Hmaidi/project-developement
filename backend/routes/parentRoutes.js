const express = require('express');
const { body, validationResult } = require('express-validator');
const {
  createKid,
  getKids,
  updateKid,
  toggleKidStatus,
  resetKidPassword
} = require('../controllers/parentController');
const { getPendingRequests, handleApproval } = require('../controllers/enrollmentController');
const { authenticateJWT, requireRoles } = require('../middlewares/auth');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Protect all parent routes
router.use(authenticateJWT);
router.use(requireRoles('parent'));

// @route   GET api/parent/kids
// @desc    Get all kid accounts managed by the parent
router.get('/kids', getKids);

// @route   POST api/parent/kids
// @desc    Create a new kid account
router.post(
  '/kids',
  [
    body('first_name', 'First name is required').notEmpty().trim(),
    body('last_name', 'Last name is required').notEmpty().trim(),
    body('username', 'Username must be at least 3 characters and alphanumeric').isLength({ min: 3 }).isAlphanumeric().trim(),
    body('email', 'Please include a valid email').isEmail().normalizeEmail(),
    body('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
    body('age', 'Age must be an integer').optional({ nullable: true }).isInt(),
    body('school_level', 'School level must be a string').optional({ nullable: true }).isString().trim(),
    validate
  ],
  createKid
);

// @route   PUT api/parent/kids/:id
// @desc    Update a kid's details
router.put(
  '/kids/:id',
  [
    body('first_name', 'First name is required').optional().notEmpty().trim(),
    body('last_name', 'Last name is required').optional().notEmpty().trim(),
    body('username', 'Username must be at least 3 characters and alphanumeric').optional().isLength({ min: 3 }).isAlphanumeric().trim(),
    body('email', 'Please include a valid email').optional().isEmail().normalizeEmail(),
    body('age', 'Age must be an integer').optional({ nullable: true }).isInt(),
    body('school_level', 'School level must be a string').optional({ nullable: true }).isString().trim(),
    validate
  ],
  updateKid
);

// @route   PATCH api/parent/kids/:id/status
// @desc    Enable or disable kid account
router.patch(
  '/kids/:id/status',
  [
    body('is_active', 'is_active boolean is required').isBoolean(),
    validate
  ],
  toggleKidStatus
);

// @route   PATCH api/parent/kids/:id/password
// @desc    Reset kid password
router.patch(
  '/kids/:id/password',
  [
    body('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
    validate
  ],
  resetKidPassword
);

// @route   GET api/parent/enrollments/pending
// @desc    Get all pending enrollment requests for children
router.get('/enrollments/pending', getPendingRequests);

// @route   PATCH api/parent/enrollments/:id/approval
// @desc    Approve or reject a kid's enrollment request
router.patch(
  '/enrollments/:id/approval',
  [
    body('approve', 'approve boolean is required').isBoolean(),
    validate
  ],
  handleApproval
);

module.exports = router;
