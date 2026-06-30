const { Section, Course } = require('../models');

// Helper to verify course ownership by Formateur
const checkCourseOwnership = async (courseId, userId, userRole) => {
  if (userRole === 'admin') return true;
  const course = await Course.findByPk(courseId);
  return course && course.formateur_id === userId;
};

// Create a new section
const createSection = async (req, res) => {
  try {
    const { course_id, title, description, order, estimated_time } = req.body;

    const hasAccess = await checkCourseOwnership(course_id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied: Course not found or not owned by you.' });
    }

    const newSection = await Section.create({
      course_id,
      title,
      description,
      order: order || 1,
      estimated_time: estimated_time || null
    });

    return res.status(201).json({
      message: 'Section created successfully',
      section: newSection
    });
  } catch (error) {
    console.error('createSection error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Update a section
const updateSection = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, order, estimated_time } = req.body;

    const section = await Section.findByPk(id);
    if (!section) {
      return res.status(404).json({ error: 'Section not found' });
    }

    const hasAccess = await checkCourseOwnership(section.course_id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (title) section.title = title;
    if (description !== undefined) section.description = description;
    if (order !== undefined) section.order = order;
    if (estimated_time !== undefined) section.estimated_time = estimated_time;

    await section.save();
    return res.json({
      message: 'Section updated successfully',
      section
    });
  } catch (error) {
    console.error('updateSection error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete a section
const deleteSection = async (req, res) => {
  try {
    const { id } = req.params;

    const section = await Section.findByPk(id);
    if (!section) {
      return res.status(404).json({ error: 'Section not found' });
    }

    const hasAccess = await checkCourseOwnership(section.course_id, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await section.destroy();
    return res.json({ message: 'Section deleted successfully' });
  } catch (error) {
    console.error('deleteSection error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createSection,
  updateSection,
  deleteSection
};
