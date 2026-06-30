const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const ForumAnswer = sequelize.define('ForumAnswer', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  question_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  formateur_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  tableName: 'forum_answers'
});

module.exports = ForumAnswer;
