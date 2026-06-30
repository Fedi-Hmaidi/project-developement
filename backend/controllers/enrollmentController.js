const { Enrollment, Course, User, Section, Lesson, LessonProgress, Quiz, Question } = require('../models');

// Enroll Kid in a Course (Kid only)
const enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const kidId = req.user.id;

    // Check course exists and is published
    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.status !== 'published') {
      return res.status(400).json({ error: 'Course is not available for enrollment yet.' });
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      where: { kid_id: kidId, course_id: courseId }
    });

    if (existingEnrollment) {
      return res.status(400).json({
        message: 'Already enrolled in this course',
        enrollment: existingEnrollment
      });
    }

    // Create pending parent approval enrollment
    const newEnrollment = await Enrollment.create({
      kid_id: kidId,
      course_id: courseId,
      parent_approval_status: 'pending',
      status: 'active',
      progress_percent: 0
    });

    // Notify Parent
    const { sendNotification } = require('../utils/notification');
    if (req.user.parent_id) {
      await sendNotification(
        req.user.parent_id,
        'enrollment_request',
        `${req.user.first_name} ${req.user.last_name} has requested to enroll in "${course.title}".`,
        { enrollmentId: newEnrollment.id, kidId }
      );
    }

    return res.status(201).json({
      message: 'Enrollment requested. Waiting for parent approval.',
      enrollment: newEnrollment
    });
  } catch (error) {
    console.error('enrollCourse error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get Kid's own enrollments (Kid only)
const getMyEnrollments = async (req, res) => {
  try {
    const kidId = req.user.id;
    const enrollments = await Enrollment.findAll({
      where: { kid_id: kidId },
      include: [
        {
          model: Course,
          as: 'Course',
          attributes: ['id', 'title', 'thumbnail', 'difficulty', 'estimated_duration']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    return res.json(enrollments);
  } catch (error) {
    console.error('getMyEnrollments error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Parent get pending enrollment requests (Parent only)
const getPendingRequests = async (req, res) => {
  try {
    const parentId = req.user.id;

    // Fetch kids managed by the parent
    const kids = await User.findAll({
      where: { parent_id: parentId, role: 'kid' },
      attributes: ['id']
    });

    const kidIds = kids.map(k => k.id);
    if (kidIds.length === 0) {
      return res.json([]);
    }

    // Fetch pending enrollments for these kids
    const requests = await Enrollment.findAll({
      where: {
        kid_id: kidIds,
        parent_approval_status: 'pending'
      },
      include: [
        { model: User, as: 'Kid', attributes: ['id', 'first_name', 'last_name', 'username'] },
        { model: Course, as: 'Course', attributes: ['id', 'title', 'thumbnail'] }
      ],
      order: [['created_at', 'ASC']]
    });

    return res.json(requests);
  } catch (error) {
    console.error('getPendingRequests error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Parent approve/reject enrollment request (Parent only)
const handleApproval = async (req, res) => {
  try {
    const { id } = req.params;
    const { approve } = req.body; // true or false
    const parentId = req.user.id;

    const enrollment = await Enrollment.findByPk(id, {
      include: [
        { model: User, as: 'Kid', attributes: ['id', 'parent_id'] },
        { model: Course, as: 'Course', attributes: ['id', 'title'] }
      ]
    });

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment request not found' });
    }

    // Verify kid belongs to parent
    if (enrollment.Kid.parent_id !== parentId) {
      return res.status(403).json({ error: 'Access denied: You are not the parent of this student.' });
    }

    if (enrollment.parent_approval_status !== 'pending') {
      return res.status(400).json({ error: `Enrollment is already in status: ${enrollment.parent_approval_status}` });
    }

    enrollment.parent_approval_status = approve ? 'approved' : 'rejected';
    if (approve) {
      enrollment.approved_at = new Date();
    }
    await enrollment.save();

    // Notify Kid
    const { sendNotification } = require('../utils/notification');
    await sendNotification(
      enrollment.kid_id,
      'enrollment_approval',
      `Your enrollment in "${enrollment.Course.title}" has been ${approve ? 'approved' : 'rejected'} by your parent.`,
      { enrollmentId: enrollment.id, approved: approve }
    );

    return res.json({
      message: `Enrollment request has been ${approve ? 'approved' : 'rejected'} successfully`,
      enrollment
    });
  } catch (error) {
    console.error('handleApproval error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Track Lesson Progress (Kid only)
const updateLessonProgress = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { status } = req.body; // 'started' or 'completed'
    const kidId = req.user.id;

    // Check lesson exists
    const lesson = await Lesson.findByPk(lessonId, {
      include: [{ model: Section, as: 'Section' }]
    });
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const courseId = lesson.Section.course_id;

    // Verify enrollment
    const enrollment = await Enrollment.findOne({
      where: { kid_id: kidId, course_id: courseId }
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'You are not enrolled in this course.' });
    }

    if (enrollment.parent_approval_status !== 'approved') {
      return res.status(403).json({ error: 'Course enrollment requires parent approval.' });
    }

    // Find or create progress record
    const [progress, created] = await LessonProgress.findOrCreate({
      where: { enrollment_id: enrollment.id, lesson_id: lessonId },
      defaults: {
        started_at: new Date(),
        status: status || 'started'
      }
    });

    if (!created) {
      progress.status = status;
      if (status === 'completed' && !progress.completed_at) {
        progress.completed_at = new Date();
      }
      await progress.save();
    }

    // Update last viewed lesson
    enrollment.last_viewed_lesson_id = lessonId;

    // If marked as completed, update progress percentage
    if (status === 'completed') {
      // Get all lessons for the course
      const allSections = await Section.findAll({
        where: { course_id: courseId },
        attributes: ['id']
      });
      const sectionIds = allSections.map(s => s.id);

      const totalLessons = await Lesson.count({
        where: { section_id: sectionIds }
      });

      // Get completed lessons for this enrollment
      const completedProgress = await LessonProgress.count({
        where: {
          enrollment_id: enrollment.id,
          status: 'completed'
        }
      });

      if (totalLessons > 0) {
        enrollment.progress_percent = Math.round((completedProgress / totalLessons) * 100);
        if (enrollment.progress_percent === 100) {
          enrollment.status = 'completed';
        }
      }
    }

    await enrollment.save();

    return res.json({
      message: 'Lesson progress updated successfully',
      progress,
      progress_percent: enrollment.progress_percent
    });
  } catch (error) {
    console.error('updateLessonProgress error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Submit Quiz and Auto-Grade (Kid only)
const submitQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { answers } = req.body; // Map: { "questionId": "correct choice string" }
    const kidId = req.user.id;

    const quiz = await Quiz.findByPk(quizId, {
      include: [{ model: Question, as: 'Questions' }]
    });

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // Find course of quiz section
    const section = await Section.findByPk(quiz.section_id);
    const courseId = section.course_id;

    // Verify enrollment
    const enrollment = await Enrollment.findOne({
      where: { kid_id: kidId, course_id: courseId }
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'You are not enrolled in this course.' });
    }

    if (enrollment.parent_approval_status !== 'approved') {
      return res.status(403).json({ error: 'Course enrollment requires parent approval.' });
    }

    const questions = quiz.Questions;
    if (questions.length === 0) {
      return res.status(400).json({ error: 'This quiz has no questions yet.' });
    }

    let correctCount = 0;
    let totalPoints = 0;
    let pointsEarned = 0;

    const results = questions.map(q => {
      const kidAnswer = answers[q.id];
      const isCorrect = kidAnswer !== undefined && kidAnswer.trim().toLowerCase() === q.correct_answer.trim().toLowerCase();

      totalPoints += q.points;
      if (isCorrect) {
        correctCount++;
        pointsEarned += q.points;
      }

      return {
        questionId: q.id,
        text: q.text,
        choices: q.choices,
        userAnswer: kidAnswer || null,
        correctAnswer: q.correct_answer,
        isCorrect,
        explanation: q.explanation
      };
    });

    const scorePercent = Math.round((pointsEarned / totalPoints) * 100);
    const passed = scorePercent >= quiz.passing_score;

    return res.json({
      message: passed ? 'Congratulations! You passed the quiz!' : 'Keep practicing! You did not pass this time.',
      quizTitle: quiz.title,
      totalQuestions: questions.length,
      correctCount,
      totalPoints,
      pointsEarned,
      scorePercent,
      passingScore: quiz.passing_score,
      passed,
      results
    });
  } catch (error) {
    console.error('submitQuiz error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  enrollCourse,
  getMyEnrollments,
  getPendingRequests,
  handleApproval,
  updateLessonProgress,
  submitQuiz
};
