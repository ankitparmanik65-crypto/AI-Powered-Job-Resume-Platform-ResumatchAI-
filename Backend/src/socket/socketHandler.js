const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Store online users
const onlineUsers = new Map();

const socketHandler = (io) => {
  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      let token = socket.handshake.auth?.token;
      
      // Also check cookies
      if (!token && socket.handshake.headers.cookie) {
        const cookies = socket.handshake.headers.cookie.split(';').reduce((acc, cookie) => {
          const [key, value] = cookie.trim().split('=');
          acc[key] = value;
          return acc;
        }, {});
        token = cookies.token;
      }

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.userRole = user.role;
      socket.userName = user.name;
      next();
    } catch (error) {
      console.error('Socket auth error:', error.message);
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.userName} (${socket.userId})`);

    // Track online user
    onlineUsers.set(socket.userId, socket.id);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);
    socket.join(`role:${socket.userRole}`);

    // Broadcast online count
    io.emit('online_count', onlineUsers.size);

    // Send welcome notification
    socket.emit('connected', {
      message: 'Connected to real-time notifications',
      userId: socket.userId
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.userName}`);
      onlineUsers.delete(socket.userId);
      io.emit('online_count', onlineUsers.size);
    });

    // Test event
    socket.on('ping_server', () => {
      socket.emit('pong_server', { time: new Date() });
    });
  });

  // ============ HELPER FUNCTIONS ============
  
  // Send notification to specific user
  io.sendNotification = (userId, notification) => {
    io.to(`user:${userId}`).emit('notification', notification);
  };

  // Send to all recruiters
  io.sendToRecruiters = (notification) => {
    io.to('role:recruiter').emit('notification', notification);
  };

  // Send to all candidates
  io.sendToCandidates = (notification) => {
    io.to('role:candidate').emit('notification', notification);
  };

  // Send to all
  io.broadcastNotification = (notification) => {
    io.emit('notification', notification);
  };

  return io;
};

module.exports = socketHandler;