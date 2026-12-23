const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = require('../app');
const userModel = require('../models/userModel');

jest.mock('../models/userModel');

describe('FarmLink Authentication', () => {
    let passwordHash;

    beforeAll(async () => {
        passwordHash = await bcrypt.hash('TestPassword123', 10);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    const mockUser = {
        id: 1,
        name: 'Test Admin',
        phone: '0912345678',
        password_hash: '',
        role: 'admin',
        is_active: true
    };

    describe('POST /api/auth/login', () => {

        test('should login successfully with valid credentials', async () => {
            userModel.findByPhone.mockResolvedValue({
                ...mockUser,
                password_hash: passwordHash
            });

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    phone: '0912345678',
                    password: 'TestPassword123'
                });

            expect(response.status).toBe(200);
            expect(response.body.token).toBeDefined();
            expect(response.body.user).toEqual({
                id: 1,
                name: 'Test Admin',
                role: 'admin'
            });

            const decoded = jwt.verify(
                response.body.token,
                process.env.JWT_SECRET
            );

            expect(decoded.id).toBe(1);
            expect(decoded.role).toBe('admin');
        });

        test('should reject an incorrect password', async () => {
            userModel.findByPhone.mockResolvedValue({
                ...mockUser,
                password_hash: passwordHash
            });

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    phone: '0912345678',
                    password: 'WrongPassword'
                });

            expect(response.status).toBe(401);
            expect(response.body.error).toBe(
                'Incorrect phone or password'
            );
        });

        test('should reject an unknown phone number', async () => {
            userModel.findByPhone.mockResolvedValue(null);

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    phone: '0999999999',
                    password: 'TestPassword123'
                });

            expect(response.status).toBe(401);
        });

        test('should reject an inactive account', async () => {
            userModel.findByPhone.mockResolvedValue({
                ...mockUser,
                password_hash: passwordHash,
                is_active: false
            });

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    phone: '0912345678',
                    password: 'TestPassword123'
                });

            expect(response.status).toBe(401);
        });

        test('should reject a request with a missing phone', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    password: 'TestPassword123'
                });

            expect(response.status).toBe(400);
        });

        test('should reject a request with a missing password', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    phone: '0912345678'
                });

            expect(response.status).toBe(400);
        });
    });

    describe('Authentication middleware', () => {

        const createToken = (payload = { id: 1, role: 'admin' }, options = {}) => {
            return jwt.sign(payload, process.env.JWT_SECRET, options);
        };

        test('should reject a request without an authorization header', async () => {
            const response = await request(app)
                .get('/api/users');

            expect(response.status).toBe(401);
        });

        test('should reject an invalid JWT', async () => {
            const response = await request(app)
                .get('/api/users')
                .set('Authorization', 'Bearer invalid-token');

            expect(response.status).toBe(401);
        });

        test('should reject an expired JWT', async () => {
            const token = createToken(
                { id: 1, role: 'admin' },
                { expiresIn: '-1s' }
            );

            const response = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(401);
        });

        test('should reject a JWT with an invalid payload', async () => {
            const token = createToken({ role: 'admin' });

            const response = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(401);
        });

        test('should reject a user who does not exist', async () => {
            userModel.findById.mockResolvedValue(null);

            const token = createToken();

            const response = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(401);
        });

        test('should reject an inactive user', async () => {
            userModel.findById.mockResolvedValue({
                ...mockUser,
                is_active: false
            });

            const token = createToken();

            const response = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(401);
        });

        test('should allow an active authenticated admin', async () => {
            userModel.findById.mockResolvedValue(mockUser);
            userModel.findAll.mockResolvedValue([]);

            const token = createToken();

            const response = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(userModel.findById).toHaveBeenCalledWith(1);
        });
        test('should reject an authenticated agent accessing admin routes', async () => {
            userModel.findById.mockResolvedValue({
                ...mockUser,
                role: 'agent'
            });

            const token = createToken({ id: 1, role: 'agent' });

            const response = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(403);
            expect(response.body.error).toBe(
                'You are not allowed to do this'
            );
        });
    });
});
