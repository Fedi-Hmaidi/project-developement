const { sequelize } = require('../config/db');
const User = require('./User');
const Subject = require('./Subject');
const Course = require('./Course');
const Section = require('./Section');
const Lesson = require('./Lesson');
const Quiz = require('./Quiz');
const Question = require('./Question');
const Enrollment = require('./Enrollment');
const LessonProgress = require('./LessonProgress');
const ForumQuestion = require('./ForumQuestion');
const ForumAnswer = require('./ForumAnswer');
const Review = require('./Review');
const Notification = require('./Notification');

// --- Associations ---

// Self-referencing association for Parent -> Kid
User.hasMany(User, { as: 'Kids', foreignKey: 'parent_id', onDelete: 'CASCADE' });
User.belongsTo(User, { as: 'Parent', foreignKey: 'parent_id' });

// Formateur -> Course
User.hasMany(Course, { as: 'FormateurCourses', foreignKey: 'formateur_id', onDelete: 'CASCADE' });
Course.belongsTo(User, { as: 'Formateur', foreignKey: 'formateur_id' });

// Subject -> Course
Subject.hasMany(Course, { as: 'Courses', foreignKey: 'subject_id', onDelete: 'CASCADE' });
Course.belongsTo(Subject, { as: 'Subject', foreignKey: 'subject_id' });

// Course -> Section
Course.hasMany(Section, { as: 'Sections', foreignKey: 'course_id', onDelete: 'CASCADE' });
Section.belongsTo(Course, { as: 'Course', foreignKey: 'course_id' });

// Section -> Lesson
Section.hasMany(Lesson, { as: 'Lessons', foreignKey: 'section_id', onDelete: 'CASCADE' });
Lesson.belongsTo(Section, { as: 'Section', foreignKey: 'section_id' });

// Section -> Quiz
Section.hasMany(Quiz, { as: 'Quizzes', foreignKey: 'section_id', onDelete: 'CASCADE' });
Quiz.belongsTo(Section, { as: 'Section', foreignKey: 'section_id' });

// Quiz -> Question
Quiz.hasMany(Question, { as: 'Questions', foreignKey: 'quiz_id', onDelete: 'CASCADE' });
Question.belongsTo(Quiz, { as: 'Quiz', foreignKey: 'quiz_id' });

// Kid -> Enrollment
User.hasMany(Enrollment, { as: 'Enrollments', foreignKey: 'kid_id', onDelete: 'CASCADE' });
Enrollment.belongsTo(User, { as: 'Kid', foreignKey: 'kid_id' });

// Course -> Enrollment
Course.hasMany(Enrollment, { as: 'Enrollments', foreignKey: 'course_id', onDelete: 'CASCADE' });
Enrollment.belongsTo(Course, { as: 'Course', foreignKey: 'course_id' });

// Enrollment -> LessonProgress
Enrollment.hasMany(LessonProgress, { as: 'LessonProgresses', foreignKey: 'enrollment_id', onDelete: 'CASCADE' });
LessonProgress.belongsTo(Enrollment, { as: 'Enrollment', foreignKey: 'enrollment_id' });

// Lesson -> LessonProgress
Lesson.hasMany(LessonProgress, { as: 'Progresses', foreignKey: 'lesson_id', onDelete: 'CASCADE' });
LessonProgress.belongsTo(Lesson, { as: 'Lesson', foreignKey: 'lesson_id' });

// Enrollment -> LastViewedLesson (optional reference)
Enrollment.belongsTo(Lesson, { as: 'LastViewedLesson', foreignKey: 'last_viewed_lesson_id', constraints: false });

// Kid -> ForumQuestion
User.hasMany(ForumQuestion, { as: 'ForumQuestions', foreignKey: 'kid_id', onDelete: 'CASCADE' });
ForumQuestion.belongsTo(User, { as: 'Kid', foreignKey: 'kid_id' });

// Course -> ForumQuestion
Course.hasMany(ForumQuestion, { as: 'ForumQuestions', foreignKey: 'course_id', onDelete: 'CASCADE' });
ForumQuestion.belongsTo(Course, { as: 'Course', foreignKey: 'course_id' });

// ForumQuestion -> ForumAnswer
ForumQuestion.hasMany(ForumAnswer, { as: 'Answers', foreignKey: 'question_id', onDelete: 'CASCADE' });
ForumAnswer.belongsTo(ForumQuestion, { as: 'Question', foreignKey: 'question_id' });

// Formateur -> ForumAnswer
User.hasMany(ForumAnswer, { as: 'ForumAnswers', foreignKey: 'formateur_id', onDelete: 'CASCADE' });
ForumAnswer.belongsTo(User, { as: 'Formateur', foreignKey: 'formateur_id' });

// Kid -> Review
User.hasMany(Review, { as: 'Reviews', foreignKey: 'kid_id', onDelete: 'CASCADE' });
Review.belongsTo(User, { as: 'Kid', foreignKey: 'kid_id' });

// Course -> Review
Course.hasMany(Review, { as: 'Reviews', foreignKey: 'course_id', onDelete: 'CASCADE' });
Review.belongsTo(Course, { as: 'Course', foreignKey: 'course_id' });

// User -> Notification
User.hasMany(Notification, { as: 'Notifications', foreignKey: 'user_id', onDelete: 'CASCADE' });
Notification.belongsTo(User, { as: 'User', foreignKey: 'user_id' });

module.exports = {
  sequelize,
  User,
  Subject,
  Course,
  Section,
  Lesson,
  Quiz,
  Question,
  Enrollment,
  LessonProgress,
  ForumQuestion,
  ForumAnswer,
  Review,
  Notification
};
