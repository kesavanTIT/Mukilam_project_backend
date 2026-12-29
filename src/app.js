import express from 'express';
import cors from 'cors';
import studentRoutes from './routes/studentRoutes.js';
import staffRoutes from './routes/staffRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import examRoutes from './routes/examRoutes.js';
import authRoutes from './routes/authRoutes.js';
import materialRoutes from './routes/materialRoutes.js';
import holidayRoutes from './routes/holidayRoutes.js';
import leaveRoutes from './routes/leaveRoutes.js';
import { authenticate } from './middlewares/authMiddleware.js';

const app = express();

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Global Middlewares
app.use(cors({ exposedHeaders: ['X-Server-Time'] }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static files from uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Mounted APIs
app.use('/api/auth', authRoutes);
app.use('/api/students', authenticate, studentRoutes);
app.use('/api/staff', authenticate, staffRoutes);
app.use('/api/attendance', authenticate, attendanceRoutes);
app.use('/api/payments', authenticate, paymentRoutes);
app.use('/api/exams', authenticate, examRoutes);
app.use('/api/materials', authenticate, materialRoutes);
app.use('/api/holidays', authenticate, holidayRoutes);
app.use('/api/leaves', authenticate, leaveRoutes);

// Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date(),
    uptime: process.uptime(),
  });
});

// Root Route
app.get('/', (req, res) => {
  res.send('Welcome to Mukilam Project Backend API!');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
  });
});

export default app;
