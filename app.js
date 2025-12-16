const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const connectDB = require('./config/db');

// Load env
dotenv.config();

// Connect DB (safe to reuse in serverless cold starts)
connectDB();

const app = express();

// JSON parsing
app.use(express.json());

// Static uploads
app.use('/uploads', express.static('uploads'));

// CORS
const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: corsOrigin, credentials: true }));

// API root
app.get('/api', (req, res) => res.send('CollabCampus API Running'));

// REST routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/invites', require('./routes/invites'));
app.use('/api/resumes', require('./routes/resumes'));

// Health
app.get('/api/health', (req, res) => {
  const state = mongoose.connection.readyState;
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({ status: 'ok', db: states[state] || String(state) });
});

// Serve frontend build (SPA)
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

module.exports = app;
