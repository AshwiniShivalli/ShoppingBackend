const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get user cart
router.get('/:userId', (req, res) => {
    const { userId } = req.params;
    const query = `
        SELECT c.id as cart_id, c.quantity, p.* 
        FROM cart c 
        JOIN products p ON c.product_id = p.id 
        WHERE c.user_id = ?
    `;
    db.query(query, [userId], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, cart: results });
    });
});

// Add to cart
router.post('/add', (req, res) => {
    const { user_id, product_id, quantity = 1 } = req.body;
    // Check if product already in cart
    db.query('SELECT * FROM cart WHERE user_id = ? AND product_id = ?', [user_id, product_id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        
        if (results.length > 0) {
            // Update quantity
            db.query('UPDATE cart SET quantity = quantity + ? WHERE id = ?', [quantity, results[0].id], (err) => {
                if (err) return res.status(500).json({ success: false, message: 'DB Error' });
                res.json({ success: true, message: 'Cart updated' });
            });
        } else {
            // Insert new
            db.query('INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)', [user_id, product_id, quantity], (err) => {
                if (err) return res.status(500).json({ success: false, message: 'DB Error' });
                res.json({ success: true, message: 'Added to cart' });
            });
        }
    });
});

// Remove from cart
router.delete('/remove/:cartId', (req, res) => {
    const { cartId } = req.params;
    db.query('DELETE FROM cart WHERE id = ?', [cartId], (err) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, message: 'Removed from cart' });
    });
});

module.exports = router;
