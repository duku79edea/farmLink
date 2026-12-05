const express = require('express');
const { pool } = require('./config/db_connect');
const app = express();

// Import of middlewares and routes
const notfound  = require('./middlewares/not_found');
const errorHandler = require('./middlewares/error_handlers');

// In-built middlewares handlers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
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

// Applications routes

// Middlewares handlers basically the not found route middleware handler and the central error handler
app.use(notfound);
app.use(errorHandler);

module.exports = app;