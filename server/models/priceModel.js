const { pool } = require('../config/db_connect');

const SELECT_FIELDS = ` 
    p.id, p.price, p.recorded_at, p.user_id, p.market_id, p.crop_id, 
    c.name AS crop, c.unit, m.name AS market, t.name AS town`;

const JOINS = ` 
  FROM prices p 
  JOIN markets m ON m.id = p.market_id 
  JOIN towns t   ON t.id = m.town_id 
  JOIN crops c   ON c.id = p.crop_id`;

const findLatest = async ({ townId, cropId, limit, offset }) => {
    const latest = ` 
    SELECT DISTINCT ON (p.crop_id, p.market_id) ${SELECT_FIELDS}${JOINS} 
    WHERE ($1::int IS NULL OR t.id = $1) 
    AND ($2::int IS NULL OR c.id = $2) 
    ORDER BY p.crop_id, p.market_id, p.recorded_at DESC`;
    const latestQuery = `    
        SELECT * 
        FROM (${latest}) l 
        ORDER BY recorded_at DESC LIMIT $3 OFFSET $4;
    `;
    const { rows } = await pool.query(latestQuery, [townId, cropId, limit, offset]);
    const rowCount = `
        SELECT COUNT(*) 
        FROM (${latest}) l;
    `;
    const { rows: count } = await pool.query(rowCount, [townId, cropId]);
    return {
        rows,
        total: Number(count[0].count)
    };
};

const findHistory = async ({ cropId, marketId, limit, offset }) => {
    const where = `WHERE p.crop_id = $1 AND ($2::int IS NULL OR p.market_id = $2)`;
    const historyQuery = `
        SELECT ${SELECT_FIELDS} ${JOINS} ${where} 
        ORDER BY p.recorded_at DESC LIMIT $3 OFFSET $4;
    `;
    const { rows } = await pool.query(historyQuery, [cropId, marketId, limit, offset]);
    const rowCount = `SELECT COUNT(*) FROM prices p ${where}`;
    const { rows: count } = await pool.query(rowCount, [cropId, marketId]);
    return {
        rows,
        total: Number(count[0].count)
    };
};

const findMine = async ({ userId, limit, offset }) => {
    const mineQuery = `
        SELECT ${SELECT_FIELDS} ${JOINS} 
        WHERE ($1::int IS NULL OR p.user_id = $1) 
        ORDER BY p.recorded_at DESC LIMIT $2 OFFSET $3
    `;
    const { rows } = await pool.query(mineQuery, [userId, limit, offset]);
    const rowCount = `
        SELECT COUNT(*) 
        FROM prices 
        WHERE ($1::int IS NULL OR user_id = $1)
    `;
    const { rows: count } = await pool.query(rowCount, [userId]);
    return {
        rows,
        total: Number(count[0].count)
    };
};

const findById = async (id) => {
    const find = `SELECT ${SELECT_FIELDS} ${JOINS} WHERE p.id = $1`
    const { rows } = await pool.query(find, [id]);
    return rows[0] || null;
};

const createPrice = async ({ market_id, crop_id, user_id, price }) => {
    const create = `
        INSERT INTO prices (market_id, crop_id, user_id, price) 
        VALUES ($1, $2, $3, $4) RETURNING id
    `;
    const { rows } = await pool.query(create, [market_id, crop_id, user_id, price]);
    return rows[0];
};

const updatePrice = async (id, { market_id, crop_id, price }) => {
    const update = `
        UPDATE prices 
        SET 
            market_id = $1, 
            crop_id = $2, 
            price = $3 
        WHERE id = $4 RETURNING id
    `;
    const { rows } = await pool.query(update, [market_id, crop_id, price, id]);
    return rows[0] || null;
};

const deletePrice = async (id) => {
    const deleteQuery = `DELETE FROM prices WHERE id = $1`
    const { rowCount } = await pool.query(deleteQuery, [id]);
    return rowCount > 0;
};

module.exports = {
    findById,
    findHistory,
    findLatest,
    findMine,
    createPrice,
    updatePrice,
    deletePrice
};