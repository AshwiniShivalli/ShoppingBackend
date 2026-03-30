const db = require('./config/db');
db.query("ALTER TABLE products ADD COLUMN category VARCHAR(255) DEFAULT 'Fashion'", (err) => {
    console.log("Products altered", err ? err.message : "");
    db.query("ALTER TABLE predefined_products ADD COLUMN category VARCHAR(255) DEFAULT 'Electronics'", (err2) => {
        console.log("Predefined altered", err2 ? err2.message : "");
        process.exit();
    });
});
