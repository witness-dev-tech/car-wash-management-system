const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');

// Register a new user account
router.post('/register', async (req, res) => {
  const { username, password } = req.body;

  // Validation boundary: ensure fields aren't blank
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }

  try {
    // Check if the username identifier is already registered
    const [existingUsers] = await db.query('SELECT * FROM Users WHERE Username = ?', [username]);
    if (existingUsers.length > 0) {
      return res.status(409).json({ message: 'Username is already taken' });
    }

    // Generate salt and hash the plaintext password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Persist the new operator profile to the database
    await db.query(
      'INSERT INTO Users (Username, Password) VALUES (?, ?)',
      [username, hashedPassword]
    );

    res.status(201).json({ message: 'User registration successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server database registration fault', error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: 'Username and password required' });
  try {
    const [rows] = await db.query('SELECT * FROM Users WHERE Username = ?', [username]);
    if (rows.length === 0)
      return res.status(401).json({ message: 'Invalid credentials' });
    const user = rows[0];
    const match = await bcrypt.compare(password, user.Password);
    if (!match)
      return res.status(401).json({ message: 'Invalid credentials' });
    req.session.user = { id: user.UserID, username: user.Username };
    res.json({ message: 'Login successful', user: { username: user.Username } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ message: 'Logged out successfully' });
  });
});

// Check session
router.get('/me', (req, res) => {
  if (req.session.user)
    return res.json({ user: req.session.user });
  res.status(401).json({ message: 'Not authenticated' });
});

module.exports = router;