const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'platera',
    multipleStatements: true,
  });

  try {
    const sql = fs.readFileSync(path.join(__dirname, 'sample_data.sql'), 'utf8');
    await connection.query(sql);
    console.log('Mintaadatok betöltve.');
  } catch (error) {
    console.error('Hiba:', error.message);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

run();
