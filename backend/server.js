// ============================================
// BOT FACTORY - MAIN SERVER FILE
// ============================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
const http = require('http');
const socketIO = require('socket.io');

// Initialize Express
const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || "*",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Database connection
const { connectDatabase } = require('./config/database');
connectDatabase();

// Socket.io connection
io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);
  
  socket.on('join-bot-room', (botId) => {
    socket.join(`bot-${botId}`);
    console.log(`Client joined bot room: ${botId}`);
  });
  
  socket.on('bot-message', (data) => {
    io.to(`bot-${data.botId}`).emit('new-message', data);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.set('io', io);

// Import routes
const authRoutes = require('./routes/auth');
const botRoutes = require('./routes/bots');
// ...existing code...

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/bots', botRoutes);
// ...existing code...

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    platform: 'Bot Factory',
    version: '1.0.0'
  });
});

// Admin endpoint
app.get('/api/admin/stats', (req, res) => {
  res.json({
    users: 0,
    bots: 0,
    messages: 0,
    platforms: ['whatsapp', 'sms', 'telegram', 'facebook']
  });
});

// Serve frontend in production
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Something went wrong!',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`
  ============================================
  🚀 BOT FACTORY PLATFORM STARTED
  ============================================
  🌐 Local: http://localhost:${PORT}
  📡 Environment: ${process.env.NODE_ENV}
  ⏰ Time: ${new Date().toLocaleString()}
  ============================================
  `);
});

module.exports = { app, server, io };
