const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { Notification } = require('../models');

let io = null;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // In production, restrict this to frontend url
      methods: ['GET', 'POST']
    }
  });

  // Authentication Middleware for Socket.io
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      jwt.verify(token, process.env.JWT_SECRET || 'fallbacksecret', (err, decoded) => {
        if (err) {
          return next(new Error('Authentication error: Invalid token'));
        }
        socket.user = decoded;
        next();
      });
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id;
    console.log(`User connected to socket: ${socket.user.username} (${userId})`);

    // Join room for this specific user
    socket.join(userId);

    socket.on('disconnect', () => {
      console.log(`User disconnected from socket: ${socket.user.username}`);
    });
  });

  return io;
};

// Send real-time notification and persist to database
const sendNotification = async (userId, type, content, metadata = {}) => {
  try {
    // 1. Persist to MySQL
    const notification = await Notification.create({
      user_id: userId,
      type,
      content,
      metadata: metadata || null,
      is_read: false
    });

    // 2. Emit via socket.io if initialized
    if (io) {
      io.to(userId).emit('notification', {
        id: notification.id,
        type: notification.type,
        content: notification.content,
        metadata: notification.metadata,
        is_read: notification.is_read,
        createdAt: notification.createdAt
      });
      console.log(`Live notification sent to user ${userId} (${type})`);
    } else {
      console.log(`Socket not initialized. Persisted notification to DB for user ${userId}`);
    }

    return notification;
  } catch (error) {
    console.error('sendNotification error:', error);
  }
};

module.exports = {
  initSocket,
  sendNotification,
  getIo: () => io
};
