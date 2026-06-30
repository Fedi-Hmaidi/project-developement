const { Lesson, Section, Course } = require('../models');

// Helper to verify section/course ownership by Formateur
const checkSectionOwnership = async (sectionId, userId, userRole) => {
  if (userRole === 'admin') return true;
  const section = await Section.findByPk(sectionId);
  if (!section) return false;
  const course = await Course.findByPk(section.course_id);
  return course && course.formateur_id === userId;
};

// Create a new lesson
const createLesson = async (req, res) => {
  try {
    const { section_id, title, description, video_url, video_public_id, text_content, pdf_url, order, duration } = req.body;

    const hasAccess = await checkSectionOwnership(section_id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied: Section not found or course not owned by you.' });
    }

    const newLesson = await Lesson.create({
      section_id,
      title,
      description: description || null,
      video_url: video_url || null,
      video_public_id: video_public_id || null,
      text_content: text_content || null,
      pdf_url: pdf_url || null,
      order: order || 1,
      duration: duration || 0
    });

    return res.status(201).json({
      message: 'Lesson created successfully',
      lesson: newLesson
    });
  } catch (error) {
    console.error('createLesson error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Update a lesson
const updateLesson = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, video_url, video_public_id, text_content, pdf_url, order, duration } = req.body;

    const lesson = await Lesson.findByPk(id);
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const hasAccess = await checkSectionOwnership(lesson.section_id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (title) lesson.title = title;
    if (description !== undefined) lesson.description = description;
    if (video_url !== undefined) lesson.video_url = video_url;
    if (video_public_id !== undefined) lesson.video_public_id = video_public_id;
    if (text_content !== undefined) lesson.text_content = text_content;
    if (pdf_url !== undefined) lesson.pdf_url = pdf_url;
    if (order !== undefined) lesson.order = order;
    if (duration !== undefined) lesson.duration = duration;

    await lesson.save();
    return res.json({
      message: 'Lesson updated successfully',
      lesson
    });
  } catch (error) {
    console.error('updateLesson error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete a lesson
const deleteLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const lesson = await Lesson.findByPk(id);
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const hasAccess = await checkSectionOwnership(lesson.section_id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await lesson.destroy();
    return res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('deleteLesson error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createLesson,
  updateLesson,
  deleteLesson
};
