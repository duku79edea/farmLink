const express = require('express');
const { pool } = require('./config/db_connect');

const app = express();
app.use(express.json());

app.get('/api/health', async (req, res) => {
    const healthStatus = {
        status: 'UP',
        database_connection: 'Unknown',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    };

    try {
        await pool.query('SELECT 1');
        healthStatus.database_connection = 'Connected';
        return res.status(200).json(healthStatus);
    } catch (error) {
        console.error('Database health check failed:', error.message);
        healthStatus.status = 'DOWN';
        healthStatus.database_connection = 'Disconnected';
        return res.status(503).json(healthStatus);
    }
});
module.exports = app;