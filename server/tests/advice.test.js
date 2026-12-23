
const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../app');
const adviceModel = require('../models/adviceModel');
const cropModel = require('../models/cropModel');
const userModel = require('../models/userModel');

jest.mock('../models/adviceModel');
jest.mock('../models/cropModel');
jest.mock('../models/userModel');

describe('FarmLink Advice', () => {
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

        // Auth middleware
        jest.requireMock('../models/userModel')
            .findById.mockResolvedValue(admin);
    });

    describe('GET /api/advice/:id', () => {
        test('should return advice for an existing crop', async () => {
            cropModel.findById.mockResolvedValue({
                id: 1,
                name: 'Maize'
            });

            adviceModel.findByCrop.mockResolvedValue([
                { id: 1, crop_id: 1, title: 'Planting advice' }
            ]);

            const response = await request(app)
                .get('/api/advice/1')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(1);
            expect(adviceModel.findByCrop).toHaveBeenCalledWith(1);
        });

        test('should return an empty array when a crop has no advice', async () => {
            cropModel.findById.mockResolvedValue({
                id: 1,
                name: 'Maize'
            });

            adviceModel.findByCrop.mockResolvedValue([]);

            const response = await request(app)
                .get('/api/advice/1')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.data).toEqual([]);
        });

        test('should reject an invalid crop ID', async () => {
            const response = await request(app)
                .get('/api/advice/abc')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(400);
            expect(cropModel.findById).not.toHaveBeenCalled();
        });

        test('should return 404 when the crop does not exist', async () => {
            cropModel.findById.mockResolvedValue(null);

            const response = await request(app)
                .get('/api/advice/999')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(404);
            expect(adviceModel.findByCrop).not.toHaveBeenCalled();
        });
    });

    describe('POST /api/advice', () => {
        test('should create advice using the authenticated admin ID', async () => {
            adviceModel.createAdvice.mockImplementation(async (data) => ({
                id: 1,
                ...data
            }));

            const response = await request(app)
                .post('/api/advice')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    crop_id: 1,
                    user_id: 999,
                    title: 'Maize planting advice',
                    body: 'Prepare the soil before planting maize.',
                    season: 'Rainy season'
                });

            expect(response.status).toBe(201);

            const savedAdvice = adviceModel.createAdvice.mock.calls[0][0];

            expect(savedAdvice.user_id).toBe(1);
            expect(savedAdvice.user_id).not.toBe(999);
        });

        test('should reject invalid advice data', async () => {
            const response = await request(app)
                .post('/api/advice')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    crop_id: 1,
                    title: 'A',
                    body: 'Short',
                    season: 'Rainy'
                });

            expect(response.status).toBe(400);
            expect(adviceModel.createAdvice).not.toHaveBeenCalled();
        });
    });

    describe('PUT /api/advice/:id', () => {
        test('should update existing advice', async () => {
            adviceModel.updateAdvice.mockResolvedValue({
                id: 1,
                title: 'Updated planting advice'
            });

            const response = await request(app)
                .put('/api/advice/1')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Updated planting advice'
                });

            expect(response.status).toBe(200);
            expect(adviceModel.updateAdvice).toHaveBeenCalledWith(
                1,
                { title: 'Updated planting advice' }
            );
        });

        test('should reject an invalid crop ID', async () => {
            const response = await request(app)
                .get('/api/advice/abc')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(400);
            expect(cropModel.findById).not.toHaveBeenCalled();
        });

        test('should return 404 when advice does not exist', async () => {
            adviceModel.updateAdvice.mockResolvedValue(null);

            const response = await request(app)
                .put('/api/advice/999')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Updated planting advice'
                });

            expect(response.status).toBe(404);
        });
    });

    describe('DELETE /api/advice/:id', () => {
        test('should delete existing advice', async () => {
            adviceModel.deleteAdvice.mockResolvedValue(true);

            const response = await request(app)
                .delete('/api/advice/1')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(adviceModel.deleteAdvice).toHaveBeenCalledWith(1);
        });

        test('should reject an invalid advice ID', async () => {
            const response = await request(app)
                .delete('/api/advice/abc')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(400);
            expect(adviceModel.deleteAdvice).not.toHaveBeenCalled();
        });

        test('should return 404 when advice does not exist', async () => {
            adviceModel.deleteAdvice.mockResolvedValue(false);

            const response = await request(app)
                .delete('/api/advice/999')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(404);
        });
    });
});
