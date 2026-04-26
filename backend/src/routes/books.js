const router = require('express').Router();
const db = require('../db');

// GET /api/books — with filters, search, pagination, sorting
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      genre,
      author,
      minPrice,
      maxPrice,
      sort = 'newest',
      available,
      featured,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    const conditions = ['b.is_active = TRUE'];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(b.title ILIKE $${params.length} OR b.author ILIKE $${params.length} OR g.name ILIKE $${params.length})`);
    }
    if (genre) {
      params.push(genre);
      conditions.push(`g.slug = $${params.length}`);
    }
    if (author) {
      params.push(`%${author}%`);
      conditions.push(`b.author ILIKE $${params.length}`);
    }
    if (minPrice) {
      params.push(parseFloat(minPrice));
      conditions.push(`b.price >= $${params.length}`);
    }
    if (maxPrice) {
      params.push(parseFloat(maxPrice));
      conditions.push(`b.price <= $${params.length}`);
    }
    if (available === 'true') conditions.push('b.stock > 0');
    if (featured === 'true') conditions.push('b.is_featured = TRUE');

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const orderMap = {
      newest:       'b.created_at DESC',
      oldest:       'b.created_at ASC',
      price_asc:    'b.price ASC',
      price_desc:   'b.price DESC',
      bestsellers:  'b.sold_count DESC',
      rating:       'avg_rating DESC NULLS LAST',
      title_asc:    'b.title ASC',
    };
    const orderBy = orderMap[sort] || 'b.created_at DESC';

    const countQ = `SELECT COUNT(*) FROM books b LEFT JOIN genres g ON g.id=b.genre_id ${where}`;
    const dataQ = `
      SELECT
        b.id, b.title, b.author, b.publisher, b.isbn,
        b.price, b.mrp, b.stock, b.cover_image,
        b.is_featured, b.sold_count, b.language, b.pages,
        g.name AS genre, g.slug AS genre_slug,
        ROUND(AVG(r.rating),1) AS avg_rating,
        COUNT(r.id)::int AS review_count
      FROM books b
      LEFT JOIN genres g ON g.id = b.genre_id
      LEFT JOIN reviews r ON r.book_id = b.id
      ${where}
      GROUP BY b.id, g.name, g.slug
      ORDER BY ${orderBy}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const [countRes, dataRes] = await Promise.all([
      db.query(countQ, params),
      db.query(dataQ, [...params, parseInt(limit), offset]),
    ]);

    res.json({
      books: dataRes.rows,
      total: parseInt(countRes.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(parseInt(countRes.rows[0].count) / parseInt(limit)),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/books/suggest?q= — autocomplete (max 6 results)
router.get('/suggest', async (req, res) => {
  try {
    const q = (req.query.q || '').toString().trim();
    if (q.length < 2) return res.json([]);

    const { rows } = await db.query(`
      SELECT b.id, b.title, b.author, b.cover_image, b.price, g.name AS genre
      FROM books b
      LEFT JOIN genres g ON g.id = b.genre_id
      WHERE b.is_active = TRUE
        AND (b.title ILIKE $1 OR b.author ILIKE $1)
      ORDER BY
        CASE WHEN b.title ILIKE $2 THEN 0 WHEN b.author ILIKE $2 THEN 1 ELSE 2 END,
        b.sold_count DESC
      LIMIT 6
    `, [`%${q}%`, `${q}%`]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

// GET /api/books/genres
router.get('/genres', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM genres ORDER BY name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/books/featured
router.get('/featured', async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT b.id, b.title, b.author, b.price, b.mrp, b.cover_image, b.stock,
             g.name AS genre, ROUND(AVG(r.rating),1) AS avg_rating
      FROM books b
      LEFT JOIN genres g ON g.id=b.genre_id
      LEFT JOIN reviews r ON r.book_id=b.id
      WHERE b.is_featured=TRUE AND b.is_active=TRUE
      GROUP BY b.id, g.name
      ORDER BY b.sold_count DESC LIMIT 8`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/books/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT b.*, g.name AS genre, g.slug AS genre_slug,
             ROUND(AVG(r.rating),1) AS avg_rating,
             COUNT(r.id)::int AS review_count
      FROM books b
      LEFT JOIN genres g ON g.id=b.genre_id
      LEFT JOIN reviews r ON r.book_id=b.id
      WHERE b.id=$1 AND b.is_active=TRUE
      GROUP BY b.id, g.name, g.slug`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Book not found' });

    // Related books (same genre)
    const related = await db.query(`
      SELECT b.id, b.title, b.author, b.price, b.cover_image, b.stock,
             ROUND(AVG(r.rating),1) AS avg_rating
      FROM books b
      LEFT JOIN reviews r ON r.book_id=b.id
      WHERE b.genre_id=$1 AND b.id<>$2 AND b.is_active=TRUE
      GROUP BY b.id
      ORDER BY b.sold_count DESC LIMIT 4`,
      [rows[0].genre_id, req.params.id]
    );

    res.json({ ...rows[0], related: related.rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/books/:id/also-bought — collaborative filtering
router.get('/:id/also-bought', async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT b.id, b.title, b.author, b.price, b.mrp, b.cover_image, b.stock,
             g.name AS genre,
             COUNT(oi2.id) AS co_count,
             ROUND(AVG(r.rating), 1) AS avg_rating
      FROM order_items oi1
      JOIN order_items oi2 ON oi1.order_id = oi2.order_id AND oi2.book_id != $1::uuid
      JOIN books b ON b.id = oi2.book_id AND b.is_active = TRUE
      LEFT JOIN genres g ON g.id = b.genre_id
      LEFT JOIN reviews r ON r.book_id = b.id
      WHERE oi1.book_id = $1::uuid
      GROUP BY b.id, g.name
      ORDER BY co_count DESC, b.sold_count DESC
      LIMIT 4
    `, [req.params.id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

// GET /api/books/:id/reviews (with pagination + likes)
const jwt = require('jsonwebtoken');
router.get('/:id/reviews', async (req, res) => {
  try {
    const { page = 1, limit = 5 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Optionally decode current user for user_liked field
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try { userId = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET).id; } catch {}
    }

    const countQ = `SELECT COUNT(*) FROM reviews WHERE book_id=$1`;
    const dataQ = `
      SELECT r.*, u.name AS user_name,
             COALESCE(lc.likes_count, 0)::int AS likes_count,
             CASE WHEN ul.user_id IS NOT NULL THEN true ELSE false END AS user_liked
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      LEFT JOIN (
        SELECT review_id, COUNT(*)::int AS likes_count FROM review_likes GROUP BY review_id
      ) lc ON lc.review_id = r.id
      LEFT JOIN review_likes ul ON ul.review_id = r.id AND ul.user_id = $4
      WHERE r.book_id = $1
      ORDER BY r.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const [countRes, dataRes] = await Promise.all([
      db.query(countQ, [req.params.id]),
      db.query(dataQ, [req.params.id, parseInt(limit), offset, userId]),
    ]);

    res.json({
      reviews: dataRes.rows,
      total: parseInt(countRes.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(parseInt(countRes.rows[0].count) / parseInt(limit)),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/books/:id/reviews (auth required)
const auth = require('../middleware/auth');
router.post('/:id/reviews', auth, async (req, res) => {
  try {
    const { rating, title, body } = req.body;
    const { rows } = await db.query(
      `INSERT INTO reviews (book_id, user_id, rating, title, body)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (book_id,user_id) DO UPDATE SET rating=$3,title=$4,body=$5
       RETURNING *`,
      [req.params.id, req.user.id, rating, title, body]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/books/:bookId/reviews/:reviewId/like — toggle like (auth required)
router.post('/:bookId/reviews/:reviewId/like', auth, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id;

    const existing = await db.query(
      'SELECT 1 FROM review_likes WHERE review_id=$1 AND user_id=$2',
      [reviewId, userId]
    );

    if (existing.rows.length) {
      await db.query('DELETE FROM review_likes WHERE review_id=$1 AND user_id=$2', [reviewId, userId]);
    } else {
      await db.query('INSERT INTO review_likes (review_id, user_id) VALUES ($1,$2)', [reviewId, userId]);
    }

    const { rows } = await db.query(
      'SELECT COUNT(*)::int AS likes_count FROM review_likes WHERE review_id=$1',
      [reviewId]
    );
    res.json({ liked: !existing.rows.length, likes_count: rows[0].likes_count });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
