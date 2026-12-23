
const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../app');
const townModel = require('../models/townModel');
const userModel = require('../models/userModel');

jest.mock('../models/townModel');
jest.mock('../models/userModel');

describe('FarmLink Towns', () => {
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

    describe('GET /api/towns', () => {
        test('should return all towns', async () => {
            townModel.findAll.mockResolvedValue([
                { id: 1, name: 'Juba', state: 'Central Equatoria' },
                { id: 2, name: 'Yei', state: 'Central Equatoria' }
            ]);

            const response = await request(app)
                .get('/api/towns');

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(2);
            expect(townModel.findAll).toHaveBeenCalled();
        });

        test('should return an empty array when no towns exist', async () => {
            townModel.findAll.mockResolvedValue([]);

            const response = await request(app)
                .get('/api/towns');

            expect(response.status).toBe(200);
            expect(response.body.data).toEqual([]);
        });
    });

    describe('POST /api/towns', () => {
        test('should create a town as admin', async () => {
            townModel.createTown.mockResolvedValue({
                id: 3,
                name: 'Wau',
                state: 'Western Bahr el Ghazal'
            });

            const response = await request(app)
                .post('/api/towns')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Wau',
                    state: 'Western Bahr el Ghazal'
                });

            expect(response.status).toBe(201);
            expect(townModel.createTown).toHaveBeenCalledWith({
                name: 'Wau',
                state: 'Western Bahr el Ghazal'
            });
        });

        test('should reject invalid town data', async () => {
            const response = await request(app)
                .post('/api/towns')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'A',
                    state: ''
                });

            expect(response.status).toBe(400);
            expect(townModel.createTown).not.toHaveBeenCalled();
        });

        test('should reject creation without authentication', async () => {
            const response = await request(app)
                .post('/api/towns')
                .send({
                    name: 'Wau',
                    state: 'Western Bahr el Ghazal'
                });

            expect(response.status).toBe(401);
            expect(townModel.createTown).not.toHaveBeenCalled();
        });
    });

    describe('PUT /api/towns/:id', () => {
        test('should update a town as admin', async () => {
            townModel.updateTown.mockResolvedValue({
                id: 1,
                name: 'Updated Juba',
                state: 'Central Equatoria'
            });

            const response = await request(app)
                .put('/api/towns/1')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Juba'
                });

            expect(response.status).toBe(200);
            expect(townModel.updateTown).toHaveBeenCalledWith(
                1,
                { name: 'Updated Juba' }
            );
        });

        test('should reject an invalid town ID', async () => {
            const response = await request(app)
                .put('/api/towns/abc')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Juba'
                });

            expect(response.status).toBe(400);
            expect(townModel.updateTown).not.toHaveBeenCalled();
        });

        test('should reject an empty update body', async () => {
            const response = await request(app)
                .put('/api/towns/1')
                .set('Authorization', `Bearer ${token}`)
                .send({});

            expect(response.status).toBe(400);
            expect(townModel.updateTown).not.toHaveBeenCalled();
        });

        test('should return 404 when town does not exist', async () => {
            townModel.updateTown.mockResolvedValue(null);

            const response = await request(app)
                .put('/api/towns/999')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Juba'
                });

            expect(response.status).toBe(404);
        });
    });
});
