require('dotenv').config();
const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  // Cloud MySQL (TiDB) needs an encrypted connection. DB_SSL is only set on Render,
  // so locally nothing changes. rejectUnauthorized: true also verifies the server's certificate.
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
});

module.exports = pool.promise();