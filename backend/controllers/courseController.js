const { Course, User, Subject, Section, Lesson, Quiz, Question } = require('../models');
const { Op } = require('sequelize');

// Create a new course (Formateur only)
const createCourse = async (req, res) => {
  try {
    const {
      subject_id, title, description, thumbnail, difficulty,
      estimated_duration, learning_objectives, prerequisites, tags,
      language, is_free, price
    } = req.body;

    const formateurId = req.user.id;

    // Check subject exists
    const subject = await Subject.findByPk(subject_id);
    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    const newCourse = await Course.create({
      subject_id,
      formateur_id: formateurId,
      title,
      description,
      thumbnail: thumbnail || null,
      difficulty: difficulty || 'beginner',
      estimated_duration: estimated_duration || null,
      learning_objectives: learning_objectives || [],
      prerequisites: prerequisites || [],
      tags: tags || [],
      language: language || 'English',
      is_free: is_free !== undefined ? is_free : true,
      price: is_free ? 0.00 : (price || 0.00),
      status: 'draft'
    });

    return res.status(201).json({
      message: 'Course draft created successfully',
      course: newCourse
    });
  } catch (error) {
    console.error('createCourse error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get list of courses (flexible based on roles & filters)
const getCourses = async (req, res) => {
  try {
    const { role } = req.user;
    const { search, subject_id, difficulty, is_free, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};

    // 1. Role-based default filters
    if (role === 'formateur') {
      // Formateur views their own courses
      whereClause.formateur_id = req.user.id;
      if (status) {
        whereClause.status = status;
      }
    } else if (role === 'admin') {
      // Admin views all courses; can filter by status
      if (status) {
        whereClause.status = status;
      }
    } else {
      // Kids and Parents only see published courses
      whereClause.status = 'published';
    }

    // 2. Query filters
    if (search) {
      whereClause.title = { [Op.like]: `%${search}%` };
    }
    if (subject_id) {
      whereClause.subject_id = subject_id;
    }
    if (difficulty) {
      whereClause.difficulty = difficulty;
    }
    if (is_free !== undefined) {
      whereClause.is_free = is_free === 'true';
    }

    const { count, rows: courses } = await Course.findAndCountAll({
      where: whereClause,
      include: [
        { model: Subject, as: 'Subject', attributes: ['name', 'slug'] },
        { model: User, as: 'Formateur', attributes: ['first_name', 'last_name', 'username', 'avatar'] }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return res.json({
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      courses
    });
  } catch (error) {
    console.error('getCourses error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get Course Details by ID (and structure)
const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.user;

    const course = await Course.findByPk(id, {
      include: [
        { model: Subject, as: 'Subject', attributes: ['id', 'name', 'slug'] },
        { model: User, as: 'Formateur', attributes: ['id', 'first_name', 'last_name', 'username', 'avatar'] },
        {
          model: Section,
          as: 'Sections',
          include: [
            { model: Lesson, as: 'Lessons' },
            { model: Quiz, as: 'Quizzes' }
          ]
        }
      ]
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Access control checks
    if (role !== 'admin' && course.formateur_id !== req.user.id) {
      // Non-owners / non-admins can only view if published
      if (course.status !== 'published') {
        return res.status(403).json({ error: 'Access denied: Course is not published' });
      }
    }

    // Sort sections and lessons by order
    if (course.Sections) {
      course.Sections.sort((a, b) => a.order - b.order);
      course.Sections.forEach(section => {
        if (section.Lessons) section.Lessons.sort((a, b) => a.order - b.order);
      });
    }

    return res.json(course);
  } catch (error) {
    console.error('getCourseById error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Update Course (Formateur owner or Admin)
const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.user;
    const {
      subject_id, title, description, thumbnail, difficulty,
      estimated_duration, learning_objectives, prerequisites, tags,
      language, is_free, price
    } = req.body;

    const course = await Course.findByPk(id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Authorization: only owner formateur or admin
    if (role !== 'admin' && course.formateur_id !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to edit this course' });
    }

    // If formateur is editing, restrict editing published/approved courses unless they are reverted to draft
    if (role === 'formateur' && (course.status === 'approved' || course.status === 'published')) {
      return res.status(400).json({ error: 'Cannot modify course once approved or published. Please revert to draft or request changes.' });
    }

    if (subject_id) {
      const subject = await Subject.findByPk(subject_id);
      if (!subject) return res.status(404).json({ error: 'Subject not found' });
      course.subject_id = subject_id;
    }

    if (title) course.title = title;
    if (description) course.description = description;
    if (thumbnail !== undefined) course.thumbnail = thumbnail;
    if (difficulty) course.difficulty = difficulty;
    if (estimated_duration !== undefined) course.estimated_duration = estimated_duration;
    if (learning_objectives !== undefined) course.learning_objectives = learning_objectives;
    if (prerequisites !== undefined) course.prerequisites = prerequisites;
    if (tags !== undefined) course.tags = tags;
    if (language) course.language = language;
    if (is_free !== undefined) course.is_free = is_free;
    if (price !== undefined) course.price = is_free ? 0.00 : price;

    await course.save();

    return res.json({
      message: 'Course updated successfully',
      course
    });
  } catch (error) {
    console.error('updateCourse error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Submit Course for Admin Approval (Formateur only)
const submitCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findOne({ where: { id, formateur_id: req.user.id } });

    if (!course) {
      return res.status(404).json({ error: 'Course not found or access denied' });
    }

    if (course.status !== 'draft' && course.status !== 'rejected') {
      return res.status(400).json({ error: `Cannot submit course in current status: ${course.status}` });
    }

    course.status = 'submitted';
    await course.save();

    return res.json({
      message: 'Course submitted for admin review successfully',
      course
    });
  } catch (error) {
    console.error('submitCourse error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Publish approved course (Formateur only)
const publishCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findOne({ where: { id, formateur_id: req.user.id } });

    if (!course) {
      return res.status(404).json({ error: 'Course not found or access denied' });
    }

    if (course.status !== 'approved') {
      return res.status(400).json({ error: 'Only approved courses can be published' });
    }

    course.status = 'published';
    await course.save();

    return res.json({
      message: 'Course published successfully and is now live!',
      course
    });
  } catch (error) {
    console.error('publishCourse error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Moderate Course: Approve or Reject (Admin only)
const moderateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejection_reason } = req.body;

    if (status !== 'approved' && status !== 'rejected') {
      return res.status(400).json({ error: 'Status must be either approved or rejected' });
    }

    const course = await Course.findByPk(id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.status !== 'submitted') {
      return res.status(400).json({ error: 'Course is not currently pending review' });
    }

    course.status = status;
    if (status === 'rejected') {
      course.rejection_reason = rejection_reason || 'No reason provided';
    } else {
      course.rejection_reason = null;
    }

    await course.save();

    return res.json({
      message: `Course status updated to ${status} successfully`,
      course
    });
  } catch (error) {
    console.error('moderateCourse error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete Course (Owner Formateur or Admin)
const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.user;

    const course = await Course.findByPk(id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (role !== 'admin' && course.formateur_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied: You cannot delete this course' });
    }

    await course.destroy();
    return res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('deleteCourse error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  submitCourse,
  publishCourse,
  moderateCourse,
  deleteCourse
};
