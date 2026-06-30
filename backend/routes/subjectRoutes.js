const express = require('express');
const { getSubjects, getSubjectById } = require('../controllers/subjectController');
const { authenticateJWT } = require('../middlewares/auth');

const router = express.Router();

// Publicly viewable routes (require authentication so logged in kids/parents can view them, but no role limits)
router.use(authenticateJWT);

router.get('/', getSubjects);
router.get('/:id', getSubjectById);

module.exports = router;
