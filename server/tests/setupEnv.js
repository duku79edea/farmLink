const dotenv = require('dotenv');
dotenv.config({ path: '.env.test' });

if (process.env.NODE_ENV !== 'test') {
    throw new Error('Tests must run with NODE_ENV=test');
}

if (process.env.DB_DATABASE !== 'farmlink_test') {
    throw new Error('Tests must use the farmlink_test database');
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Test JWT_SECRET is missing or too short');
}