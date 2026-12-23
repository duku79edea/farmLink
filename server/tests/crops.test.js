
const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../app');
const cropModel = require('../models/cropModel');
const userModel = require('../models/userModel');

jest.mock('../models/cropModel');
jest.mock('../models/userModel');

describe('FarmLink Crops', () => {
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

    describe('GET /api/crops', () => {
        test('should return all crops', async () => {
            cropModel.findAll.mockResolvedValue([
                { id: 1, name: 'Maize', unit: 'kg' },
                { id: 2, name: 'Beans', unit: 'kg' }
            ]);

            const response = await request(app)
                .get('/api/crops');

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(2);
            expect(cropModel.findAll).toHaveBeenCalled();
        });

        test('should return an empty array when no crops exist', async () => {
            cropModel.findAll.mockResolvedValue([]);

            const response = await request(app)
                .get('/api/crops');

            expect(response.status).toBe(200);
            expect(response.body.data).toEqual([]);
        });
    });

    describe('GET /api/crops/:id', () => {
        test('should return one crop', async () => {
            cropModel.findById.mockResolvedValue({
                id: 1,
                name: 'Maize',
                unit: 'kg'
            });

            const response = await request(app)
                .get('/api/crops/1');

            expect(response.status).toBe(200);
            expect(response.body.data.name).toBe('Maize');
            expect(cropModel.findById).toHaveBeenCalledWith(1);
        });

        test('should reject an invalid crop ID', async () => {
            const response = await request(app)
                .get('/api/crops/abc');

            expect(response.status).toBe(400);
            expect(cropModel.findById).not.toHaveBeenCalled();
        });

        test('should return 404 when crop does not exist', async () => {
            cropModel.findById.mockResolvedValue(null);

            const response = await request(app)
                .get('/api/crops/999');

            expect(response.status).toBe(404);
        });
    });

    describe('POST /api/crops', () => {
        test('should create a crop as admin', async () => {
            cropModel.createCrop.mockResolvedValue({
                id: 3,
                name: 'Rice',
                unit: 'kg'
            });

            const response = await request(app)
                .post('/api/crops')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Rice',
                    unit: 'kg'
                });

            expect(response.status).toBe(201);
            expect(cropModel.createCrop).toHaveBeenCalledWith({
                name: 'Rice',
                unit: 'kg'
            });
        });

        test('should reject invalid crop data', async () => {
            const response = await request(app)
                .post('/api/crops')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'R',
                    unit: ''
                });

            expect(response.status).toBe(400);
            expect(cropModel.createCrop).not.toHaveBeenCalled();
        });

        test('should reject creation without authentication', async () => {
            const response = await request(app)
                .post('/api/crops')
                .send({
                    name: 'Rice',
                    unit: 'kg'
                });

            expect(response.status).toBe(401);
            expect(cropModel.createCrop).not.toHaveBeenCalled();
        });
    });

    describe('PUT /api/crops/:id', () => {
        test('should update a crop as admin', async () => {
            cropModel.updateCrop.mockResolvedValue({
                id: 1,
                name: 'Updated Maize',
                unit: 'kg'
            });

            const response = await request(app)
                .put('/api/crops/1')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Maize'
                });

            expect(response.status).toBe(200);
            expect(cropModel.updateCrop).toHaveBeenCalledWith(
                1,
                { name: 'Updated Maize' }
            );
        });

        test('should reject an invalid crop ID', async () => {
            const response = await request(app)
                .put('/api/crops/abc')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Maize'
                });

            expect(response.status).toBe(400);
            expect(cropModel.updateCrop).not.toHaveBeenCalled();
        });

        test('should reject an empty update body', async () => {
            const response = await request(app)
                .put('/api/crops/1')
                .set('Authorization', `Bearer ${token}`)
                .send({});

            expect(response.status).toBe(400);
            expect(cropModel.updateCrop).not.toHaveBeenCalled();
        });

        test('should return 404 when crop does not exist', async () => {
            cropModel.updateCrop.mockResolvedValue(null);

            const response = await request(app)
                .put('/api/crops/999')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Maize'
                });

            expect(response.status).toBe(404);
        });
    });
});
