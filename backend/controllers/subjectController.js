const { Subject } = require('../models');

// Get all subjects (accessible to anyone)
const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.findAll({ order: [['name', 'ASC']] });
    return res.json(subjects);
  } catch (error) {
    console.error('getSubjects error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get single subject details
const getSubjectById = async (req, res) => {
  try {
    const { id } = req.params;
    const subject = await Subject.findByPk(id);
    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }
    return res.json(subject);
  } catch (error) {
    console.error('getSubjectById error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin create a subject
const createSubject = async (req, res) => {
  try {
    const { name, description, slug } = req.body;

    const existingSubject = await Subject.findOne({
      where: {
        [Subject.sequelize.Sequelize.Op.or]: [{ name }, { slug }]
      }
    });

    if (existingSubject) {
      return res.status(400).json({ error: 'Subject name or slug already exists' });
    }

    const newSubject = await Subject.create({ name, description, slug });
    return res.status(201).json({
      message: 'Subject created successfully',
      subject: newSubject
    });
  } catch (error) {
    console.error('createSubject error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin update a subject
const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, slug } = req.body;

    const subject = await Subject.findByPk(id);
    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    if (name && name !== subject.name) {
      const nameExists = await Subject.findOne({ where: { name } });
      if (nameExists) return res.status(400).json({ error: 'Subject name already exists' });
      subject.name = name;
    }

    if (slug && slug !== subject.slug) {
      const slugExists = await Subject.findOne({ where: { slug } });
      if (slugExists) return res.status(400).json({ error: 'Subject slug already exists' });
      subject.slug = slug;
    }

    if (description !== undefined) {
      subject.description = description;
    }

    await subject.save();
    return res.json({
      message: 'Subject updated successfully',
      subject
    });
  } catch (error) {
    console.error('updateSubject error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin delete a subject
const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const subject = await Subject.findByPk(id);
    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    await subject.destroy();
    return res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    console.error('deleteSubject error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject
};
