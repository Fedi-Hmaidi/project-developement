const { User, Enrollment, Course } = require('../models');
const { hashPassword } = require('../utils/auth');
const { Op } = require('sequelize');

// Create a new Kid account
const createKid = async (req, res) => {
  try {
    const { first_name, last_name, username, email, password, avatar, age, school_level } = req.body;
    const parentId = req.user.id;

    // Check if email or username already exists
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ email }, { username }]
      }
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({ error: 'Email is already in use.' });
      }
      if (existingUser.username === username) {
        return res.status(400).json({ error: 'Username is already in use.' });
      }
    }

    const hashedPassword = await hashPassword(password);

    const newKid = await User.create({
      first_name,
      last_name,
      username,
      email,
      password: hashedPassword,
      role: 'kid',
      parent_id: parentId,
      avatar: avatar || null,
      age: age || null,
      school_level: school_level || null,
      is_active: true
    });

    const kidResponse = newKid.toJSON();
    delete kidResponse.password;

    return res.status(201).json({
      message: 'Kid account created successfully',
      kid: kidResponse
    });
  } catch (error) {
    console.error('createKid error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all Kids for logged in Parent
const getKids = async (req, res) => {
  try {
    const parentId = req.user.id;
    const kids = await User.findAll({
      where: { parent_id: parentId, role: 'kid' },
      attributes: { exclude: ['password', 'refresh_token'] },
      include: [
        {
          model: Enrollment,
          as: 'Enrollments',
          include: [
            {
              model: Course,
              as: 'Course',
              attributes: ['id', 'title']
            }
          ]
        }
      ],
      order: [['created_at', 'ASC']]
    });

    return res.json(kids);
  } catch (error) {
    console.error('getKids error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Edit Kid account details
const updateKid = async (req, res) => {
  try {
    const { id } = req.params;
    const parentId = req.user.id;
    const { first_name, last_name, email, username, avatar, age, school_level } = req.body;

    const kid = await User.findOne({ where: { id, parent_id: parentId, role: 'kid' } });
    if (!kid) {
      return res.status(404).json({ error: 'Kid account not found or access denied.' });
    }

    if (email && email !== kid.email) {
      const emailExists = await User.findOne({ where: { email } });
      if (emailExists) return res.status(400).json({ error: 'Email is already in use' });
      kid.email = email;
    }

    if (username && username !== kid.username) {
      const usernameExists = await User.findOne({ where: { username } });
      if (usernameExists) return res.status(400).json({ error: 'Username is already in use' });
      kid.username = username;
    }

    if (first_name) kid.first_name = first_name;
    if (last_name) kid.last_name = last_name;
    if (avatar !== undefined) kid.avatar = avatar;
    if (age !== undefined) kid.age = age;
    if (school_level !== undefined) kid.school_level = school_level;

    await kid.save();

    const kidResponse = kid.toJSON();
    delete kidResponse.password;

    return res.json({
      message: 'Kid account updated successfully',
      kid: kidResponse
    });
  } catch (error) {
    console.error('updateKid error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Disable/Enable Kid account
const toggleKidStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const parentId = req.user.id;
    const { is_active } = req.body;

    const kid = await User.findOne({ where: { id, parent_id: parentId, role: 'kid' } });
    if (!kid) {
      return res.status(404).json({ error: 'Kid account not found or access denied.' });
    }

    kid.is_active = is_active;
    await kid.save();

    return res.json({
      message: `Kid account has been ${is_active ? 'enabled' : 'disabled'} successfully`,
      kid: {
        id: kid.id,
        username: kid.username,
        is_active: kid.is_active
      }
    });
  } catch (error) {
    console.error('toggleKidStatus error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Reset Kid password
const resetKidPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const parentId = req.user.id;
    const { password } = req.body;

    const kid = await User.findOne({ where: { id, parent_id: parentId, role: 'kid' } });
    if (!kid) {
      return res.status(404).json({ error: 'Kid account not found or access denied.' });
    }

    const hashedPassword = await hashPassword(password);
    kid.password = hashedPassword;
    await kid.save();

    return res.json({ message: 'Kid password reset successfully' });
  } catch (error) {
    console.error('resetKidPassword error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createKid,
  getKids,
  updateKid,
  toggleKidStatus,
  resetKidPassword
};
