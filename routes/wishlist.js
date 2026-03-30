const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get User Wishlist
router.get('/:userId', (req, res) => {
    const userId = req.params.userId;
    const query = `
        SELECT w.id as wishlist_id, p.* 
        FROM wishlist w 
        JOIN products p ON w.product_id = p.id 
        WHERE w.user_id = ?
    `;
    db.query(query, [userId], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, wishlist: results });
    });
});

// Add to Wishlist
router.post('/add', (req, res) => {
    const { user_id, product_id } = req.body;
    db.query('SELECT * FROM wishlist WHERE user_id = ? AND product_id = ?', [user_id, product_id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        if (results.length > 0) return res.json({ success: true, message: 'Already in wishlist' });
        
        db.query('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)', [user_id, product_id], (err, insertRes) => {
            if (err) return res.status(500).json({ success: false, message: 'DB Error' });
            res.json({ success: true, message: 'Added to wishlist!' });
        });
    });
});

// Remove from Wishlist
router.delete('/remove/:wishlistId', (req, res) => {
    const wishlistId = req.params.wishlistId;
    db.query('DELETE FROM wishlist WHERE id = ?', [wishlistId], (err) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, message: 'Removed from wishlist' });
    });
});

module.exports = router;
