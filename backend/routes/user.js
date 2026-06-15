const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db');
const { validatePassword } = require('../utils/validation');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Apply auth middleware to all user routes
router.use(authenticateToken);

// GET /api/stores — List all stores with avg rating and user's own rating
// Accessible by normal_user
router.get('/stores', requireRole(['normal_user']), async (req, res) => {
  try {
    const { sortBy, sortOrder } = req.query;
    const userId = req.user.id;

    // Build subquery/CTE to allow sorting on calculated fields (like avg_rating and my_rating)
    let queryText = `
      WITH store_ratings AS (
        SELECT s.id, s.name, s.email, s.address, s.created_at,
               COALESCE(ROUND(AVG(r.rating), 2), 0)::float as avg_rating,
               COALESCE((SELECT rating FROM ratings WHERE user_id = $1 AND store_id = s.id), 0) as my_rating
        FROM stores s
        LEFT JOIN ratings r ON s.id = r.store_id
        GROUP BY s.id
      )
      SELECT * FROM store_ratings
    `;

    // Validate and build sorting
    const allowedSortCols = ['name', 'address', 'avg_rating', 'my_rating'];
    const safeSortBy = allowedSortCols.includes(sortBy) ? sortBy : 'name';
    const safeSortOrder = sortOrder === 'DESC' ? 'DESC' : 'ASC';

    queryText += ` ORDER BY ${safeSortBy} ${safeSortOrder}`;

    const result = await db.query(queryText, [userId]);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching stores for user:', err);
    res.status(500).json({ error: 'Server error while fetching stores' });
  }
});

// POST /api/ratings — Submit a rating
// Accessible by normal_user
router.post('/ratings', requireRole(['normal_user']), async (req, res) => {
  try {
    const { store_id, rating } = req.body;
    const userId = req.user.id;

    if (!store_id) {
      return res.status(400).json({ error: 'Store ID is required' });
    }

    const ratingVal = parseInt(rating, 10);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
    }

    // Check if store exists
    const storeCheck = await db.query('SELECT id FROM stores WHERE id = $1', [store_id]);
    if (storeCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Insert rating, catch duplicate unique key violation
    try {
      const insertQuery = `
        INSERT INTO ratings (user_id, store_id, rating)
        VALUES ($1, $2, $3)
        RETURNING id, user_id, store_id, rating, created_at
      `;
      const result = await db.query(insertQuery, [userId, store_id, ratingVal]);
      res.status(201).json({
        message: 'Rating submitted successfully',
        rating: result.rows[0],
      });
    } catch (dbErr) {
      if (dbErr.code === '23505') {
        return res.status(400).json({ error: 'You have already rated this store. Please update your existing rating instead.' });
      }
      throw dbErr;
    }
  } catch (err) {
    console.error('Error submitting rating:', err);
    res.status(500).json({ error: 'Server error while submitting rating' });
  }
});

// PUT /api/ratings/:store_id — Update own rating
// Accessible by normal_user
router.put('/ratings/:store_id', requireRole(['normal_user']), async (req, res) => {
  try {
    const { store_id } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    const ratingVal = parseInt(rating, 10);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
    }

    const updateQuery = `
      UPDATE ratings
      SET rating = $1, created_at = CURRENT_TIMESTAMP
      WHERE user_id = $2 AND store_id = $3
      RETURNING id, user_id, store_id, rating, created_at
    `;
    const result = await db.query(updateQuery, [ratingVal, userId, store_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Rating not found. Submit a rating first.' });
    }

    res.status(200).json({
      message: 'Rating updated successfully',
      rating: result.rows[0],
    });
  } catch (err) {
    console.error('Error updating rating:', err);
    res.status(500).json({ error: 'Server error while updating rating' });
  }
});

// PUT /api/users/password — Update password
// Accessible by both normal_user and store_owner
router.put('/users/password', requireRole(['normal_user', 'store_owner']), async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    const errors = {};
    if (!currentPassword) errors.currentPassword = 'Current password is required';
    if (!newPassword) errors.newPassword = 'New password is required';

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        errors: {
          newPassword: 'Password must be 8-16 characters, contain at least one uppercase letter and one special character',
        },
      });
    }

    // Fetch user current password
    const userQuery = 'SELECT password FROM users WHERE id = $1';
    const userResult = await db.query(userQuery, [userId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        errors: { currentPassword: 'Current password is incorrect' },
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await db.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, userId]);

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Error updating password:', err);
    res.status(500).json({ error: 'Server error while updating password' });
  }
});

module.exports = router;
