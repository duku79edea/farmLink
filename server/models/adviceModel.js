const { pool } = require('../config/db_connect');

const findByCrop = async(cropId) => {
    const findAdviceQuery = `
        SELECT id, crop_id, title, season, body, updated_at 
        FROM advice 
        WHERE crop_id = $1 
        ORDER BY updated_at DESC;
    `;
    const { rows } = await pool.query(findAdviceQuery, [cropId]);
    return rows;
}

const createAdvice = async({ crop_id, user_id, title, season, body }) => {
    const createAdviceQuery = `
        INSERT INTO advice (crop_id, user_id, title, season, body) 
        VALUES ($1, $2, $3, $4, $5) RETURNING *;
    `;
    const { rows } = await pool.query(createAdviceQuery, [crop_id, user_id, title, season, body]);
    return rows[0];
}

const updateAdvice = async (id, { crop_id, title, season, body }) => {
    const updateAdviceQuery = `
        UPDATE advice
        SET
            crop_id = COALESCE($1, crop_id),
            title = COALESCE($2, title),
            season = COALESCE($3, season),
            body = COALESCE($4, body),
            updated_at = NOW()
        WHERE id = $5 RETURNING *;
    `;

    const { rows } = await pool.query(updateAdviceQuery, [
        crop_id ?? null,
        title ?? null,
        season ?? null,
        body ?? null,
        id
    ]);

    return rows[0] || null;
};

const deleteAdvice = async(id) => {
    const deleteAdviceQuery = `
        DELETE FROM advice 
        WHERE id = $1;
    `;
    const { rowCount } = await pool.query(deleteAdviceQuery, [id]);
    return rowCount > 0;
}
module.exports = {
    findByCrop,
    createAdvice,
    updateAdvice,
    deleteAdvice
};