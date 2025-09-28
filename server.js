const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
console.log('DASHBOARD_USER:', process.env.DASHBOARD_USER, 'DASHBOARD_PASS:', process.env.DASHBOARD_PASS);

const app = express(); // ✅ app must be initialized first

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const bookRoutes = require('./routes/books');
const issueRoutes = require('./routes/issue');
const loginRoute = require('./routes/login');

app.use('/api/books', bookRoutes);
app.use('/api/issue', issueRoutes);
app.use('/api/login', loginRoute);

// Static frontend (optional)
app.use(express.static('public'));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


