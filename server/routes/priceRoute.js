const router = require('express').Router();
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validation_handler');
const { listQuery, historyQuery, pageQuery, priceBody } = require('../validators/priceSchema');
const controller = require('../controllers/priceController');

const staff = [auth, requireRole('agent', 'admin')];

/**
 * @swagger
 * /api/prices:
 *   get:
 *     summary: Get crop prices
 *     description: Public endpoint to retrieve crop prices with optional town, crop and pagination filters.
 *     tags: [Prices]
 *     parameters:
 *       - in: query
 *         name: town
 *         schema:
 *           type: integer
 *         description: Filter prices by town ID
 *       - in: query
 *         name: crop
 *         schema:
 *           type: integer
 *         description: Filter prices by crop ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *     responses:
 *       200:
 *         description: Prices retrieved successfully
 *       400:
 *         description: Invalid query parameters
 */

/**
 * @swagger
 * /api/prices/history:
 *   get:
 *     summary: Get price history
 *     description: Retrieve historical prices for a required crop, optionally filtered by market.
 *     tags: [Prices]
 *     parameters:
 *       - in: query
 *         name: crop
 *         required: true
 *         schema:
 *           type: integer
 *         description: Crop ID
 *       - in: query
 *         name: market
 *         schema:
 *           type: integer
 *         description: Optional market ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *     responses:
 *       200:
 *         description: Price history retrieved successfully
 *       400:
 *         description: Invalid or missing query parameters
 */

/**
 * @swagger
 * /api/prices/mine:
 *   get:
 *     summary: Get my submitted prices
 *     description: Retrieve prices submitted by the authenticated agent or admin.
 *     tags: [Prices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *     responses:
 *       200:
 *         description: Your submitted prices retrieved successfully
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Agent or admin access required
 */

/**
 * @swagger
 * /api/prices:
 *   post:
 *     summary: Submit a crop price
 *     description: Allows an authenticated agent or admin to submit a crop price.
 *     tags: [Prices]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - market_id
 *               - crop_id
 *               - price
 *             properties:
 *               market_id:
 *                 type: integer
 *                 example: 1
 *               crop_id:
 *                 type: integer
 *                 example: 1
 *               price:
 *                 type: number
 *                 format: double
 *                 exclusiveMinimum: 0
 *                 example: 2500.50
 *     responses:
 *       201:
 *         description: Price submitted successfully
 *       400:
 *         description: Invalid input or market/crop does not exist
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Agent or admin access required
 */

/**
 * @swagger
 * /api/prices/{id}:
 *   get:
 *     summary: Get a single price record
 *     description: Agents can access their own records. Admins can access all records.
 *     tags: [Prices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Price record ID
 *     responses:
 *       200:
 *         description: Price retrieved successfully
 *       400:
 *         description: Invalid price ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: You can only access your own entries
 *       404:
 *         description: Price not found
 *
 *   put:
 *     summary: Update a price record
 *     description: Agents can update their own records. Admins can update all records.
 *     tags: [Prices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Price record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - market_id
 *               - crop_id
 *               - price
 *             properties:
 *               market_id:
 *                 type: integer
 *                 example: 1
 *               crop_id:
 *                 type: integer
 *                 example: 1
 *               price:
 *                 type: number
 *                 format: double
 *                 exclusiveMinimum: 0
 *                 example: 2500.50
 *     responses:
 *       200:
 *         description: Price updated successfully
 *       400:
 *         description: Invalid input or price ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: You can only edit your own entries
 *       404:
 *         description: Price not found
 *
 *   delete:
 *     summary: Delete a price record
 *     description: Agents can delete their own records. Admins can delete all records.
 *     tags: [Prices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Price record ID
 *     responses:
 *       200:
 *         description: Price deleted successfully
 *       400:
 *         description: Invalid price ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: You can only delete your own entries
 *       404:
 *         description: Price not found
 */

// Public
router.get('/', validate(listQuery, 'query'), controller.list);
router.get('/history', validate(historyQuery, 'query'), controller.history);

// Agent and admin (static paths before /:id)
router.get('/mine', ...staff, validate(pageQuery, 'query'), controller.mine);
router.post('/', ...staff, validate(priceBody), controller.create);
router.get('/:id', ...staff, controller.getOne);
router.put('/:id', ...staff, validate(priceBody), controller.update);
router.delete('/:id', ...staff, controller.remove);

module.exports = router;