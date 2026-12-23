require('dotenv').config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET is missing or too short (use at least 32 characters)');
    process.exit(1);
}

const app = require('./app');
const { connectDB, pool } = require('./config/db_connect');

const PORT = process.env.PORT || 3000;

async function startServer() {
    await connectDB();

    const server = app.listen(PORT, () => {
        console.log(`Farm_link server started on port ${PORT}`);
    });

    let isShuttingDown = false;

    const shutdown = async (signal) => {
        if (isShuttingDown) return;
        isShuttingDown = true;
        console.log(`Shutting down the server: ${signal}`);
        server.close(async (error) => {
            try {
                if (error) {
                    console.error('Server shutdown error:', error);
                    process.exitCode = 1;
                }
                await pool.end();
                console.log('Database pool closed.');
            } catch (error) {
                console.error('Shutdown failed:', error);
                process.exitCode = 1;
            }
        });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
    console.error('Application startup failed:', error);
    process.exit(1);
});