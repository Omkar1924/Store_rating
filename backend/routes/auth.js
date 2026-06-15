const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { validateEmail, validatePassword, validateUserOrStore } = require('../utils/validation');

// POST /api/auth/register — Normal user signup
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, address } = req.body;

    // Standard field validation
    const validation = validateUserOrStore({ name, email, address });
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    // Password validation
    if (!validatePassword(password)) {
      return res.status(400).json({
        errors: {
          password: 'Password must be 8-16 characters long, contain at least one uppercase letter and one special character',
        },
      });
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Check if email already exists
    const userExistQuery = 'SELECT id FROM users WHERE email = $1';
    const userExistResult = await db.query(userExistQuery, [trimmedEmail]);
    if (userExistResult.rows.length > 0) {
      return res.status(400).json({
        errors: { email: 'Email is already registered' },
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const insertUserQuery = `
      INSERT INTO users (name, email, password, address, role)
      VALUES ($1, $2, $3, $4, 'normal_user')
      RETURNING id, name, email, address, role, created_at
    `;
    const result = await db.query(insertUserQuery, [
      name.trim(),
      trimmedEmail,
      hashedPassword,
      address.trim(),
    ]);

    const newUser = result.rows[0];

    // Generate JWT
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// POST /api/auth/login — Login (all roles)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const errors = {};
    if (!email) errors.email = 'Email is required';
    if (!password) errors.password = 'Password is required';

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Find user by email
    const userQuery = 'SELECT * FROM users WHERE email = $1';
    const result = await db.query(userQuery, [trimmedEmail]);
    if (result.rows.length === 0) {
      return res.status(401).json({
        errors: { email: 'Invalid email or password' },
      });
    }

    const user = result.rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        errors: { password: 'Invalid email or password' },
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

module.exports = router;
