const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all users (Admin view)
router.get('/', (req, res) => {
    db.query('SELECT userid, name, email, role FROM users where role="user"', (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, users: results });
    });
});
// Get specific user details
router.get('/:id', (req, res) => {
    db.query('SELECT name, email, role, phone, address FROM users WHERE userid = ?', [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        if (results.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, user: results[0] });
    });
});

// Update user profile (name, email, phone, address)
router.put('/:id/profile', (req, res) => {
    const { name, email, phone, address } = req.body;
    db.query(
        'UPDATE users SET name = ?, email = ?, phone = ?, address = ? WHERE userid = ?',
        [name, email, phone, address, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ success: false, message: 'DB Error' });
            res.json({ success: true, message: 'Profile updated successfully' });
        }
    );
});

module.exports = router;
