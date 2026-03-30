const db = require("./config/db");

async function migrate() {
    console.log("Adding phone and address columns to users table...");
    try {
        await new Promise((resolve, reject) => {
            db.query("ALTER TABLE users ADD COLUMN phone VARCHAR(20), ADD COLUMN address TEXT", (err) => {
                if (err && err.code !== 'ER_DUP_FIELDNAME') {
                    console.error("Migration failed:", err);
                    reject(err);
                } else if (err && err.code === 'ER_DUP_FIELDNAME') {
                    console.log("Columns already exist, skipping.");
                    resolve();
                } else {
                    console.log("Columns added successfully.");
                    resolve();
                }
            });
        });
    } catch (e) {
        console.log(e)
    } finally {
        process.exit();
    }
}

migrate();
