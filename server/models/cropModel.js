const { pool } = require("../config/db_connect");

const findAll = async() => {
    const findQuery = `
        SELECT id, name, unit 
        FROM crops;
    `;
    const { rows } = await pool.query(findQuery);
    return rows;
}

const findById = async(id) => {
    const findByIdQuery = `
        SELECT id, name, unit 
        FROM crops 
        WHERE id = $1;
    `;
    const { rows } = await pool.query(findByIdQuery, [id]);
    return rows[0] || null;
}

const createCrop = async ({ name, unit }) => {
    const createCropQuery = `
        INSERT INTO crops (name, unit) 
        VALUES ($1, $2) RETURNING Id, name, unit;
    `;
    const { rows } = await pool.query(createCropQuery, [ name, unit ]);
    return rows[0];
}

const updateCrop = async (id, { name, unit }) => {
    const updateCropQuery = `
        UPDATE crops
        SET 
            name = COALESCE($1, name),
            unit = COALESCE($2, unit)
        WHERE id = $3 RETURNING id, name, unit;
    `;

    const { rows } = await pool.query(updateCropQuery, [
        name ?? null,
        unit ?? null,
        id
    ]);

    return rows[0] || null;
};

module.exports = {
    findAll,
    findById,
    createCrop,
    updateCrop
};