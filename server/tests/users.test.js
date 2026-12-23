
const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = require('../app');
const userModel = require('../models/userModel');

jest.mock('../models/userModel');

describe('FarmLink User Management', () => {
    const admin = {
        id: 1,
        name: 'Test Admin',
        phone: '0912345678',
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

    describe('GET /api/users', () => {
        test('should list all users for an admin', async () => {
            userModel.findAll.mockResolvedValue([
                admin,
                {
                    id: 2,
                    name: 'Test Agent',
                    role: 'agent',
                    is_active: true
                }
            ]);

            const response = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.users).toHaveLength(2);
            expect(userModel.findAll).toHaveBeenCalled();
        });
    });

    describe('POST /api/users', () => {
        test('should create a user and hash their password', async () => {
            userModel.createUser.mockImplementation(async (data) => ({
                id: 2,
                name: data.name,
                phone: data.phone,
                role: data.role,
                is_active: true
            }));

            const response = await request(app)
                .post('/api/users')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Test Agent',
                    phone: '0912345679',
                    password: 'AgentPassword123',
                    role: 'agent'
                });

            expect(response.status).toBe(201);
            expect(response.body.message).toBe('User created');

            const savedUser = userModel.createUser.mock.calls[0][0];

            expect(savedUser.password_hash).not.toBe('AgentPassword123');
            expect(
                await bcrypt.compare(
                    'AgentPassword123',
                    savedUser.password_hash
                )
            ).toBe(true);

            expect(savedUser.role).toBe('agent');
        });

        test('should reject invalid user data', async () => {
            const response = await request(app)
                .post('/api/users')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'A',
                    phone: 'invalid-phone',
                    password: '123'
                });

            expect(response.status).toBe(400);
            expect(userModel.createUser).not.toHaveBeenCalled();
        });
    });

    describe('PATCH /api/users/:id', () => {
        test('should deactivate another user', async () => {
            userModel.setActive.mockResolvedValue({
                id: 2,
                name: 'Test Agent',
                role: 'agent',
                is_active: false
            });

            const response = await request(app)
                .patch('/api/users/2')
                .set('Authorization', `Bearer ${token}`)
                .send({ is_active: false });

            expect(response.status).toBe(200);
            expect(response.body.message).toBe('User disabled');
            expect(userModel.setActive).toHaveBeenCalledWith(2, false);
        });

        test('should prevent an admin from disabling their own account', async () => {
            const response = await request(app)
                .patch('/api/users/1')
                .set('Authorization', `Bearer ${token}`)
                .send({ is_active: false });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe(
                'You cannot disable your own account'
            );

            expect(userModel.setActive).not.toHaveBeenCalled();
        });

        test('should return 404 when the user does not exist', async () => {
            userModel.setActive.mockResolvedValue(null);

            const response = await request(app)
                .patch('/api/users/2')
                .set('Authorization', `Bearer ${token}`)
                .send({ is_active: true });

            expect(response.status).toBe(404);
            expect(response.body.error).toBe('User not found');
        });

        test('should reject an invalid user ID', async () => {
            const response = await request(app)
                .patch('/api/users/abc')
                .set('Authorization', `Bearer ${token}`)
                .send({ is_active: false });

            expect(response.status).toBe(400);
            expect(userModel.setActive).not.toHaveBeenCalled();
        });
    });
});
