require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const swapRoutes = require('./routes/swap');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api', swapRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'SlotSwapper API is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 SlotSwapper API Server is running on port ${PORT}`);
  console.log(`📍 API Base URL: http://localhost:${PORT}/api`);
  console.log(`\n📋 Available endpoints:`);
  console.log(`   POST   /api/auth/signup`);
  console.log(`   POST   /api/auth/login`);
  console.log(`   GET    /api/events`);
  console.log(`   POST   /api/events`);
  console.log(`   GET    /api/events/:id`);
  console.log(`   PUT    /api/events/:id`);
  console.log(`   PATCH  /api/events/:id/status`);
  console.log(`   DELETE /api/events/:id`);
  console.log(`   GET    /api/swappable-slots`);
  console.log(`   POST   /api/swap-request`);
  console.log(`   GET    /api/swap-requests/incoming`);
  console.log(`   GET    /api/swap-requests/outgoing`);
  console.log(`   POST   /api/swap-response/:requestId`);
  console.log(`\n✨ Ready to accept requests!\n`);
});

module.exports = app;
