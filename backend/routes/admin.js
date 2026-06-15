const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db');
const { validateEmail, validatePassword, validateUserOrStore } = require('../utils/validation');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Apply auth middleware to all admin routes
router.use(authenticateToken);
router.use(requireRole(['system_admin']));

// POST /api/admin/users — Create user (any role)
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    // Validate fields
    const validation = validateUserOrStore({ name, email, address });
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    // Validate password
    if (!validatePassword(password)) {
      return res.status(400).json({
        errors: {
          password: 'Password must be 8-16 characters, contain at least one uppercase letter and one special character',
        },
      });
    }

    // Validate role
    if (!['system_admin', 'normal_user', 'store_owner'].includes(role)) {
      return res.status(400).json({
        errors: { role: 'Invalid role selected' },
      });
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Check email availability
    const emailCheck = await db.query('SELECT id FROM users WHERE email = $1', [trimmedEmail]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({
        errors: { email: 'Email is already registered' },
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const insertQuery = `
      INSERT INTO users (name, email, password, address, role)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, email, address, role, created_at
    `;
    const result = await db.query(insertQuery, [
      name.trim(),
      trimmedEmail,
      hashedPassword,
      address.trim(),
      role,
    ]);

    res.status(201).json({
      message: 'User created successfully',
      user: result.rows[0],
    });
  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).json({ error: 'Server error while creating user' });
  }
});

// GET /api/admin/users — List all users (filters: name, email, address, role; sorting)
router.get('/users', async (req, res) => {
  try {
    const { name, email, address, role, sortBy, sortOrder } = req.query;

    let queryText = 'SELECT id, name, email, address, role, created_at FROM users';
    const queryParams = [];
    const conditions = [];

    if (name) {
      queryParams.push(`%${name}%`);
      conditions.push(`name ILIKE $${queryParams.length}`);
    }
    if (email) {
      queryParams.push(`%${email}%`);
      conditions.push(`email ILIKE $${queryParams.length}`);
    }
    if (address) {
      queryParams.push(`%${address}%`);
      conditions.push(`address ILIKE $${queryParams.length}`);
    }
    if (role) {
      queryParams.push(role);
      conditions.push(`role = $${queryParams.length}`);
    }

    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }

    // Validate sorting parameters to prevent SQL injection
    const allowedSortCols = ['id', 'name', 'email', 'address', 'role', 'created_at'];
    const safeSortBy = allowedSortCols.includes(sortBy) ? sortBy : 'created_at';
    const safeSortOrder = sortOrder === 'ASC' ? 'ASC' : 'DESC';

    queryText += ` ORDER BY ${safeSortBy} ${safeSortOrder}`;

    const result = await db.query(queryText, queryParams);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Server error while fetching users' });
  }
});

// GET /api/admin/users/:id — Get user detail (include avg rating if store_owner)
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const userQuery = 'SELECT id, name, email, address, role, created_at FROM users WHERE id = $1';
    const userResult = await db.query(userQuery, [id]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    if (user.role === 'store_owner') {
      // Find average rating of store owned by this user
      const ratingQuery = `
        SELECT s.id as store_id, s.name as store_name, COALESCE(ROUND(AVG(r.rating), 2), 0) as avg_rating
        FROM stores s
        LEFT JOIN ratings r ON s.id = r.store_id
        WHERE s.owner_id = $1
        GROUP BY s.id
      `;
      const ratingResult = await db.query(ratingQuery, [id]);
      if (ratingResult.rows.length > 0) {
        user.store = ratingResult.rows[0];
        user.avg_rating = ratingResult.rows[0].avg_rating;
      } else {
        user.store = null;
        user.avg_rating = 0;
      }
    }

    res.status(200).json(user);
  } catch (err) {
    console.error('Error fetching user detail:', err);
    res.status(500).json({ error: 'Server error while fetching user details' });
  }
});

// GET /api/admin/stores — List all stores (name, email, address, avg rating; filters + sorting)
router.get('/stores', async (req, res) => {
  try {
    const { name, email, address, sortBy, sortOrder } = req.query;

    let queryText = `
      SELECT s.id, s.name, s.email, s.address, s.created_at, 
             COALESCE(u.name, 'No Owner Assigned') as owner_name,
             u.id as owner_id,
             COALESCE(ROUND(AVG(r.rating), 2), 0)::float as avg_rating
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
    `;
    
    const queryParams = [];
    const conditions = [];

    if (name) {
      queryParams.push(`%${name}%`);
      conditions.push(`s.name ILIKE $${queryParams.length}`);
    }
    if (email) {
      queryParams.push(`%${email}%`);
      conditions.push(`s.email ILIKE $${queryParams.length}`);
    }
    if (address) {
      queryParams.push(`%${address}%`);
      conditions.push(`s.address ILIKE $${queryParams.length}`);
    }

    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }

    queryText += ' GROUP BY s.id, u.id';

    // Validate sorting parameters
    const allowedSortCols = ['id', 'name', 'email', 'address', 'created_at', 'avg_rating'];
    const safeSortBy = allowedSortCols.includes(sortBy) ? sortBy : 's.created_at';
    
    // Prefix sorting column properly if it matches stores table columns
    let sortCol = safeSortBy;
    if (['id', 'name', 'email', 'address', 'created_at'].includes(safeSortBy)) {
      sortCol = `s.${safeSortBy}`;
    }

    const safeSortOrder = sortOrder === 'ASC' ? 'ASC' : 'DESC';
    queryText += ` ORDER BY ${sortCol} ${safeSortOrder}`;

    const result = await db.query(queryText, queryParams);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching stores:', err);
    res.status(500).json({ error: 'Server error while fetching stores' });
  }
});

// POST /api/admin/stores — Create a store
router.post('/stores', async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    // Validate store fields
    const validation = validateUserOrStore({ name, email, address });
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    // Verify owner exists and has store_owner role
    let validOwnerId = null;
    if (owner_id) {
      const ownerQuery = 'SELECT id, role FROM users WHERE id = $1';
      const ownerResult = await db.query(ownerQuery, [owner_id]);
      if (ownerResult.rows.length === 0) {
        return res.status(400).json({
          errors: { owner_id: 'Selected owner does not exist' },
        });
      }
      if (ownerResult.rows[0].role !== 'store_owner') {
        return res.status(400).json({
          errors: { owner_id: 'Selected owner is not a store owner' },
        });
      }
      validOwnerId = owner_id;
    }

    // Insert store
    const insertStoreQuery = `
      INSERT INTO stores (name, email, address, owner_id)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, address, owner_id, created_at
    `;
    const result = await db.query(insertStoreQuery, [
      name.trim(),
      email.trim().toLowerCase(),
      address.trim(),
      validOwnerId,
    ]);

    res.status(201).json({
      message: 'Store created successfully',
      store: result.rows[0],
    });
  } catch (err) {
    console.error('Error creating store:', err);
    res.status(500).json({ error: 'Server error while creating store' });
  }
});

// GET /api/admin/dashboard — Return: total users, total stores, total ratings
router.get('/dashboard', async (req, res) => {
  try {
    const usersCountQuery = 'SELECT COUNT(*)::int as count FROM users';
    const storesCountQuery = 'SELECT COUNT(*)::int as count FROM stores';
    const ratingsCountQuery = 'SELECT COUNT(*)::int as count FROM ratings';

    const [usersRes, storesRes, ratingsRes] = await Promise.all([
      db.query(usersCountQuery),
      db.query(storesCountQuery),
      db.query(ratingsCountQuery),
    ]);

    res.status(200).json({
      totalUsers: usersRes.rows[0].count,
      totalStores: storesRes.rows[0].count,
      totalRatings: ratingsRes.rows[0].count,
    });
  } catch (err) {
    console.error('Error fetching dashboard counts:', err);
    res.status(500).json({ error: 'Server error while fetching dashboard statistics' });
  }
});

module.exports = router;
