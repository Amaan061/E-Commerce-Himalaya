const router = require('express').Router();
const db = require('../db');
const adminAuth = require('../middleware/adminAuth');

// All routes require admin
router.use(adminAuth);

// ── DASHBOARD ────────────────────────────────────────────────────────────────

// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [salesToday, salesMonth, salesAll, ordersAll, popularBooks, revenueGraph, lowStock] =
      await Promise.all([
        db.query(`SELECT COALESCE(SUM(total),0) AS total FROM orders
                  WHERE payment_status='paid' AND created_at::date=CURRENT_DATE`),
        db.query(`SELECT COALESCE(SUM(total),0) AS total FROM orders
                  WHERE payment_status='paid'
                  AND date_trunc('month',created_at)=date_trunc('month',NOW())`),
        db.query(`SELECT COALESCE(SUM(total),0) AS total FROM orders WHERE payment_status='paid'`),
        db.query(`SELECT COUNT(*) AS total FROM orders`),
        db.query(`
          SELECT b.id, b.title, b.author, b.cover_image, b.sold_count, b.stock, b.price
          FROM books b ORDER BY b.sold_count DESC LIMIT 5`),
        db.query(`
          SELECT to_char(d.day,'YYYY-MM-DD') AS date,
                 COALESCE(SUM(o.total),0)::numeric AS revenue,
                 COUNT(o.id)::int AS orders
          FROM generate_series(
            (CURRENT_DATE - INTERVAL '29 days')::date,
            CURRENT_DATE::date,
            '1 day'::interval
          ) AS d(day)
          LEFT JOIN orders o ON o.created_at::date=d.day::date AND o.payment_status='paid'
          GROUP BY d.day ORDER BY d.day`),
        db.query(`SELECT id,title,author,stock,cover_image FROM books WHERE stock<5 AND is_active=TRUE ORDER BY stock ASC`),
      ]);

    res.json({
      salesToday: parseFloat(salesToday.rows[0].total),
      salesMonth: parseFloat(salesMonth.rows[0].total),
      salesAllTime: parseFloat(salesAll.rows[0].total),
      totalOrders: parseInt(ordersAll.rows[0].total),
      popularBooks: popularBooks.rows,
      revenueGraph: revenueGraph.rows,
      lowStockAlerts: lowStock.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ── BOOK MANAGEMENT ──────────────────────────────────────────────────────────

router.get('/books', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = search ? [`%${search}%`] : [];
    const where = search ? `WHERE b.title ILIKE $1 OR b.author ILIKE $1` : '';
    const [count, rows] = await Promise.all([
      db.query(`SELECT COUNT(*) FROM books b ${where}`, params),
      db.query(
        `SELECT b.*, g.name AS genre FROM books b
         LEFT JOIN genres g ON g.id=b.genre_id
         ${where} ORDER BY b.created_at DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, parseInt(limit), offset]
      ),
    ]);
    res.json({ books: rows.rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/books', async (req, res) => {
  try {
    const {
      title, author, publisher, isbn, description, price, mrp,
      genre_id, language, pages, cover_image, stock, is_featured,
    } = req.body;
    const { rows } = await db.query(
      `INSERT INTO books (title,author,publisher,isbn,description,price,mrp,
        genre_id,language,pages,cover_image,stock,is_featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
      [title, author, publisher, isbn, description, price, mrp,
       genre_id || null, language, pages, cover_image, stock || 0, !!is_featured]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/books/:id', async (req, res) => {
  try {
    const {
      title, author, publisher, isbn, description, price, mrp,
      genre_id, language, pages, cover_image, stock, is_featured, is_active,
    } = req.body;
    const { rows } = await db.query(
      `UPDATE books SET title=$1,author=$2,publisher=$3,isbn=$4,description=$5,
       price=$6,mrp=$7,genre_id=$8,language=$9,pages=$10,cover_image=$11,
       stock=$12,is_featured=$13,is_active=$14,updated_at=NOW()
       WHERE id=$15 RETURNING *`,
      [title, author, publisher, isbn, description, price, mrp,
       genre_id || null, language, pages, cover_image,
       stock, !!is_featured, is_active !== false, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Book not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/books/:id', async (req, res) => {
  try {
    await db.query('UPDATE books SET is_active=FALSE WHERE id=$1', [req.params.id]);
    res.json({ message: 'Book deactivated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── ORDER MANAGEMENT ─────────────────────────────────────────────────────────

router.get('/orders', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    const conditions = [];
    if (status) { params.push(status); conditions.push(`o.status=$${params.length}`); }
    if (search) { params.push(`%${search}%`); conditions.push(`(o.order_number ILIKE $${params.length} OR o.shipping_name ILIKE $${params.length})`); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [count, rows] = await Promise.all([
      db.query(`SELECT COUNT(*) FROM orders o ${where}`, params),
      db.query(
        `SELECT o.*, u.name AS user_name, u.email AS user_email,
                COUNT(oi.id)::int AS item_count
         FROM orders o
         LEFT JOIN users u ON u.id=o.user_id
         LEFT JOIN order_items oi ON oi.order_id=o.id
         ${where} GROUP BY o.id,u.name,u.email
         ORDER BY o.created_at DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, parseInt(limit), offset]
      ),
    ]);
    res.json({ orders: rows.rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/orders/:id', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT o.*, u.name AS user_name, u.email AS user_email, u.phone AS user_phone,
         json_agg(DISTINCT jsonb_build_object(
           'id',oi.id,'title',oi.title,'author',oi.author,'cover_image',oi.cover_image,
           'price',oi.price,'quantity',oi.quantity,'subtotal',oi.subtotal,'book_id',oi.book_id
         )) AS items,
         json_agg(DISTINCT jsonb_build_object(
           'status',sh.status,'note',sh.note,'created_at',sh.created_at
         ) ORDER BY sh.created_at) AS history
       FROM orders o
       LEFT JOIN users u ON u.id=o.user_id
       JOIN order_items oi ON oi.order_id=o.id
       LEFT JOIN order_status_history sh ON sh.order_id=o.id
       WHERE o.id=$1 GROUP BY o.id,u.name,u.email,u.phone`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Order not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status, note, trackingNumber } = req.body;
    const validStatuses = ['pending','processing','shipped','delivered','cancelled','refunded'];
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: 'Invalid status' });

    const updates = ['status=$1', 'updated_at=NOW()'];
    const params = [status];
    if (trackingNumber) { params.push(trackingNumber); updates.push(`tracking_number=$${params.length}`); }
    if (status === 'delivered') updates.push('delivered_at=NOW()');
    params.push(req.params.id);

    const { rows } = await db.query(
      `UPDATE orders SET ${updates.join(',')} WHERE id=$${params.length} RETURNING *`,
      params
    );
    if (!rows.length) return res.status(404).json({ message: 'Order not found' });

    await db.query(
      'INSERT INTO order_status_history (order_id,status,note,created_by) VALUES ($1,$2,$3,$4)',
      [req.params.id, status, note || null, req.user.id]
    );

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── INVENTORY ────────────────────────────────────────────────────────────────

router.get('/inventory', async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT b.id, b.title, b.author, b.stock, b.sold_count, b.price, b.cover_image, g.name AS genre
      FROM books b LEFT JOIN genres g ON g.id=b.genre_id
      WHERE b.is_active=TRUE ORDER BY b.stock ASC`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/inventory/:bookId', async (req, res) => {
  try {
    const { stock, reason } = req.body;
    const { rows: prev } = await db.query('SELECT stock FROM books WHERE id=$1', [req.params.bookId]);
    if (!prev.length) return res.status(404).json({ message: 'Book not found' });

    await db.query('UPDATE books SET stock=$1, updated_at=NOW() WHERE id=$2', [stock, req.params.bookId]);
    await db.query(
      `INSERT INTO stock_history (book_id,change,reason,previous,new_stock,created_by)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [req.params.bookId, stock - prev[0].stock, reason || 'Manual update', prev[0].stock, stock, req.user.id]
    );
    res.json({ message: 'Stock updated', stock });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── CUSTOMERS ────────────────────────────────────────────────────────────────

router.get('/customers', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    const conditions = [`u.role='customer'`];
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(u.name ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
    }
    const where = `WHERE ${conditions.join(' AND ')}`;
    const { rows } = await db.query(
      `SELECT u.id, u.name, u.email, u.phone, u.created_at,
              COUNT(o.id)::int AS order_count,
              COALESCE(SUM(o.total),0)::numeric AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id=u.id AND o.payment_status='paid'
       ${where}
       GROUP BY u.id ORDER BY total_spent DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, parseInt(limit), offset]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/customers/:id', async (req, res) => {
  try {
    const [user, orders] = await Promise.all([
      db.query('SELECT id,name,email,phone,created_at FROM users WHERE id=$1', [req.params.id]),
      db.query(
        `SELECT o.id, o.order_number, o.status, o.total, o.created_at,
                COUNT(oi.id)::int AS item_count
         FROM orders o JOIN order_items oi ON oi.order_id=o.id
         WHERE o.user_id=$1 GROUP BY o.id ORDER BY o.created_at DESC`,
        [req.params.id]
      ),
    ]);
    if (!user.rows.length) return res.status(404).json({ message: 'Customer not found' });
    res.json({ ...user.rows[0], orders: orders.rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
