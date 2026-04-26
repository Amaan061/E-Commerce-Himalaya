const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');

const generateOrderNumber = () => {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `HBS-${ts}-${rand}`;
};

// POST /api/orders — create order
router.post('/', auth, async (req, res) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const {
      items, // [{ bookId, quantity }]
      shippingAddress,
      couponCode,
      paymentMethod = 'razorpay',
    } = req.body;

    if (!items?.length) return res.status(400).json({ message: 'No items in order' });

    // Fetch books & validate stock
    let subtotal = 0;
    const orderItems = [];
    for (const item of items) {
      const { rows } = await client.query(
        'SELECT id,title,author,cover_image,price,stock FROM books WHERE id=$1 AND is_active=TRUE',
        [item.bookId]
      );
      if (!rows.length) throw new Error(`Book ${item.bookId} not found`);
      const book = rows[0];
      if (book.stock < item.quantity) throw new Error(`Insufficient stock for "${book.title}"`);
      const lineTotal = parseFloat(book.price) * item.quantity;
      subtotal += lineTotal;
      orderItems.push({ ...book, quantity: item.quantity, lineTotal });
    }

    // Coupon
    let discount = 0;
    let couponId = null;
    if (couponCode) {
      const { rows: cp } = await client.query(
        `SELECT * FROM coupons WHERE code=$1 AND is_active=TRUE
         AND (valid_from IS NULL OR valid_from<=NOW())
         AND (valid_until IS NULL OR valid_until>=NOW())
         AND (max_uses IS NULL OR used_count<max_uses)`,
        [couponCode]
      );
      if (cp.length) {
        const coupon = cp[0];
        if (subtotal >= parseFloat(coupon.min_order_value)) {
          couponId = coupon.id;
          discount = coupon.discount_type === 'percent'
            ? subtotal * (parseFloat(coupon.discount_value) / 100)
            : parseFloat(coupon.discount_value);
          await client.query('UPDATE coupons SET used_count=used_count+1 WHERE id=$1', [coupon.id]);
        }
      }
    }

    const shipping = subtotal - discount >= 500 ? 0 : 50;
    const total = subtotal - discount + shipping;
    const orderNumber = generateOrderNumber();
    const estimatedDelivery = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const addr = shippingAddress || {};
    const { rows: orderRows } = await client.query(
      `INSERT INTO orders
         (user_id,order_number,subtotal,discount,shipping_charge,total,
          coupon_id,coupon_code,payment_method,
          shipping_name,shipping_phone,shipping_line1,shipping_line2,
          shipping_city,shipping_state,shipping_pincode,shipping_country,
          estimated_delivery)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
       RETURNING *`,
      [
        req.user.id, orderNumber, subtotal, discount, shipping, total,
        couponId, couponCode || null, paymentMethod,
        addr.name, addr.phone, addr.line1, addr.line2,
        addr.city, addr.state, addr.pincode, addr.country || 'India',
        estimatedDelivery,
      ]
    );
    const order = orderRows[0];

    // Insert items & deduct stock
    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items (order_id,book_id,title,author,cover_image,price,quantity,subtotal)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [order.id, item.id, item.title, item.author, item.cover_image, item.price, item.quantity, item.lineTotal]
      );
      await client.query(
        'UPDATE books SET stock=stock-$1, sold_count=sold_count+$1 WHERE id=$2',
        [item.quantity, item.id]
      );
    }

    // Status history
    await client.query(
      'INSERT INTO order_status_history (order_id,status,note) VALUES ($1,$2,$3)',
      [order.id, 'pending', 'Order placed']
    );

    await client.query('COMMIT');
    res.status(201).json({ order, orderNumber: order.order_number });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(400).json({ message: err.message || 'Failed to create order' });
  } finally {
    client.release();
  }
});

// GET /api/orders — user's orders
router.get('/', auth, async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT o.*,
         json_agg(json_build_object(
           'id',oi.id,'title',oi.title,'author',oi.author,
           'cover_image',oi.cover_image,'price',oi.price,
           'quantity',oi.quantity,'subtotal',oi.subtotal,'book_id',oi.book_id
         )) AS items
       FROM orders o
       JOIN order_items oi ON oi.order_id=o.id
       WHERE o.user_id=$1
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/orders/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT o.*,
         json_agg(DISTINCT jsonb_build_object(
           'id',oi.id,'title',oi.title,'author',oi.author,
           'cover_image',oi.cover_image,'price',oi.price,
           'quantity',oi.quantity,'subtotal',oi.subtotal,'book_id',oi.book_id
         )) AS items,
         json_agg(DISTINCT jsonb_build_object(
           'status',sh.status,'note',sh.note,'created_at',sh.created_at
         ) ORDER BY sh.created_at) AS history
       FROM orders o
       JOIN order_items oi ON oi.order_id=o.id
       LEFT JOIN order_status_history sh ON sh.order_id=o.id
       WHERE o.id=$1 AND (o.user_id=$2 OR $3='admin')
       GROUP BY o.id`,
      [req.params.id, req.user.id, req.user.role]
    );
    if (!rows.length) return res.status(404).json({ message: 'Order not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/orders/track/:orderNumber
router.get('/track/:orderNumber', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT o.id, o.order_number, o.status, o.payment_status,
              o.estimated_delivery, o.tracking_number, o.created_at,
              o.shipping_name, o.shipping_city, o.shipping_state,
              json_agg(oi ORDER BY oi.id) AS items,
              json_agg(DISTINCT jsonb_build_object(
                'status',sh.status,'note',sh.note,'created_at',sh.created_at
              ) ORDER BY sh.created_at) AS history
       FROM orders o
       JOIN order_items oi ON oi.order_id=o.id
       LEFT JOIN order_status_history sh ON sh.order_id=o.id
       WHERE o.order_number=$1
       GROUP BY o.id`,
      [req.params.orderNumber]
    );
    if (!rows.length) return res.status(404).json({ message: 'Order not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
