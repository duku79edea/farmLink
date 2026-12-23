const { Pool } = require('pg');
if (process.env.NODE_ENV !== 'test') {
    require('dotenv').config();
}

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: Number(process.env.DB_PORT) || 5432,
    connectionTimeoutMillis: 5000
});

async function connectDB(){
    try{
        await pool.query("SELECT NOW ()");
        console.log("Successfully connected to the database");
    }catch(error){
        console.error("Error details: ", error.message);
        throw error;
    }
}

pool.on('error',(err)=>{
    console.error("Error connecting to the database", err);
})

module.exports = {
    pool,
    connectDB
};