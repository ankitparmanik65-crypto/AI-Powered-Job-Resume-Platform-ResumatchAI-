const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const routes = require('./routes/index');
const socketHandler = require('./socket/socketHandler');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

console.log('📦 MONGO_URI:', process.env.MONGO_URI ? '✅ Present' : '❌ Missing');
console.log('📦 JWT_SECRET:', process.env.JWT_SECRET ? '✅ Present' : '❌ Missing');

connectDB();

const app = express();

// Create HTTP server (for Socket.IO)
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:5173', 
      'http://localhost:3000', 
      'http://localhost:5174',
      'https://ai-powered-job-resume-platform-resu.vercel.app' 
    ],
    credentials: true,
    methods: ['GET', 'POST']
  }
});

// Initialize socket handler
socketHandler(io);

// Make io accessible in routes/controllers
app.set('io', io);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
  origin: "https://ai-powered-job-resume-platform-resu.vercel.app",
  credentials: true
}));
app.use(helmet({
  contentSecurityPolicy: false
}));
app.use(morgan('dev'));

// Routes
app.use('/api', routes);

// Health check
app.get('/', (req, res) => {
  res.send('✅ AI Resume Platform API is running...');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔌 Socket.IO ready`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
});