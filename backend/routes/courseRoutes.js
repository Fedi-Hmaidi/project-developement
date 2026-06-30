const express = require('express');
const { body, validationResult } = require('express-validator');
const {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  submitCourse,
  publishCourse,
  moderateCourse,
  deleteCourse
} = require('../controllers/courseController');
const { createSection, updateSection, deleteSection } = require('../controllers/sectionController');
const { createLesson, updateLesson, deleteLesson } = require('../controllers/lessonController');
const {
  createQuiz,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  createQuestion,
  updateQuestion,
  deleteQuestion
} = require('../controllers/quizController');
const {
  enrollCourse,
  getMyEnrollments,
  updateLessonProgress,
  submitQuiz
} = require('../controllers/enrollmentController');
const { createForumQuestion, getForumQuestions, createForumAnswer } = require('../controllers/forumController');
const { createReview, getCourseReviews } = require('../controllers/reviewController');
const { authenticateJWT, requireRoles } = require('../middlewares/auth');
const { upload, uploadFile } = require('../utils/upload');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Protect all course routes
router.use(authenticateJWT);

// --- Public / Viewable Course Routes ---
router.get('/', getCourses);
router.get('/my/enrollments', requireRoles('kid'), getMyEnrollments);
router.get('/:id', getCourseById);
router.get('/quizzes/:id', getQuizById);

// --- Enrollment & Progress Routes (Kid only) ---
router.post('/:courseId/enroll', requireRoles('kid'), enrollCourse);
router.post('/lessons/:lessonId/progress', requireRoles('kid'), [
  body('status', 'status is required and must be started or completed').isIn(['started', 'completed']),
  validate
], updateLessonProgress);
router.post('/quizzes/:quizId/submit', requireRoles('kid'), [
  body('answers', 'answers must be an object').isObject(),
  validate
], submitQuiz);

// --- Formateur / Admin Routes ---
const isInstructorOrAdmin = requireRoles('formateur', 'admin');

// Course CRUD
router.post(
  '/',
  isInstructorOrAdmin,
  [
    body('subject_id', 'Subject ID is required').notEmpty().isUUID(),
    body('title', 'Course title is required').notEmpty().trim(),
    body('description', 'Course description is required').notEmpty().trim(),
    body('difficulty', 'Difficulty must be beginner, intermediate, or advanced').optional().isIn(['beginner', 'intermediate', 'advanced']),
    body('is_free', 'is_free must be a boolean').optional().isBoolean(),
    body('price', 'Price must be a valid number').optional().isFloat({ min: 0 }),
    validate
  ],
  createCourse
);

router.put(
  '/:id',
  isInstructorOrAdmin,
  [
    body('subject_id', 'Subject ID must be a UUID').optional().isUUID(),
    body('title', 'Course title cannot be empty').optional().notEmpty().trim(),
    body('description', 'Course description cannot be empty').optional().notEmpty().trim(),
    body('difficulty', 'Difficulty must be beginner, intermediate, or advanced').optional().isIn(['beginner', 'intermediate', 'advanced']),
    body('is_free', 'is_free must be a boolean').optional().isBoolean(),
    body('price', 'Price must be a valid number').optional().isFloat({ min: 0 }),
    validate
  ],
  updateCourse
);

router.delete('/:id', isInstructorOrAdmin, deleteCourse);

// Course Status Submission & Publishing
router.post('/:id/submit', requireRoles('formateur'), submitCourse);
router.post('/:id/publish', requireRoles('formateur'), publishCourse);

// Admin Moderation Route
router.patch(
  '/:id/moderate',
  requireRoles('admin'),
  [
    body('status', 'Status is required and must be approved or rejected').isIn(['approved', 'rejected']),
    body('rejection_reason', 'Rejection reason must be a string').optional().isString().trim(),
    validate
  ],
  moderateCourse
);

// --- Section Management ---
router.post(
  '/sections/create',
  isInstructorOrAdmin,
  [
    body('course_id', 'Course ID is required').notEmpty().isUUID(),
    body('title', 'Section title is required').notEmpty().trim(),
    body('order', 'Order must be an integer').optional().isInt({ min: 1 }),
    validate
  ],
  createSection
);

router.put(
  '/sections/:id',
  isInstructorOrAdmin,
  [
    body('title', 'Section title cannot be empty').optional().notEmpty().trim(),
    body('order', 'Order must be an integer').optional().isInt({ min: 1 }),
    validate
  ],
  updateSection
);

router.delete('/sections/:id', isInstructorOrAdmin, deleteSection);

// --- Lesson Management ---
router.post(
  '/lessons/create',
  isInstructorOrAdmin,
  [
    body('section_id', 'Section ID is required').notEmpty().isUUID(),
    body('title', 'Lesson title is required').notEmpty().trim(),
    body('order', 'Order must be an integer').optional().isInt({ min: 1 }),
    body('duration', 'Duration must be an integer representing seconds').optional().isInt({ min: 0 }),
    validate
  ],
  createLesson
);

router.put(
  '/lessons/:id',
  isInstructorOrAdmin,
  [
    body('title', 'Lesson title cannot be empty').optional().notEmpty().trim(),
    body('order', 'Order must be an integer').optional().isInt({ min: 1 }),
    body('duration', 'Duration must be an integer representing seconds').optional().isInt({ min: 0 }),
    validate
  ],
  updateLesson
);

router.delete('/lessons/:id', isInstructorOrAdmin, deleteLesson);

// --- Quiz Management ---
router.post(
  '/quizzes/create',
  isInstructorOrAdmin,
  [
    body('section_id', 'Section ID is required').notEmpty().isUUID(),
    body('title', 'Quiz title is required').notEmpty().trim(),
    body('passing_score', 'Passing score must be between 1 and 100').optional().isInt({ min: 1, max: 100 }),
    body('attempts_allowed', 'Attempts allowed must be an integer').optional({ nullable: true }).isInt({ min: 1 }),
    body('time_limit', 'Time limit must be an integer in minutes').optional({ nullable: true }).isInt({ min: 1 }),
    body('is_randomized', 'is_randomized must be a boolean').optional().isBoolean(),
    validate
  ],
  createQuiz
);

router.put(
  '/quizzes/:id',
  isInstructorOrAdmin,
  [
    body('title', 'Quiz title cannot be empty').optional().notEmpty().trim(),
    body('passing_score', 'Passing score must be between 1 and 100').optional().isInt({ min: 1, max: 100 }),
    body('attempts_allowed', 'Attempts allowed must be an integer').optional({ nullable: true }).isInt({ min: 1 }),
    body('time_limit', 'Time limit must be an integer in minutes').optional({ nullable: true }).isInt({ min: 1 }),
    body('is_randomized', 'is_randomized must be a boolean').optional().isBoolean(),
    validate
  ],
  updateQuiz
);

router.delete('/quizzes/:id', isInstructorOrAdmin, deleteQuiz);

// --- Question Management ---
router.post(
  '/questions/create',
  isInstructorOrAdmin,
  [
    body('quiz_id', 'Quiz ID is required').notEmpty().isUUID(),
    body('type', 'Question type is required').isIn(['multiple_choice', 'true_false', 'image_question']),
    body('text', 'Question text is required').notEmpty().trim(),
    body('choices', 'Choices must be an array').isArray(),
    body('correct_answer', 'Correct answer is required').notEmpty(),
    body('points', 'Points must be an integer').optional().isInt({ min: 1 }),
    validate
  ],
  createQuestion
);

router.put(
  '/questions/:id',
  isInstructorOrAdmin,
  [
    body('type', 'Question type must be multiple_choice, true_false, or image_question').optional().isIn(['multiple_choice', 'true_false', 'image_question']),
    body('text', 'Question text cannot be empty').optional().notEmpty().trim(),
    body('choices', 'Choices must be an array').optional().isArray(),
    body('correct_answer', 'Correct answer cannot be empty').optional().notEmpty(),
    body('points', 'Points must be an integer').optional().isInt({ min: 1 }),
    validate
  ],
  updateQuestion
);

router.delete('/questions/:id', isInstructorOrAdmin, deleteQuestion);

// --- Media File Upload endpoint ---
router.post('/upload', isInstructorOrAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const resourceType = req.body.resourceType || 'auto'; // 'video', 'image', 'raw' (for pdf)
    const result = await uploadFile(req.file, resourceType);
    return res.json(result);
  } catch (error) {
    console.error('File upload route error:', error);
    return res.status(500).json({ error: 'Upload failed' });
  }
});

// --- Q&A Forum Routes ---
router.get('/:courseId/forum/questions', getForumQuestions);
router.post(
  '/:courseId/forum/questions',
  requireRoles('kid'),
  [
    body('title', 'Question title is required').notEmpty().trim(),
    body('content', 'Question content is required').notEmpty().trim(),
    validate
  ],
  createForumQuestion
);
router.post(
  '/forum/questions/:questionId/answers',
  isInstructorOrAdmin,
  [
    body('content', 'Answer content is required').notEmpty().trim(),
    validate
  ],
  createForumAnswer
);

// --- Course Reviews Routes ---
router.get('/:courseId/reviews', getCourseReviews);
router.post(
  '/:courseId/reviews',
  requireRoles('kid'),
  [
    body('rating', 'Rating is required and must be an integer between 1 and 5').isInt({ min: 1, max: 5 }),
    body('comment', 'Comment must be a string').optional().isString().trim(),
    validate
  ],
  createReview
);

module.exports = router;
