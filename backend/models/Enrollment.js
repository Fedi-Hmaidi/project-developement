const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Enrollment = sequelize.define('Enrollment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  kid_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  course_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  parent_approval_status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    allowNull: false,
    defaultValue: 'pending'
  },
  approved_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('active', 'completed'),
    allowNull: false,
    defaultValue: 'active'
  },
  progress_percent: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  last_viewed_lesson_id: {
    type: DataTypes.UUID,
    allowNull: true
  }
}, {
  tableName: 'enrollments'
});

module.exports = Enrollment;
