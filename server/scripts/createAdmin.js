require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db_connect');

(async () => {
    const [name, phone, password] = process.argv.slice(2);
    if (!name || !phone || !password || password.length < 8) {
        console.error('Usage: node scripts/createAdmin.js "<name>" <phone> <password (8+ chars)>');
        process.exit(1);
    }
    try {
        const hash = await bcrypt.hash(password, 10);
        const createAdmin = `
            INSERT INTO users (name, phone, password_hash, role)
            VALUES ($1, $2, $3, 'admin')
        ;`
        await pool.query(
            createAdmin, [name, phone, hash]
        );
        console.log('Admin created');
    } catch (err) {
        console.error(err.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
})();