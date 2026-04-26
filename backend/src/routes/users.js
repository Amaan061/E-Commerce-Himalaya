const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/users/addresses
router.get('/addresses', auth, async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM addresses WHERE user_id=$1 ORDER BY is_default DESC, created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/users/addresses
router.post('/addresses', auth, async (req, res) => {
  try {
    const { name, phone, line1, line2, city, state, pincode, country, is_default } = req.body;
    if (is_default) {
      await db.query('UPDATE addresses SET is_default=FALSE WHERE user_id=$1', [req.user.id]);
    }
    const { rows } = await db.query(
      `INSERT INTO addresses (user_id,name,phone,line1,line2,city,state,pincode,country,is_default)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [req.user.id, name, phone, line1, line2, city, state, pincode, country || 'India', !!is_default]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/users/addresses/:id
router.put('/addresses/:id', auth, async (req, res) => {
  try {
    const { name, phone, line1, line2, city, state, pincode, country, is_default } = req.body;
    if (is_default) {
      await db.query('UPDATE addresses SET is_default=FALSE WHERE user_id=$1', [req.user.id]);
    }
    const { rows } = await db.query(
      `UPDATE addresses SET name=$1,phone=$2,line1=$3,line2=$4,city=$5,state=$6,
       pincode=$7,country=$8,is_default=$9
       WHERE id=$10 AND user_id=$11 RETURNING *`,
      [name, phone, line1, line2, city, state, pincode, country || 'India', !!is_default, req.params.id, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Address not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/users/addresses/:id
router.delete('/addresses/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM addresses WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Address deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/wishlist
router.get('/wishlist', auth, async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT w.id AS wishlist_id, b.id, b.title, b.author, b.price, b.mrp,
              b.cover_image, b.stock, g.name AS genre
       FROM wishlists w
       JOIN books b ON b.id=w.book_id
       LEFT JOIN genres g ON g.id=b.genre_id
       WHERE w.user_id=$1 ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/users/wishlist/:bookId
router.post('/wishlist/:bookId', auth, async (req, res) => {
  try {
    await db.query(
      'INSERT INTO wishlists (user_id,book_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
      [req.user.id, req.params.bookId]
    );
    res.json({ message: 'Added to wishlist' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/users/wishlist/:bookId
router.delete('/wishlist/:bookId', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM wishlists WHERE user_id=$1 AND book_id=$2', [req.user.id, req.params.bookId]);
    res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/recommendations — personalized picks based on order + wishlist history
router.get('/recommendations', auth, async (req, res) => {
  try {
    const { rows } = await db.query(`
      WITH user_genres AS (
        SELECT b.genre_id, COUNT(*) * 2 AS weight
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN books b ON b.id = oi.book_id
        WHERE o.user_id = $1 AND b.genre_id IS NOT NULL
        GROUP BY b.genre_id
        UNION ALL
        SELECT b.genre_id, COUNT(*) AS weight
        FROM wishlists w
        JOIN books b ON b.id = w.book_id
        WHERE w.user_id = $1 AND b.genre_id IS NOT NULL
        GROUP BY b.genre_id
      ),
      top_genres AS (
        SELECT genre_id FROM user_genres
        GROUP BY genre_id ORDER BY SUM(weight) DESC LIMIT 3
      ),
      purchased AS (
        SELECT DISTINCT oi.book_id
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        WHERE o.user_id = $1
      )
      SELECT b.id, b.title, b.author, b.price, b.mrp, b.cover_image, b.stock,
             g.name AS genre, ROUND(AVG(r.rating), 1) AS avg_rating
      FROM books b
      JOIN top_genres tg ON b.genre_id = tg.genre_id
      LEFT JOIN genres g ON g.id = b.genre_id
      LEFT JOIN reviews r ON r.book_id = b.id
      WHERE b.is_active = TRUE
        AND b.id NOT IN (SELECT book_id FROM purchased)
      GROUP BY b.id, g.name
      ORDER BY b.sold_count DESC, AVG(r.rating) DESC NULLS LAST
      LIMIT 8
    `, [req.user.id]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

module.exports = router;
