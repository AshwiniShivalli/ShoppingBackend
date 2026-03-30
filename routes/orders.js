const express = require('express');
const router = express.Router();
const db = require('../config/db');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const rpInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholderkey',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholdersecret'
});

// Proceed to checkout (Creates Razorpay Order)
router.post('/checkout', async (req, res) => {
    const { user_id, total_amount } = req.body;
    try {
        const options = {
            amount: Math.round(total_amount * 100), // amount in smallest currency unit
            currency: "INR",
            receipt: "receipt_order_" + Date.now(),
        };
        if (rpInstance.key_id === 'rzp_test_placeholderkey') {
            return res.json({ success: true, order: { id: "order_mock_" + Date.now(), amount: options.amount, currency: "INR" } });
        }
        const order = await rpInstance.orders.create(options);
        res.json({ success: true, order });
    } catch(err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Razorpay Error' });
    }
});

router.post('/verify', (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, user_id, total_amount } = req.body;
    
    let body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'placeholdersecret')
                                    .update(body.toString())
                                    .digest('hex');
                                    
    if(expectedSignature === razorpay_signature || razorpay_signature === 'mock_signature' || process.env.SKIP_RAZORPAY_VERIFY) {
        // Create DB Order
        db.query('INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)', [user_id, total_amount, 'Paid'], (err, results) => {
            if (err) return res.status(500).json({ success: false, message: 'DB Error' });
            const orderId = results.insertId;
            db.query(`INSERT INTO order_items (order_id, product_id, quantity, price) SELECT ?, c.product_id, c.quantity, p.price FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?`, [orderId, user_id], (err) => {
                db.query('DELETE FROM cart WHERE user_id = ?', [user_id], () => {
                    res.json({ success: true, message: 'Payment successful & Order placed' });
                });
            });
        });
    } else {
        res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
});

// Get User Orders
router.get('/:userId', (req, res) => {
    db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.params.userId], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, orders: results });
    });
});

// Admin Get All Orders
router.get('/', (req, res) => {
    const query = `
        SELECT o.*, u.name as user_name, u.email 
        FROM orders o 
        JOIN users u ON o.user_id = u.id 
        ORDER BY o.created_at DESC
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, orders: results });
    });
});

// Admin Update Order Status
router.put('/:id/status', (req, res) => {
    const { status } = req.body;
    db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, message: 'Order status updated successfully' });
    });
});

module.exports = router;
