const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const LessonProgress = sequelize.define('LessonProgress', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  enrollment_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  lesson_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  started_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('started', 'completed'),
    allowNull: false,
    defaultValue: 'started'
  }
}, {
  tableName: 'lesson_progress',
  indexes: [
    {
      unique: true,
      fields: ['enrollment_id', 'lesson_id']
    }
  ]
});

module.exports = LessonProgress;
