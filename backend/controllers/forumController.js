const { ForumQuestion, ForumAnswer, Enrollment, Course, User } = require('../models');

// Ask a question in course forum (Kid only)
const createForumQuestion = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, content } = req.body;
    const kidId = req.user.id;

    // Verify enrollment
    const enrollment = await Enrollment.findOne({
      where: { kid_id: kidId, course_id: courseId, parent_approval_status: 'approved' }
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'You must be enrolled and approved in this course to ask a question.' });
    }

    const question = await ForumQuestion.create({
      course_id: courseId,
      kid_id: kidId,
      title,
      content
    });

    const questionResponse = await ForumQuestion.findByPk(question.id, {
      include: [
        { model: User, as: 'Kid', attributes: ['id', 'first_name', 'last_name', 'username', 'avatar'] },
        { model: Course, as: 'Course', attributes: ['id', 'title', 'formateur_id'] }
      ]
    });

    // Notify Formateur
    const { sendNotification } = require('../utils/notification');
    await sendNotification(
      questionResponse.Course.formateur_id,
      'new_forum_question',
      `${req.user.first_name} ${req.user.last_name} posted a question in "${questionResponse.Course.title}": "${title}"`,
      { questionId: question.id, courseId }
    );

    return res.status(201).json({
      message: 'Question posted successfully',
      question: questionResponse
    });
  } catch (error) {
    console.error('createForumQuestion error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get forum questions for a course (Enrolled Kids, Course Formateur, Admin)
const getForumQuestions = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    const { role } = req.user;

    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Access control: must be enrolled kid, course formateur, or admin
    let hasAccess = false;
    if (role === 'admin' || course.formateur_id === userId) {
      hasAccess = true;
    } else if (role === 'kid') {
      const enrollment = await Enrollment.findOne({
        where: { kid_id: userId, course_id: courseId, parent_approval_status: 'approved' }
      });
      if (enrollment) hasAccess = true;
    }

    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied: You must be enrolled in this course to view the forum.' });
    }

    const questions = await ForumQuestion.findAll({
      where: { course_id: courseId },
      include: [
        { model: User, as: 'Kid', attributes: ['id', 'first_name', 'last_name', 'username', 'avatar'] },
        {
          model: ForumAnswer,
          as: 'Answers',
          include: [{ model: User, as: 'Formateur', attributes: ['id', 'first_name', 'last_name', 'username', 'avatar'] }]
        }
      ],
      order: [['created_at', 'DESC']]
    });

    return res.json(questions);
  } catch (error) {
    console.error('getForumQuestions error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Answer a forum question (Formateur / Admin only)
const createForumAnswer = async (req, res) => {
  try {
    const { questionId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;
    const { role } = req.user;

    const question = await ForumQuestion.findByPk(questionId, {
      include: [{ model: Course, as: 'Course' }]
    });

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Check if the user is the course formateur or an admin
    if (role !== 'admin' && question.Course.formateur_id !== userId) {
      return res.status(403).json({ error: 'Only the course instructor or an admin can answer questions.' });
    }

    const answer = await ForumAnswer.create({
      question_id: questionId,
      formateur_id: userId,
      content
    });

    const answerResponse = await ForumAnswer.findByPk(answer.id, {
      include: [{ model: User, as: 'Formateur', attributes: ['id', 'first_name', 'last_name', 'username', 'avatar'] }]
    });

    // Notify Kid
    const { sendNotification } = require('../utils/notification');
    await sendNotification(
      question.kid_id,
      'forum_answer',
      `Instructor ${req.user.first_name} ${req.user.last_name} answered your question: "${question.title}"`,
      { questionId: question.id, answerId: answer.id, courseId: question.course_id }
    );

    return res.status(201).json({
      message: 'Answer posted successfully',
      answer: answerResponse
    });
  } catch (error) {
    console.error('createForumAnswer error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createForumQuestion,
  getForumQuestions,
  createForumAnswer
};
