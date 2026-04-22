require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes        = require('./routes/authRoutes');
const profileRoutes     = require('./routes/profileRoutes');
const portfolioRoutes   = require('./routes/portfolioRoutes');
const projectRoutes     = require('./routes/projectRoutes');
const taskRoutes        = require('./routes/taskRoutes');
const eventRoutes       = require('./routes/eventRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const aiRoutes          = require('./routes/aiRoutes');
const searchRoutes      = require('./routes/searchRoutes');
const assetRoutes       = require('./routes/assetRoutes');
const adminRoutes       = require('./routes/adminRoutes');
const achievementRoutes = require('./routes/achievementRoutes');

// Cron jobs
require('./jobs/notificationCron');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth',          authRoutes);
app.use('/api/profiles',      profileRoutes);
app.use('/api/portfolio',     portfolioRoutes);
app.use('/api/projects',      projectRoutes);
app.use('/api/tasks',         taskRoutes);
app.use('/api/events',        eventRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai',            aiRoutes);
app.use('/api/search',        searchRoutes);
app.use('/api/assets',        assetRoutes);
app.use('/api/admin',         adminRoutes);
app.use('/api/achievements',  achievementRoutes);

// Global error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log('CosWave backend running on http://localhost:' + PORT);
});
