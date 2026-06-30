const { User, Subject, Course, Review, ForumQuestion, Enrollment } = require('../models');
const { hashPassword } = require('../utils/auth');
const { Op } = require('sequelize');

// --- User Management ---

// Get list of parents and formateurs
const getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {
      role: { [Op.in]: ['parent', 'formateur'] }
    };

    if (role) {
      whereClause.role = role;
    }

    if (search) {
      whereClause[Op.or] = [
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { username: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      attributes: { exclude: ['password', 'refresh_token'] },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return res.json({
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      users
    });
  } catch (error) {
    console.error('getUsers error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin create a parent or formateur
const createUser = async (req, res) => {
  try {
    const { first_name, last_name, username, email, password, role } = req.body;

    if (role !== 'parent' && role !== 'formateur') {
      return res.status(400).json({ error: 'Admin can only create parents or formateurs directly' });
    }

    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ email }, { username }]
      }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email or Username is already in use.' });
    }

    const hashedPassword = await hashPassword(password);
    const newUser = await User.create({
      first_name,
      last_name,
      username,
      email,
      password: hashedPassword,
      role,
      is_active: true
    });

    const userResponse = newUser.toJSON();
    delete userResponse.password;

    return res.status(201).json({
      message: 'User created successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('createUser error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin update user details
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, username } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.role === 'admin' || user.role === 'kid') {
      return res.status(400).json({ error: 'Cannot modify this role from here' });
    }

    // Check uniqueness if updating email or username
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ where: { email } });
      if (emailExists) return res.status(400).json({ error: 'Email is already in use' });
      user.email = email;
    }

    if (username && username !== user.username) {
      const usernameExists = await User.findOne({ where: { username } });
      if (usernameExists) return res.status(400).json({ error: 'Username is already in use' });
      user.username = username;
    }

    if (first_name) user.first_name = first_name;
    if (last_name) user.last_name = last_name;

    await user.save();

    const userResponse = user.toJSON();
    delete userResponse.password;

    return res.json({
      message: 'User updated successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('updateUser error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin toggle user status (Suspend / Activate)
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ error: 'Cannot suspend an admin account' });
    }

    user.is_active = is_active;
    await user.save();

    return res.json({
      message: `User account has been ${is_active ? 'activated' : 'suspended'} successfully`,
      user: {
        id: user.id,
        username: user.username,
        is_active: user.is_active
      }
    });
  } catch (error) {
    console.error('toggleUserStatus error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin reset user password
const resetUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const hashedPassword = await hashPassword(password);
    user.password = hashedPassword;
    await user.save();

    return res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('resetPassword error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin delete parent or formateur
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ error: 'Admin account cannot be deleted' });
    }

    await user.destroy();
    return res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('deleteUser error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// --- Dashboard Statistics & Charts ---

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const parents = await User.count({ where: { role: 'parent' } });
    const kids = await User.count({ where: { role: 'kid' } });
    const formateurs = await User.count({ where: { role: 'formateur' } });
    
    const subjects = await Subject.count();
    const courses = await Course.count();
    const pendingCourses = await Course.count({ where: { status: 'submitted' } });
    const publishedCourses = await Course.count({ where: { status: 'published' } });
    const activeCourses = await Course.count({ where: { status: 'approved' } }); // approved but not published is also active, let's sum them
    
    const totalReviews = await Review.count();
    const totalForumQuestions = await ForumQuestion.count();
    const totalEnrollments = await Enrollment.count();

    // Query Popular Courses (limit 5)
    const popularCourses = await Course.findAll({
      attributes: [
        'id', 'title',
        [Course.sequelize.fn('COUNT', Course.sequelize.col('Enrollments.id')), 'enrollmentCount']
      ],
      include: [{
        model: Enrollment,
        as: 'Enrollments',
        attributes: [],
        required: false
      }],
      group: ['Course.id'],
      order: [[Course.sequelize.literal('enrollmentCount'), 'DESC']],
      limit: 5
    });

    // Query Most Active Kids (limit 5)
    const activeKids = await User.findAll({
      where: { role: 'kid' },
      attributes: [
        'id', 'first_name', 'last_name', 'username',
        [User.sequelize.fn('COUNT', User.sequelize.col('Enrollments.id')), 'enrollmentCount']
      ],
      include: [{
        model: Enrollment,
        as: 'Enrollments',
        attributes: [],
        required: false
      }],
      group: ['User.id'],
      order: [[User.sequelize.literal('enrollmentCount'), 'DESC']],
      limit: 5
    });

    // Query Most Active Formateurs (limit 5)
    const activeFormateurs = await User.findAll({
      where: { role: 'formateur' },
      attributes: [
        'id', 'first_name', 'last_name', 'username',
        [User.sequelize.fn('COUNT', User.sequelize.col('FormateurCourses.id')), 'courseCount']
      ],
      include: [{
        model: Course,
        as: 'FormateurCourses',
        attributes: [],
        required: false
      }],
      group: ['User.id'],
      order: [[User.sequelize.literal('courseCount'), 'DESC']],
      limit: 5
    });

    return res.json({
      totalUsers,
      parents,
      kids,
      formateurs,
      subjects,
      courses,
      activeCourses: activeCourses + publishedCourses,
      pendingCourses,
      publishedCourses,
      totalReviews,
      totalForumQuestions,
      totalEnrollments,
      popularCourses,
      activeKids,
      activeFormateurs
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getDashboardCharts = async (req, res) => {
  try {
    // 1. Monthly Registrations (Last 6 months)
    const monthlyRegistrations = await User.findAll({
      attributes: [
        [User.sequelize.fn('DATE_FORMAT', User.sequelize.col('created_at'), '%Y-%m'), 'month'],
        [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count']
      ],
      group: [User.sequelize.fn('DATE_FORMAT', User.sequelize.col('created_at'), '%Y-%m')],
      order: [[User.sequelize.literal('month'), 'ASC']],
      limit: 6
    });

    // 2. Course Completion Rate
    // Returns number of completed vs active enrollments
    const activeEnrollments = await Enrollment.count({ where: { status: 'active' } });
    const completedEnrollments = await Enrollment.count({ where: { status: 'completed' } });

    // 3. Enrollments by Subject
    const enrollmentsBySubject = await Subject.findAll({
      attributes: [
        'id', 'name',
        [Subject.sequelize.fn('COUNT', Subject.sequelize.col('Courses->Enrollments.id')), 'enrollmentCount']
      ],
      include: [{
        model: Course,
        as: 'Courses',
        attributes: [],
        include: [{
          model: Enrollment,
          as: 'Enrollments',
          attributes: []
        }]
      }],
      group: ['Subject.id'],
      order: [[Subject.sequelize.literal('enrollmentCount'), 'DESC']]
    });

    return res.json({
      monthlyRegistrations,
      completionRate: {
        active: activeEnrollments,
        completed: completedEnrollments
      },
      enrollmentsBySubject
    });
  } catch (error) {
    console.error('getDashboardCharts error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  toggleUserStatus,
  resetUserPassword,
  deleteUser,
  getDashboardStats,
  getDashboardCharts
};
