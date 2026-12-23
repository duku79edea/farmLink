const request = require('supertest');
const app = require('../app');
const { pool } = require('../config/db_connect');

describe('FarmLink API Health Check', () => {

    afterAll(async () => {
        await pool.end();
    });

    test('should return 200 when API and database are running', async () => {
        const response = await request(app)
            .get('/api/health');

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe('UP');
        expect(response.body.database_connection).toBe('Connected');

        expect(response.body).toHaveProperty('timestamp');
        expect(response.body).toHaveProperty('uptime');
    });

});
