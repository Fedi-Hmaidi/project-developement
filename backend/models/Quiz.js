const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Quiz = sequelize.define('Quiz', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  section_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  passing_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 70 // out of 100
  },
  attempts_allowed: {
    type: DataTypes.INTEGER,
    allowNull: true, // null means unlimited attempts
    defaultValue: 3
  },
  time_limit: {
    type: DataTypes.INTEGER, // in minutes, null means no limit
    allowNull: true
  },
  is_randomized: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'quizzes'
});

module.exports = Quiz;
