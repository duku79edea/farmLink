require('dotenv').config({ path: '.env.test' });

const { runner } = require('node-pg-migrate');

async function migrateTest() {
    if (process.env.NODE_ENV !== 'test') {
        throw new Error('Migration aborted: NODE_ENV must be test');
    }

    if (process.env.DB_DATABASE !== 'farmlink_test') {
        throw new Error('Migration aborted: refusing to migrate a non-test database');
    }

    const dbConfig = {
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
        port: Number(process.env.DB_PORT) || 5432
    };

    try {
        await runner({
            databaseUrl: dbConfig,
            dir: 'migrations',
            direction: 'up',
            migrationsTable: 'pgmigrations',
            verbose: true
        });

        console.log('Test database migrations completed successfully.');
    } catch (error) {
        console.error('Test database migration failed:', error);
        process.exitCode = 1;
    }
}

migrateTest();