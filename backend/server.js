const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const { seedAdmin } = require('./config/seed');
const models = require('./models'); // imports all models and sets up associations

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Import routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const parentRoutes = require('./routes/parentRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const courseRoutes = require('./routes/courseRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const path = require('path');
const http = require('http');
const { initSocket } = require('./utils/notification');

app.use(helmet({
  crossOriginResourcePolicy: false // Needed so frontend can load local media resources from backend
}));
app.use(cors());
app.use(cookieParser());
app.use(express.json());

// Serve static upload files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/parent', parentRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'LMS Backend is running' });
});

const startServer = async () => {
  // Connect to Database
  await connectDB();

  // Sync Database models
  try {
    // Using alter: true in development to update schemas dynamically
    await models.sequelize.sync({ alter: true });
    console.log('Database tables synchronized successfully.');
    
    // Seed default Admin user
    await seedAdmin();
  } catch (error) {
    console.error('Failed to sync database tables:', error);
  }

  const server = http.createServer(app);
  initSocket(server);

  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
