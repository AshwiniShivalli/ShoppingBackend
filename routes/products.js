const express = require('express');
const router = express.Router();
const db = require('../config/db');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
});
const upload = multer({ storage: storage });

// Get all products
router.get('/', (req, res) => {
    db.query('SELECT * FROM products', (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, products: results });
    });
});

// Get predefined products
router.get('/predefined', (req, res) => {
    db.query('SELECT * FROM predefined_products', (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, predefined: results });
    });
});

// Add a product with image upload
router.post('/', upload.single('image'), (req, res) => {
    // Determine the image_url: either uploaded file, or a URL string provided in req.body
    let image_url = req.body.image_url || '';
    if (req.file) {
        image_url = 'http://localhost:5000/uploads/' + req.file.filename;
    }

    const { name, description, price, stock, category } = req.body;
    
    db.query(
        'INSERT INTO products (name, description, price, image_url, stock, category) VALUES (?, ?, ?, ?, ?, ?)',
        [name, description, price, image_url, stock, category || 'Fashion'],
        (err, results) => {
            if (err) {
                console.error("DB Error:", err);
                return res.status(500).json({ success: false, message: 'DB Error' });
            }
            res.json({ success: true, message: 'Product added successfully' });
        }
    );
});

// Delete a product
router.delete('/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM products WHERE id = ?', [id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, message: 'Product deleted successfully' });
    });
});

module.exports = router;
