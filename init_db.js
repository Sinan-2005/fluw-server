const { query } = require('./db');

const initDb = async () => {
  try {
    console.log("Initializing database tables...");

    await query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        admin_email VARCHAR(255) UNIQUE NOT NULL,
        admin_password VARCHAR(255) NOT NULL
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS packages (
        id VARCHAR(255) PRIMARY KEY,
        title VARCHAR(255),
        "subDesc" TEXT,
        "discountPrice" VARCHAR(50),
        "realPrice" VARCHAR(50),
        p1 TEXT, p2 TEXT, p3 TEXT, p4 TEXT, p5 TEXT, p6 TEXT, p7 TEXT, p8 TEXT
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS digital_assistant (
        id VARCHAR(255) PRIMARY KEY,
        title VARCHAR(255),
        "subDesc" TEXT,
        "discountPrice" VARCHAR(50),
        "realPrice" VARCHAR(50),
        p1 TEXT, p2 TEXT, p3 TEXT, p4 TEXT, p5 TEXT, p6 TEXT, p7 TEXT, p8 TEXT,
        p9 TEXT, p10 TEXT, p11 TEXT, p12 TEXT, p13 TEXT, p14 TEXT, p15 TEXT, p16 TEXT, p17 TEXT, p18 TEXT
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS custom_packages (
        id VARCHAR(255) PRIMARY KEY,
        category VARCHAR(255),
        services JSONB
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        service VARCHAR(255) NOT NULL,
        message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Insert a default admin for testing (password is plaintext as requested for simplicity)
    await query(`
      INSERT INTO admins (admin_email, admin_password) 
      VALUES ('admin@fluw.com', 'admin123') 
      ON CONFLICT (admin_email) DO NOTHING;
    `);

    console.log("Database tables initialized successfully.");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
};

if (require.main === module) {
  initDb().then(() => process.exit(0));
} else {
  module.exports = initDb;
}
