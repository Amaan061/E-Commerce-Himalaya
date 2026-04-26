const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Dummy Razorpay integration
// In production: replace with actual Razorpay SDK calls

// POST /api/payment/create-order
router.post('/create-order', auth, async (req, res) => {
  try {
    const { amount, currency = 'INR', orderId } = req.body;

    // Dummy Razorpay order response
    const razorpayOrder = {
      id: `order_DUMMY_${Date.now()}`,
      entity: 'order',
      amount: Math.round(amount * 100), // paise
      currency,
      receipt: orderId,
      status: 'created',
      attempts: 0,
    };

    res.json({
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_dummy',
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create payment order' });
  }
});

// POST /api/payment/verify
router.post('/verify', auth, async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    // Dummy verification — always passes in test mode
    // In production: verify HMAC signature with razorpay key secret
    const isValid = true;

    if (!isValid) return res.status(400).json({ message: 'Payment verification failed' });

    // Update order payment status
    await db.query(
      `UPDATE orders SET
         payment_status='paid',
         razorpay_order_id=$1,
         razorpay_payment_id=$2,
         status='processing',
         updated_at=NOW()
       WHERE id=$3`,
      [razorpayOrderId, razorpayPaymentId || `pay_DUMMY_${Date.now()}`, orderId]
    );

    await db.query(
      'INSERT INTO order_status_history (order_id,status,note) VALUES ($1,$2,$3)',
      [orderId, 'processing', 'Payment received — order is being processed']
    );

    res.json({ success: true, message: 'Payment verified successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during payment verification' });
  }
});

// POST /api/payment/validate-coupon
router.post('/validate-coupon', async (req, res) => {
  try {
    const { code, cartTotal } = req.body;
    const { rows } = await db.query(
      `SELECT * FROM coupons WHERE code=$1 AND is_active=TRUE
       AND (valid_from IS NULL OR valid_from<=NOW())
       AND (valid_until IS NULL OR valid_until>=NOW())
       AND (max_uses IS NULL OR used_count<max_uses)`,
      [code]
    );
    if (!rows.length) return res.status(404).json({ message: 'Invalid or expired coupon' });

    const coupon = rows[0];
    if (cartTotal < parseFloat(coupon.min_order_value)) {
      return res.status(400).json({
        message: `Minimum order value ₹${coupon.min_order_value} required for this coupon`,
      });
    }

    const discount = coupon.discount_type === 'percent'
      ? cartTotal * (parseFloat(coupon.discount_value) / 100)
      : parseFloat(coupon.discount_value);

    res.json({
      valid: true,
      discount: Math.min(discount, cartTotal),
      coupon: {
        code: coupon.code,
        type: coupon.discount_type,
        value: coupon.discount_value,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
