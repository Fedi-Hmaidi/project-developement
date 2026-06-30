const { Quiz, Question, Section, Course } = require('../models');

// Helper to check if a Section belongs to the logged-in Formateur
const checkSectionOwnership = async (sectionId, userId, userRole) => {
  if (userRole === 'admin') return true;
  const section = await Section.findByPk(sectionId);
  if (!section) return false;
  const course = await Course.findByPk(section.course_id);
  return course && course.formateur_id === userId;
};

// Helper to check if a Quiz belongs to the logged-in Formateur
const checkQuizOwnership = async (quizId, userId, userRole) => {
  if (userRole === 'admin') return true;
  const quiz = await Quiz.findByPk(quizId);
  if (!quiz) return false;
  return checkSectionOwnership(quiz.section_id, userId, userRole);
};

// Helper to check if a Question belongs to the logged-in Formateur
const checkQuestionOwnership = async (questionId, userId, userRole) => {
  if (userRole === 'admin') return true;
  const question = await Question.findByPk(questionId);
  if (!question) return false;
  return checkQuizOwnership(question.quiz_id, userId, userRole);
};

// --- Quiz CRUD ---

// Create new quiz
const createQuiz = async (req, res) => {
  try {
    const { section_id, title, description, passing_score, attempts_allowed, time_limit, is_randomized } = req.body;

    const hasAccess = await checkSectionOwnership(section_id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied: Section not found or course not owned by you.' });
    }

    const newQuiz = await Quiz.create({
      section_id,
      title,
      description: description || null,
      passing_score: passing_score || 70,
      attempts_allowed: attempts_allowed !== undefined ? attempts_allowed : 3,
      time_limit: time_limit || null,
      is_randomized: is_randomized || false
    });

    return res.status(201).json({
      message: 'Quiz created successfully',
      quiz: newQuiz
    });
  } catch (error) {
    console.error('createQuiz error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get quiz details by ID (including questions)
const getQuizById = async (req, res) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findByPk(id, {
      include: [{ model: Question, as: 'Questions' }]
    });

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    return res.json(quiz);
  } catch (error) {
    console.error('getQuizById error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Update quiz
const updateQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, passing_score, attempts_allowed, time_limit, is_randomized } = req.body;

    const quiz = await Quiz.findByPk(id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    const hasAccess = await checkQuizOwnership(id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (title) quiz.title = title;
    if (description !== undefined) quiz.description = description;
    if (passing_score !== undefined) quiz.passing_score = passing_score;
    if (attempts_allowed !== undefined) quiz.attempts_allowed = attempts_allowed;
    if (time_limit !== undefined) quiz.time_limit = time_limit;
    if (is_randomized !== undefined) quiz.is_randomized = is_randomized;

    await quiz.save();
    return res.json({
      message: 'Quiz updated successfully',
      quiz
    });
  } catch (error) {
    console.error('updateQuiz error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete quiz
const deleteQuiz = async (req, res) => {
  try {
    const { id } = req.params;

    const quiz = await Quiz.findByPk(id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    const hasAccess = await checkQuizOwnership(id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await quiz.destroy();
    return res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('deleteQuiz error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// --- Question CRUD ---

// Create a new question
const createQuestion = async (req, res) => {
  try {
    const { quiz_id, type, text, image_url, choices, correct_answer, explanation, points } = req.body;

    const hasAccess = await checkQuizOwnership(quiz_id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied: Quiz not found or course not owned by you.' });
    }

    const newQuestion = await Question.create({
      quiz_id,
      type: type || 'multiple_choice',
      text,
      image_url: image_url || null,
      choices,
      correct_answer,
      explanation: explanation || null,
      points: points || 10
    });

    return res.status(201).json({
      message: 'Question created successfully',
      question: newQuestion
    });
  } catch (error) {
    console.error('createQuestion error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Update question
const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, text, image_url, choices, correct_answer, explanation, points } = req.body;

    const question = await Question.findByPk(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const hasAccess = await checkQuestionOwnership(id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (type) question.type = type;
    if (text) question.text = text;
    if (image_url !== undefined) question.image_url = image_url;
    if (choices) question.choices = choices;
    if (correct_answer) question.correct_answer = correct_answer;
    if (explanation !== undefined) question.explanation = explanation;
    if (points !== undefined) question.points = points;

    await question.save();
    return res.json({
      message: 'Question updated successfully',
      question
    });
  } catch (error) {
    console.error('updateQuestion error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete question
const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Question.findByPk(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const hasAccess = await checkQuestionOwnership(id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await question.destroy();
    return res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('deleteQuestion error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createQuiz,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  createQuestion,
  updateQuestion,
  deleteQuestion
};
