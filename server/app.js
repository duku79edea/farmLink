const express = require('express');
const { pool } = require('./config/db_connect');
const cors = require('cors');
const app = express();

// Import of middlewares and routes
const notfound  = require('./middlewares/not_found');
const errorHandler = require('./middlewares/error_handlers');
const townRoute = require('./routes/townRoute');
const marketsRoute = require('./routes/marketRoute');
const cropRoute = require('./routes/cropRoute');
const adviceRoute = require('./routes/adviceRoute');
const authRoute = require('./routes/authRoute');
const userRoute = require('./routes/userRoute');
const priceRoute = require('./routes/priceRoute');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');


// In-built middlewares handlers
const allowedOrigins = [
    'http://localhost:5173',
    ...(process.env.CLIENT_URL || '')
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean)
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
    }
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Check API and database health
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API and database are running
 *       503:
 *         description: Database connection failed
 */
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
app.use('/api/towns', townRoute);
app.use('/api/markets', marketsRoute);
app.use('/api/crops', cropRoute);
app.use('/api/advice', adviceRoute);
app.use('/api/auth', authRoute)
app.use('/api/users', userRoute)
app.use('/api/prices', priceRoute);

//api documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// Middlewares handlers basically the not found route middleware handler and the central error handler
app.use(notfound);
app.use(errorHandler);

module.exports = app;