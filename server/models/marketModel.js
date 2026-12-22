const { pool } = require('../config/db_connect');

const findAll = async () => {
    const findQuery =
        `SELECT m.id, m.town_id, m.name, t.name AS town
         FROM markets m
         JOIN towns t ON t.id = m.town_id              
         ORDER BY t.name, m.name;
    `;
    const { rows } = await pool.query(findQuery);
    return rows;
}

const createMarket = async ({ town_id, name }) => {
    const createQuery = `
        INSERT INTO markets (town_id, name) 
        VALUES ($1, $2) RETURNING id, town_id, name;
    `;
    const { rows } = await pool.query(createQuery, [ town_id, name ]);
    return rows[0];
}

const updateMarket = async (id , { town_id, name }) => {
    const updateQuery = `
        UPDATE markets 
        SET town_id = $1, name = $2 
        WHERE id = $3 RETURNING id, town_id, name AS town;
    `;
    const { rows } = await pool.query(updateQuery, [ town_id, name, id]);
    return rows[0] || null;
}

module.exports = {
    findAll,
    createMarket,
    updateMarket
};