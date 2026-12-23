
const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../app');
const priceModel = require('../models/priceModel');
const userModel = require('../models/userModel');

jest.mock('../models/priceModel');
jest.mock('../models/userModel');

describe('FarmLink Prices', () => {
    const admin = {
        id: 1,
        role: 'admin',
        is_active: true
    };

    const agent = {
        id: 2,
        role: 'agent',
        is_active: true
    };

    const anotherAgentPrice = {
        id: 10,
        market_id: 1,
        crop_id: 1,
        user_id: 3,
        price: 25.50
    };

    const ownPrice = {
        id: 11,
        market_id: 1,
        crop_id: 1,
        user_id: 2,
        price: 30.00
    };

    const tokenFor = (user) => jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );

    let adminToken;
    let agentToken;

    beforeEach(() => {
        jest.clearAllMocks();

        adminToken = tokenFor(admin);
        agentToken = tokenFor(agent);

        userModel.findById.mockImplementation(async (id) => {
            if (Number(id) === admin.id) return admin;
            if (Number(id) === agent.id) return agent;
            return null;
        });
    });

    describe('GET /api/prices', () => {
        test('should return the latest prices publicly', async () => {
            priceModel.findLatest.mockResolvedValue({
                rows: [ownPrice],
                total: 1
            });

            const response = await request(app)
                .get('/api/prices');

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(1);
            expect(response.body.page).toBe(1);
            expect(response.body.total).toBe(1);

            expect(priceModel.findLatest).toHaveBeenCalledWith({
                townId: null,
                cropId: null,
                limit: 20,
                offset: 0
            });
        });

        test('should filter prices by town and crop', async () => {
            priceModel.findLatest.mockResolvedValue({
                rows: [ownPrice],
                total: 1
            });

            const response = await request(app)
                .get('/api/prices?town=1&crop=2&page=2');

            expect(response.status).toBe(200);

            expect(priceModel.findLatest).toHaveBeenCalledWith({
                townId: 1,
                cropId: 2,
                limit: 20,
                offset: 20
            });
        });

        test('should reject invalid listing query parameters', async () => {
            const response = await request(app)
                .get('/api/prices?page=0');

            expect(response.status).toBe(400);
            expect(priceModel.findLatest).not.toHaveBeenCalled();
        });
    });

    describe('GET /api/prices/history', () => {
        test('should return price history for a crop', async () => {
            priceModel.findHistory.mockResolvedValue({
                rows: [ownPrice],
                total: 1
            });

            const response = await request(app)
                .get('/api/prices/history?crop=1');

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(1);

            expect(priceModel.findHistory).toHaveBeenCalledWith({
                cropId: 1,
                marketId: null,
                limit: 20,
                offset: 0
            });
        });

        test('should filter history by market and page', async () => {
            priceModel.findHistory.mockResolvedValue({
                rows: [ownPrice],
                total: 1
            });

            const response = await request(app)
                .get('/api/prices/history?crop=1&market=2&page=2');

            expect(response.status).toBe(200);

            expect(priceModel.findHistory).toHaveBeenCalledWith({
                cropId: 1,
                marketId: 2,
                limit: 20,
                offset: 20
            });
        });

        test('should reject history requests without a crop ID', async () => {
            const response = await request(app)
                .get('/api/prices/history');

            expect(response.status).toBe(400);
            expect(priceModel.findHistory).not.toHaveBeenCalled();
        });
    });

    describe('GET /api/prices/mine', () => {
        test('should return an agent own prices', async () => {
            priceModel.findMine.mockResolvedValue({
                rows: [ownPrice],
                total: 1
            });

            const response = await request(app)
                .get('/api/prices/mine')
                .set('Authorization', `Bearer ${agentToken}`);

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(1);

            expect(priceModel.findMine).toHaveBeenCalledWith({
                userId: agent.id,
                limit: 20,
                offset: 0
            });
        });

        test('should allow an admin to view all users prices', async () => {
            priceModel.findMine.mockResolvedValue({
                rows: [ownPrice, anotherAgentPrice],
                total: 2
            });

            const response = await request(app)
                .get('/api/prices/mine')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);

            expect(priceModel.findMine).toHaveBeenCalledWith({
                userId: null,
                limit: 20,
                offset: 0
            });
        });

        test('should reject access without authentication', async () => {
            const response = await request(app)
                .get('/api/prices/mine');

            expect(response.status).toBe(401);
            expect(priceModel.findMine).not.toHaveBeenCalled();
        });
    });

    describe('POST /api/prices', () => {
        test('should allow an agent to create a price', async () => {
            priceModel.createPrice.mockResolvedValue({
                id: 20
            });

            const response = await request(app)
                .post('/api/prices')
                .set('Authorization', `Bearer ${agentToken}`)
                .send({
                    market_id: 1,
                    crop_id: 1,
                    price: 25.50
                });

            expect(response.status).toBe(201);

            expect(priceModel.createPrice).toHaveBeenCalledWith({
                market_id: 1,
                crop_id: 1,
                price: 25.50,
                user_id: agent.id
            });
        });

        test('should allow an admin to create a price', async () => {
            priceModel.createPrice.mockResolvedValue({
                id: 21
            });

            const response = await request(app)
                .post('/api/prices')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    market_id: 1,
                    crop_id: 2,
                    price: 40
                });

            expect(response.status).toBe(201);
            expect(priceModel.createPrice).toHaveBeenCalled();
        });

        test('should reject invalid price data', async () => {
            const response = await request(app)
                .post('/api/prices')
                .set('Authorization', `Bearer ${agentToken}`)
                .send({
                    market_id: 1,
                    crop_id: 1,
                    price: 0
                });

            expect(response.status).toBe(400);
            expect(priceModel.createPrice).not.toHaveBeenCalled();
        });

        test('should reject a price with more than two decimal places', async () => {
            const response = await request(app)
                .post('/api/prices')
                .set('Authorization', `Bearer ${agentToken}`)
                .send({
                    market_id: 1,
                    crop_id: 1,
                    price: 25.555
                });

            expect(response.status).toBe(400);
            expect(priceModel.createPrice).not.toHaveBeenCalled();
        });

        test('should reject creation without authentication', async () => {
            const response = await request(app)
                .post('/api/prices')
                .send({
                    market_id: 1,
                    crop_id: 1,
                    price: 25.50
                });

            expect(response.status).toBe(401);
            expect(priceModel.createPrice).not.toHaveBeenCalled();
        });
    });

    describe('GET /api/prices/:id', () => {
        test('should allow an agent to view their own price', async () => {
            priceModel.findById.mockResolvedValue(ownPrice);

            const response = await request(app)
                .get('/api/prices/11')
                .set('Authorization', `Bearer ${agentToken}`);

            expect(response.status).toBe(200);
            expect(response.body.data.id).toBe(11);
            expect(priceModel.findById).toHaveBeenCalledWith(11);
        });

        test('should allow an admin to view another users price', async () => {
            priceModel.findById.mockResolvedValue(anotherAgentPrice);

            const response = await request(app)
                .get('/api/prices/10')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
        });

        test('should reject an agent viewing another agents price', async () => {
            priceModel.findById.mockResolvedValue(anotherAgentPrice);

            const response = await request(app)
                .get('/api/prices/10')
                .set('Authorization', `Bearer ${agentToken}`);

            expect(response.status).toBe(403);
        });

        test('should reject an invalid price ID', async () => {
            const response = await request(app)
                .get('/api/prices/abc')
                .set('Authorization', `Bearer ${agentToken}`);

            expect(response.status).toBe(400);
            expect(priceModel.findById).not.toHaveBeenCalled();
        });

        test('should return 404 when price does not exist', async () => {
            priceModel.findById.mockResolvedValue(null);

            const response = await request(app)
                .get('/api/prices/999')
                .set('Authorization', `Bearer ${agentToken}`);

            expect(response.status).toBe(404);
        });
    });

    describe('PUT /api/prices/:id', () => {
        test('should allow an agent to update their own price', async () => {
            priceModel.findById.mockResolvedValue(ownPrice);
            priceModel.updatePrice.mockResolvedValue({
                id: 11,
                market_id: 1,
                crop_id: 1,
                price: 35
            });

            const response = await request(app)
                .put('/api/prices/11')
                .set('Authorization', `Bearer ${agentToken}`)
                .send({
                    market_id: 1,
                    crop_id: 1,
                    price: 35
                });

            expect(response.status).toBe(200);
            expect(priceModel.updatePrice).toHaveBeenCalledWith(11, {
                market_id: 1,
                crop_id: 1,
                price: 35
            });
        });

        test('should reject an agent updating another agents price', async () => {
            priceModel.findById.mockResolvedValue(anotherAgentPrice);

            const response = await request(app)
                .put('/api/prices/10')
                .set('Authorization', `Bearer ${agentToken}`)
                .send({
                    market_id: 1,
                    crop_id: 1,
                    price: 35
                });

            expect(response.status).toBe(403);
            expect(priceModel.updatePrice).not.toHaveBeenCalled();
        });

        test('should reject an invalid update body', async () => {
            const response = await request(app)
                .put('/api/prices/11')
                .set('Authorization', `Bearer ${agentToken}`)
                .send({
                    market_id: 1,
                    crop_id: 1,
                    price: 0
                });

            expect(response.status).toBe(400);
            expect(priceModel.findById).not.toHaveBeenCalled();
        });

        test('should return 404 when the price does not exist', async () => {
            priceModel.findById.mockResolvedValue(null);

            const response = await request(app)
                .put('/api/prices/999')
                .set('Authorization', `Bearer ${agentToken}`)
                .send({
                    market_id: 1,
                    crop_id: 1,
                    price: 35
                });

            expect(response.status).toBe(404);
            expect(priceModel.updatePrice).not.toHaveBeenCalled();
        });
    });

    describe('DELETE /api/prices/:id', () => {
        test('should allow an agent to delete their own price', async () => {
            priceModel.findById.mockResolvedValue(ownPrice);
            priceModel.deletePrice.mockResolvedValue(true);

            const response = await request(app)
                .delete('/api/prices/11')
                .set('Authorization', `Bearer ${agentToken}`);

            expect(response.status).toBe(200);
            expect(priceModel.deletePrice).toHaveBeenCalledWith(11);
        });

        test('should reject an agent deleting another agents price', async () => {
            priceModel.findById.mockResolvedValue(anotherAgentPrice);

            const response = await request(app)
                .delete('/api/prices/10')
                .set('Authorization', `Bearer ${agentToken}`);

            expect(response.status).toBe(403);
            expect(priceModel.deletePrice).not.toHaveBeenCalled();
        });

        test('should allow an admin to delete another users price', async () => {
            priceModel.findById.mockResolvedValue(anotherAgentPrice);
            priceModel.deletePrice.mockResolvedValue(true);

            const response = await request(app)
                .delete('/api/prices/10')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(priceModel.deletePrice).toHaveBeenCalledWith(10);
        });

        test('should return 404 when the price does not exist', async () => {
            priceModel.findById.mockResolvedValue(null);

            const response = await request(app)
                .delete('/api/prices/999')
                .set('Authorization', `Bearer ${agentToken}`);

            expect(response.status).toBe(404);
            expect(priceModel.deletePrice).not.toHaveBeenCalled();
        });
    });
});
