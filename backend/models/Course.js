const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  subject_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  formateur_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  thumbnail: {
    type: DataTypes.STRING,
    allowNull: true
  },
  difficulty: {
    type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'),
    allowNull: false,
    defaultValue: 'beginner'
  },
  estimated_duration: {
    type: DataTypes.STRING, // e.g. "4 hours", "90 minutes"
    allowNull: true
  },
  learning_objectives: {
    type: DataTypes.JSON, // Array of strings
    allowNull: true
  },
  prerequisites: {
    type: DataTypes.JSON, // Array of strings
    allowNull: true
  },
  tags: {
    type: DataTypes.JSON, // Array of tags
    allowNull: true
  },
  language: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'English'
  },
  is_free: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.00
  },
  status: {
    type: DataTypes.ENUM('draft', 'submitted', 'approved', 'published', 'rejected'),
    allowNull: false,
    defaultValue: 'draft'
  },
  rejection_reason: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'courses'
});

module.exports = Course;
