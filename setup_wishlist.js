const db = require('./config/db');

const query = `
CREATE TABLE IF NOT EXISTS wishlist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
)
`;

db.query(query, (err) => {
    if (err) console.error(err);
    else console.log("Wishlist table created successfully.");
    process.exit();
});
