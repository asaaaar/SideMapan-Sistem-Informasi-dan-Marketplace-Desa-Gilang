const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    ssl: { rejectUnauthorized: false },
});

pool.on('connect', () => {
    console.log('Berhasil terhubung ke PostgreSQL!');
});

pool.on('error', (err) => {
    console.error('Database error:', err.message);
});

module.exports = pool;
