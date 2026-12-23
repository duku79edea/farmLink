const { pool } = require('../config/db_connect');

const findAll = async() => {
    const findQuery = `
        SELECT id, name, state 
        FROM towns 
        ORDER BY name;
    `;
    const { rows } = await pool.query(findQuery);
    return rows;
}

const createTown = async ({ name, state }) => {
    const createQuery = `
        INSERT INTO towns (name, state) 
        VALUES ($1, $2) RETURNING id, name, state;
    `;
    const { rows } = await pool.query(createQuery, [ name, state ]);
    return rows[0];
}

const updateTown = async (id, { name, state }) => {
    const updateQuery = `
        UPDATE towns
        SET
            name = COALESCE($1, name),
            state = COALESCE($2, state)
        WHERE id = $3 RETURNING id, name, state;
    `;

    const { rows } = await pool.query(updateQuery, [
        name ?? null,
        state ?? null,
        id
    ]);

    return rows[0] || null;
};
module.exports = {
    findAll,
    createTown,
    updateTown
};