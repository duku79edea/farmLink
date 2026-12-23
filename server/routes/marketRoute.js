const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validation_handler');
const { createMarketSchema, updateMarketSchema } = require('../validators/marketSchema');
const controller = require('../controllers/marketController');
const express = require('express');

const router = express.Router();

/**
 * @swagger
 * /api/markets:
 *   get:
 *     summary: Get all markets
 *     tags: [Markets]
 *     responses:
 *       200:
 *         description: List of all markets, including their town names
 */

/**
 * @swagger
 * /api/markets:
 *   post:
 *     summary: Create a market
 *     tags: [Markets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - town_id
 *               - name
 *             properties:
 *               town_id:
 *                 type: integer
 *                 example: 1
 *               name:
 *                 type: string
 *                 example: Konyo Konyo Market
 *     responses:
 *       201:
 *         description: Market created successfully
 *       400:
 *         description: Invalid input or town does not exist
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */

/**
 * @swagger
 * /api/markets/{id}:
 *   put:
 *     summary: Update a market
 *     tags: [Markets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               town_id:
 *                 type: integer
 *                 example: 1
 *               name:
 *                 type: string
 *                 example: Konyo Konyo Market
 *     responses:
 *       200:
 *         description: Market updated successfully
 *       400:
 *         description: Invalid input or market ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: Market not found
 */

router.get('/', controller.listMarket);
router.post('/', auth, requireRole('admin'), validate(createMarketSchema), controller.createMarket);
router.put('/:id', auth, requireRole('admin'), validate(updateMarketSchema), controller.updateMarket);

module.exports = router;