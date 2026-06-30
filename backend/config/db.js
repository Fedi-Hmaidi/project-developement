const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'kids_lms',
  process.env.DB_USER || 'lmsuser',
  process.env.DB_PASS || 'lmspassword',
  {
    host: process.env.DB_HOST || 'db',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true // converts camelCase to snake_case for column names
    }
  }
);

const connectDB = async () => {
  let retries = 5;
  while (retries) {
    try {
      await sequelize.authenticate();
      console.log('Database connected successfully.');
      break;
    } catch (err) {
      console.error('Database connection failed. Retrying in 5 seconds...', err.message);
      retries -= 1;
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
  if (retries === 0) {
    console.error('Could not connect to database after several attempts. Exiting...');
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
