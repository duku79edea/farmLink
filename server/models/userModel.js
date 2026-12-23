const { pool } = require('../config/db_connect');

const findByPhone = async (phone) => {
    const findByPhone = `
        SELECT id, name, phone, password_hash, role, is_active 
        FROM users
        WHERE phone = $1;
    `;
    const { rows } = await pool.query(findByPhone, [phone]);
    return rows[0] || null;
}

const findById = async (id) => {
    const findById = `
        SELECT id, name, phone, role, is_active 
        FROM users 
        WHERE id = $1;
    `;
    const { rows } = await pool.query(findById, [id]);
    return rows[0] || null;
}

const findAll = async () => {
    const findAll = `
        SELECT id, name, phone, role, is_active, created_at 
        FROM users 
        ORDER BY name;
    `;
    const { rows } = await pool.query(findAll);
    return rows;
}

const createUser = async ({ name, phone, password_hash, role }) => {
    const createUser = `
        INSERT INTO users (name, phone, password_hash, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, phone, role, is_active;
    `;
    const { rows } = await pool.query(createUser, [name, phone, password_hash, role]);
    return rows[0];
}

const setActive = async (id, is_active) => {
    const setActive = `
        UPDATE users 
        SET 
            is_active = $1 
        WHERE id = $2
        RETURNING id, name, phone, role, is_active;
    `;
    const { rows } = await pool.query(setActive, [is_active, id]);
    return rows[0] || null;
}

module.exports = {
    findByPhone,
    findById,
    findAll,
    createUser,
    setActive
}