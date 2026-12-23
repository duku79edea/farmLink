
const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../app');
const marketModel = require('../models/marketModel');
const userModel = require('../models/userModel');

jest.mock('../models/marketModel');
jest.mock('../models/userModel');

describe('FarmLink Markets', () => {
    const admin = {
        id: 1,
        role: 'admin',
        is_active: true
    };

    let token;

    beforeEach(() => {
        jest.clearAllMocks();

        token = jwt.sign(
            { id: admin.id, role: admin.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        userModel.findById.mockResolvedValue(admin);
    });

    describe('GET /api/markets', () => {
        test('should return all markets', async () => {
            marketModel.findAll.mockResolvedValue([
                { id: 1, town_id: 1, name: 'Juba Market' },
                { id: 2, town_id: 1, name: 'Konyo Konyo Market' }
            ]);

            const response = await request(app)
                .get('/api/markets');

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(2);
            expect(marketModel.findAll).toHaveBeenCalled();
        });

        test('should return an empty array when no markets exist', async () => {
            marketModel.findAll.mockResolvedValue([]);

            const response = await request(app)
                .get('/api/markets');

            expect(response.status).toBe(200);
            expect(response.body.data).toEqual([]);
        });
    });

    describe('POST /api/markets', () => {
        test('should create a market as admin', async () => {
            marketModel.createMarket.mockResolvedValue({
                id: 3,
                town_id: 1,
                name: 'Custom Market'
            });

            const response = await request(app)
                .post('/api/markets')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    town_id: 1,
                    name: 'Custom Market'
                });

            expect(response.status).toBe(201);
            expect(marketModel.createMarket).toHaveBeenCalledWith({
                town_id: 1,
                name: 'Custom Market'
            });
        });

        test('should reject invalid market data', async () => {
            const response = await request(app)
                .post('/api/markets')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    town_id: 0,
                    name: 'A'
                });

            expect(response.status).toBe(400);
            expect(marketModel.createMarket).not.toHaveBeenCalled();
        });

        test('should reject creation without authentication', async () => {
            const response = await request(app)
                .post('/api/markets')
                .send({
                    town_id: 1,
                    name: 'Custom Market'
                });

            expect(response.status).toBe(401);
            expect(marketModel.createMarket).not.toHaveBeenCalled();
        });
    });

    describe('PUT /api/markets/:id', () => {
        test('should update a market as admin', async () => {
            marketModel.updateMarket.mockResolvedValue({
                id: 1,
                town_id: 1,
                name: 'Updated Market'
            });

            const response = await request(app)
                .put('/api/markets/1')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Market'
                });

            expect(response.status).toBe(200);
            expect(marketModel.updateMarket).toHaveBeenCalledWith(
                1,
                { name: 'Updated Market' }
            );
        });

        test('should reject an invalid market ID', async () => {
            const response = await request(app)
                .put('/api/markets/abc')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Market'
                });

            expect(response.status).toBe(400);
            expect(marketModel.updateMarket).not.toHaveBeenCalled();
        });

        test('should reject an empty update body', async () => {
            const response = await request(app)
                .put('/api/markets/1')
                .set('Authorization', `Bearer ${token}`)
                .send({});

            expect(response.status).toBe(400);
            expect(marketModel.updateMarket).not.toHaveBeenCalled();
        });

        test('should return 404 when market does not exist', async () => {
            marketModel.updateMarket.mockResolvedValue(null);

            const response = await request(app)
                .put('/api/markets/999')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Market'
                });

            expect(response.status).toBe(404);
        });
    });
});
