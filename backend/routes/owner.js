const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Apply auth middleware to all owner routes
router.use(authenticateToken);
router.use(requireRole(['store_owner']));

// GET /api/owner/dashboard — Avg rating + list of users who rated their store
router.get('/dashboard', async (req, res) => {
  try {
    const ownerId = req.user.id;
    const { sortBy, sortOrder } = req.query;

    // Find the store owned by this store_owner
    const storeQuery = 'SELECT id, name, email, address FROM stores WHERE owner_id = $1';
    const storeResult = await db.query(storeQuery, [ownerId]);

    if (storeResult.rows.length === 0) {
      return res.status(200).json({
        store: null,
        avgRating: 0,
        ratings: [],
      });
    }

    const store = storeResult.rows[0];
    const storeId = store.id;

    // Calculate overall average rating for this store
    const avgRatingQuery = `
      SELECT COALESCE(ROUND(AVG(rating), 2), 0)::float as avg_rating
      FROM ratings
      WHERE store_id = $1
    `;
    const avgRatingResult = await db.query(avgRatingQuery, [storeId]);
    const avgRating = avgRatingResult.rows[0].avg_rating;

    // List of users who rated their store, with sorting
    let ratingsQueryText = `
      SELECT r.id, r.rating, r.created_at, u.name as user_name, u.email as user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = $1
    `;

    // Map query sortBy to safe SQL identifiers
    const allowedSortCols = {
      user_name: 'u.name',
      user_email: 'u.email',
      rating: 'r.rating',
      created_at: 'r.created_at',
    };

    const safeSortBy = allowedSortCols[sortBy] || 'r.created_at';
    const safeSortOrder = sortOrder === 'ASC' ? 'ASC' : 'DESC';

    ratingsQueryText += ` ORDER BY ${safeSortBy} ${safeSortOrder}`;

    const ratingsResult = await db.query(ratingsQueryText, [storeId]);

    res.status(200).json({
      store,
      avgRating,
      ratings: ratingsResult.rows,
    });
  } catch (err) {
    console.error('Error fetching owner dashboard data:', err);
    res.status(500).json({ error: 'Server error while fetching dashboard' });
  }
});

module.exports = router;
