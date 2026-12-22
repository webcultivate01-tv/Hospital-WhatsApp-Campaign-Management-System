// MySQL connection pool (mysql2), config via env vars (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME)
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: 'Z',
});

// Verify the database is reachable (call once at startup).
async function testConnection() {
  try {
    await pool.query('SELECT 1'); // borrows a connection and returns it automatically
    console.log(`MySQL connected: ${process.env.DB_NAME}@${process.env.DB_HOST}:${process.env.DB_PORT || 3306}`);
  } catch (err) {
    console.error('MySQL connection failed:', err.code, '-', err.message);
    throw err;
  }
}

module.exports = pool;
module.exports.pool = pool;
module.exports.testConnection = testConnection;
