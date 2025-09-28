const express = require('express');
const router = express.Router();
require('dotenv').config();

router.post('/', (req, res) => {
  const { username, password } = req.body;

  const envUser = process.env.DASHBOARD_USER;
  const envPass = process.env.DASHBOARD_PASS;

  if (username === envUser && password === envPass) {
    res.status(200).json({ success: true });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

module.exports = router;
