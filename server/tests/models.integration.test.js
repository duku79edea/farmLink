const { pool } = require('../config/db_connect');

const cropModel = require('../models/cropModel');
const townModel = require('../models/townModel');
const marketModel = require('../models/marketModel');
const userModel = require('../models/userModel');
const priceModel = require('../models/priceModel');
const adviceModel = require('../models/adviceModel');

const testId = `${Date.now()}_${process.pid}`;

let crop;
let town;
let market;
let user;
let price;
let advice;

describe('Database model integration tests', () => {

    describe('User model', () => {
        const phone = `07${String(Date.now()).slice(-8)}`;

        test('creates a user', async () => {
            user = await userModel.createUser({
                name: `Integration User ${testId}`,
                phone,
                password_hash: 'test_password_hash',
                role: 'agent'
            });

            expect(user).toMatchObject({
                name: `Integration User ${testId}`,
                phone,
                role: 'agent',
                is_active: true
            });

            expect(user.id).toBeDefined();
        });

        test('rejects duplicate phone numbers', async () => {
            await expect(
                userModel.createUser({
                    name: 'Duplicate Phone User',
                    phone: user.phone,
                    password_hash: 'test_hash',
                    role: 'agent'
                })
            ).rejects.toThrow();
        });

        test('rejects a user without a name', async () => {
            await expect(
                userModel.createUser({
                    phone: `888${Date.now()}`,
                    password_hash: 'test_hash',
                    role: 'agent'
                })
            ).rejects.toThrow();
        });

        test('rejects an invalid user role', async () => {
            await expect(
                userModel.createUser({
                    name: 'Invalid Role User',
                    phone: `999${Date.now()}`,
                    password_hash: 'test_hash',
                    role: 'farmer'
                })
            ).rejects.toThrow();
        });

        test('finds a user by phone including password hash', async () => {
            const found = await userModel.findByPhone(phone);

            expect(found).toMatchObject({
                id: user.id,
                phone,
                password_hash: 'test_password_hash'
            });
        });

        test('finds a user by ID without password hash', async () => {
            const found = await userModel.findById(user.id);

            expect(found).toMatchObject({
                id: user.id,
                phone,
                role: 'agent'
            });

            expect(found).not.toHaveProperty('password_hash');
        });

        test('returns null for a nonexistent phone', async () => {
            const found = await userModel.findByPhone('0000000000000000');

            expect(found).toBeNull();
        });

        test('returns null for a nonexistent ID', async () => {
            const found = await userModel.findById(-1);

            expect(found).toBeNull();
        });

        test('deactivates a user', async () => {
            const updated = await userModel.setActive(user.id, false);

            expect(updated.is_active).toBe(false);
        });

        test('reactivates a user', async () => {
            const updated = await userModel.setActive(user.id, true);

            expect(updated.is_active).toBe(true);
        });

        test('returns null when activating a nonexistent user', async () => {
            const updated = await userModel.setActive(-1, true);

            expect(updated).toBeNull();
        });

        test('lists users', async () => {
            const users = await userModel.findAll();

            expect(Array.isArray(users)).toBe(true);
            expect(users.some(item => item.id === user.id)).toBe(true);
        });
    });

    describe('Crop model', () => {
        test('creates a crop', async () => {
            crop = await cropModel.createCrop({
                name: `Integration Crop ${testId}`,
                unit: 'kg'
            });

            expect(crop).toEqual(
                expect.objectContaining({
                    id: expect.any(Number),
                    name: `Integration Crop ${testId}`,
                    unit: 'kg'
                })
            );
        });

        test('rejects a crop without a unit', async () => {
            await expect(
                cropModel.createCrop({
                    name: `Invalid Crop ${testId}`
                })
            ).rejects.toThrow();
        });

        test('rejects duplicate crop names', async () => {
            await expect(
                cropModel.createCrop({
                    name: crop.name,
                    unit: 'bags'
                })
            ).rejects.toThrow();
        });

        test('finds a crop by ID', async () => {
            const result = await cropModel.findById(crop.id);

            expect(result).toEqual(crop);
        });

        test('updates a crop', async () => {
            const result = await cropModel.updateCrop(crop.id, {
                unit: 'bags'
            });

            expect(result.unit).toBe('bags');
            expect(result.name).toBe(crop.name);

            crop = result;
        });

        test('returns null for a nonexistent crop', async () => {
            const result = await cropModel.findById(-1);

            expect(result).toBeNull();
        });

        test('lists crops', async () => {
            const result = await cropModel.findAll();

            expect(result).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({ id: crop.id })
                ])
            );
        });
    });

    describe('Town model', () => {
        test('creates a town', async () => {
            town = await townModel.createTown({
                name: `Integration Town ${testId}`,
                state: `Integration State ${testId}`
            });

            expect(town).toEqual(
                expect.objectContaining({
                    id: expect.any(Number),
                    name: `Integration Town ${testId}`,
                    state: `Integration State ${testId}`
                })
            );
        });

        test('rejects duplicate town name and state', async () => {
            await expect(
                townModel.createTown({
                    name: town.name,
                    state: town.state
                })
            ).rejects.toThrow();
        });

        test('updates a town', async () => {
            const result = await townModel.updateTown(town.id, {
                state: `Updated State ${testId}`
            });

            expect(result.state).toBe(`Updated State ${testId}`);
            expect(result.name).toBe(town.name);

            town = result;
        });

        test('returns null for a nonexistent town', async () => {
            const result = await townModel.updateTown(-1, {
                name: 'Missing Town'
            });

            expect(result).toBeNull();
        });

        test('lists towns', async () => {
            const result = await townModel.findAll();

            expect(result).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({ id: town.id })
                ])
            );
        });
    });

    describe('Market model', () => {
        test('creates a market', async () => {
            market = await marketModel.createMarket({
                town_id: town.id,
                name: `Integration Market ${testId}`
            });

            expect(market).toEqual(
                expect.objectContaining({
                    id: expect.any(Number),
                    town_id: town.id,
                    name: `Integration Market ${testId}`
                })
            );
        });

        test('rejects duplicate market names in the same town', async () => {
            await expect(
                marketModel.createMarket({
                    town_id: town.id,
                    name: market.name
                })
            ).rejects.toThrow();
        });

        test('rejects a market with a non-existent town ID', async () => {
            await expect(
                marketModel.createMarket({
                    town_id: -1,
                    name: `Invalid Market ${testId}`
                })
            ).rejects.toThrow();
        });

        test('updates a market', async () => {
            const result = await marketModel.updateMarket(market.id, {
                name: `Updated Market ${testId}`
            });

            expect(result.name).toBe(`Updated Market ${testId}`);

            market = result;
        });

        test('returns null for a nonexistent market', async () => {
            const result = await marketModel.updateMarket(-1, {
                name: 'Missing Market'
            });

            expect(result).toBeNull();
        });

        test('lists markets with their town names', async () => {
            const result = await marketModel.findAll();

            expect(result).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        id: market.id,
                        town: town.name
                    })
                ])
            );
        });
    });
    describe('Price model', () => {
        test('creates a price', async () => {
            price = await priceModel.createPrice({
                market_id: market.id,
                crop_id: crop.id,
                user_id: user.id,
                price: 125.50
            });

            expect(price).toEqual({
                id: expect.any(Number)
            });
        });

        test('rejects a price with a non-existent market ID', async () => {
            await expect(
                priceModel.createPrice({
                    market_id: -1,
                    crop_id: crop.id,
                    user_id: user.id,
                    price: 100
                })
            ).rejects.toThrow();
        });

        test('rejects a price of zero', async () => {
            await expect(
                priceModel.createPrice({
                    market_id: market.id,
                    crop_id: crop.id,
                    user_id: user.id,
                    price: 0
                })
            ).rejects.toThrow();
        });

        test('rejects a negative price', async () => {
            await expect(
                priceModel.createPrice({
                    market_id: market.id,
                    crop_id: crop.id,
                    user_id: user.id,
                    price: -50
                })
            ).rejects.toThrow();
        });

        test('finds a price by ID', async () => {
            const result = await priceModel.findById(price.id);

            expect(result).toMatchObject({
                id: price.id,
                user_id: user.id,
                market_id: market.id,
                crop_id: crop.id,
                crop: crop.name,
                unit: crop.unit,
                market: market.name,
                town: town.name
            });

            expect(Number(result.price)).toBe(125.50);
        });

        test('returns null for a nonexistent price', async () => {
            const result = await priceModel.findById(-1);

            expect(result).toBeNull();
        });

        test('finds price history by crop', async () => {
            const result = await priceModel.findHistory({
                cropId: crop.id,
                marketId: null,
                limit: 10,
                offset: 0
            });

            expect(result.total).toBeGreaterThanOrEqual(1);
            expect(result.rows.some(item => item.id === price.id)).toBe(true);
        });

        test('finds the latest price', async () => {
            const result = await priceModel.findLatest({
                townId: town.id,
                cropId: crop.id,
                limit: 10,
                offset: 0
            });

            expect(result.total).toBeGreaterThanOrEqual(1);
            expect(result.rows.some(item => item.id === price.id)).toBe(true);
        });

        test('finds prices submitted by a user', async () => {
            const result = await priceModel.findMine({
                userId: user.id,
                limit: 10,
                offset: 0
            });

            expect(result.total).toBeGreaterThanOrEqual(1);
            expect(result.rows.some(item => item.id === price.id)).toBe(true);
        });

        test('updates a price', async () => {
            const result = await priceModel.updatePrice(price.id, {
                market_id: market.id,
                crop_id: crop.id,
                price: 150.75
            });

            expect(result).toEqual({ id: price.id });

            const updated = await priceModel.findById(price.id);

            expect(Number(updated.price)).toBe(150.75);
        });

        test('returns null when updating a nonexistent price', async () => {
            const result = await priceModel.updatePrice(-1, {
                market_id: market.id,
                crop_id: crop.id,
                price: 100
            });

            expect(result).toBeNull();
        });

        test('deletes a price', async () => {
            const result = await priceModel.deletePrice(price.id);

            expect(result).toBe(true);

            price = null;
        });

        test('returns false when deleting a nonexistent price', async () => {
            const result = await priceModel.deletePrice(-1);

            expect(result).toBe(false);
        });
    });

    describe('Advice model', () => {
        test('creates advice', async () => {
            advice = await adviceModel.createAdvice({
                crop_id: crop.id,
                user_id: user.id,
                title: `Integration Advice ${testId}`,
                season: 'Rainy season',
                body: 'Integration testing advice for this crop.'
            });

            expect(advice).toMatchObject({
                id: expect.any(Number),
                crop_id: crop.id,
                user_id: user.id,
                title: `Integration Advice ${testId}`,
                season: 'Rainy season',
                body: 'Integration testing advice for this crop.'
            });
        });

        test('rejects advice without a title', async () => {
            await expect(
                adviceModel.createAdvice({
                    crop_id: crop.id,
                    user_id: user.id,
                    season: 'Rainy season',
                    body: 'This advice has no title.'
                })
            ).rejects.toThrow();
        });

        test('rejects advice without a body', async () => {
            await expect(
                adviceModel.createAdvice({
                    crop_id: crop.id,
                    user_id: user.id,
                    title: 'Advice without body',
                    season: 'Rainy season'
                })
            ).rejects.toThrow();
        });

        test('rejects advice with a non-existent user ID', async () => {
            await expect(
                adviceModel.createAdvice({
                    crop_id: crop.id,
                    user_id: -1,
                    title: 'Invalid user advice',
                    season: 'Rainy season',
                    body: 'This advice references a user who does not exist.'
                })
            ).rejects.toThrow();
        });

        test('rejects advice with a non-existent crop ID', async () => {
            await expect(
                adviceModel.createAdvice({
                    crop_id: -1,
                    user_id: user.id,
                    title: 'Invalid crop advice',
                    season: 'Rainy season',
                    body: 'This advice references a crop that does not exist.'
                })
            ).rejects.toThrow();
        });

        test('finds advice by crop ID', async () => {
            const result = await adviceModel.findByCrop(crop.id);

            expect(result.some(item => item.id === advice.id)).toBe(true);
        });

        test('returns an empty array for a crop with no advice', async () => {
            const result = await adviceModel.findByCrop(-1);

            expect(result).toEqual([]);
        });

        test('updates advice', async () => {
            const result = await adviceModel.updateAdvice(advice.id, {
                title: `Updated Advice ${testId}`,
                season: 'Dry season',
                body: 'Updated integration testing advice.'
            });

            expect(result).toMatchObject({
                id: advice.id,
                title: `Updated Advice ${testId}`,
                season: 'Dry season',
                body: 'Updated integration testing advice.'
            });

            advice = result;
        });

        test('returns null when updating nonexistent advice', async () => {
            const result = await adviceModel.updateAdvice(-1, {
                title: 'Missing Advice'
            });

            expect(result).toBeNull();
        });

        test('deletes advice', async () => {
            const result = await adviceModel.deleteAdvice(advice.id);

            expect(result).toBe(true);

            advice = null;
        });

        test('returns false when deleting nonexistent advice', async () => {
            const result = await adviceModel.deleteAdvice(-1);

            expect(result).toBe(false);
        });
    });

    afterAll(async () => {
        try {
            if (price) {
                await pool.query(
                    'DELETE FROM prices WHERE id = $1',
                    [price.id]
                );
            }

            if (advice) {
                await pool.query(
                    'DELETE FROM advice WHERE id = $1',
                    [advice.id]
                );
            }

            if (user) {
                await pool.query(
                    'DELETE FROM users WHERE id = $1',
                    [user.id]
                );
            }

            if (market) {
                await pool.query(
                    'DELETE FROM markets WHERE id = $1',
                    [market.id]
                );
            }

            if (town) {
                await pool.query(
                    'DELETE FROM towns WHERE id = $1',
                    [town.id]
                );
            }


            if (crop) {
                await pool.query(
                    'DELETE FROM crops WHERE id = $1',
                    [crop.id]
                );
            }
        } finally {
            await pool.end();
        }
    });
});