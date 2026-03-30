const db = require("./config/db");

const queries = [
  `CREATE TABLE IF NOT EXISTS predefined_products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT
  )`,
  `INSERT INTO predefined_products (name, description) VALUES 
    ('Wireless Noise-Cancelling Headphones', 'Premium over-ear headphones with active noise cancellation and 30-hour battery life.'),
    ('Smart Fitness Watch', 'Track your daily activity, heart rate, and sleep patterns with this sleek smartwatch.'),
    ('Eco-Friendly Water Bottle', 'Insulated stainless steel bottle that keeps drinks cold for 24 hours.'),
    ('Ergonomic Office Chair', 'Breathable mesh chair with lumbar support for all-day comfort.'),
    ('Ultra-Portable Power Bank', '10000mAh fast-charging power bank for your mobile devices.')
  `
];

async function setup() {
  for (let q of queries) {
    await new Promise((resolve) => {
      db.query(q, (err) => {
        if(err) console.log("Error:", err);
        else console.log("Success");
        resolve();
      });
    });
  }
  process.exit();
}
setup();
