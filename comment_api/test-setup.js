const { pool } = require("./config/database");
require("dotenv").config();

const setupTestDatabase = async () => {
  // Create test database if it doesn't exist
  const testDbName = process.env.DB_NAME || "comment_system_test";

  try {
    // Create test database
    await pool.execute(`CREATE DATABASE IF NOT EXISTS ${testDbName}`);
    await pool.execute(`USE ${testDbName}`);

    // Create tables
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        task_id INT NOT NULL,
        content TEXT NOT NULL,
        author VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
      )
    `);

    console.log("Test database setup completed");
  } catch (error) {
    console.error("Test database setup failed:", error);
    throw error;
  }
};

const cleanupTestDatabase = async () => {
  try {
    // Clear all data from tables
    await pool.execute("DELETE FROM comments");
    await pool.execute("DELETE FROM tasks");
    await pool.execute("ALTER TABLE comments AUTO_INCREMENT = 1");
    await pool.execute("ALTER TABLE tasks AUTO_INCREMENT = 1");

    console.log("Test database cleaned up");
  } catch (error) {
    console.error("Test database cleanup failed:", error);
    throw error;
  }
};

module.exports = { setupTestDatabase, cleanupTestDatabase };
