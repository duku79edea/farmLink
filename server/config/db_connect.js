const { Pool } = require('pg');

if (process.env.NODE_ENV !== 'test') {
    require('dotenv').config();
}

const poolConfig = {
    connectionTimeoutMillis: 5000,
};

if (process.env.DATABASE_URL && process.env.NODE_ENV !== 'test') {
    poolConfig.connectionString = process.env.DATABASE_URL;
    const isLocal = process.env.DATABASE_URL.includes('localhost') || process.env.DATABASE_URL.includes('127.0.0.1');
    if (process.env.NODE_ENV === 'production' || !isLocal) {
        poolConfig.ssl = {
            rejectUnauthorized: false
        };
    }
} else {
    poolConfig.user = process.env.DB_USER;
    poolConfig.host = process.env.DB_HOST;
    poolConfig.password = process.env.DB_PASSWORD;
    poolConfig.database = process.env.DB_DATABASE;
    poolConfig.port = Number(process.env.DB_PORT) || 5432;
}

const pool = new Pool(poolConfig);

async function connectDB() {
    try {
        await pool.query('SELECT NOW()');
        console.log('Successfully connected to the database');
    } catch (error) {
        console.error('Error details:', error.message);
        throw error;
    }
}

pool.on('error', (err) => {
    console.error('Error connecting to the database', err);
});

module.exports = {
    pool,
    connectDB
};