const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validation_handler');
const { createCropSchema, updateCropSchema } = require('../validators/cropSchema');
const controller = require('../controllers/cropController');
const express = require('express');

const router = express.Router();

/**
 * @swagger
 * /api/crops:
 *   get:
 *     summary: Get all crops
 *     tags: [Crops]
 *     responses:
 *       200:
 *         description: List of all crops
 */

/**
 * @swagger
 * /api/crops/{id}:
 *   get:
 *     summary: Get a crop by ID
 *     tags: [Crops]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Crop found
 *       400:
 *         description: Invalid crop ID
 *       404:
 *         description: Crop not found
 */

/**
 * @swagger
 * /api/crops:
 *   post:
 *     summary: Create a crop
 *     tags: [Crops]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - unit
 *             properties:
 *               name:
 *                 type: string
 *                 example: Maize
 *               unit:
 *                 type: string
 *                 example: kg
 *     responses:
 *       201:
 *         description: Crop created successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */

/**
 * @swagger
 * /api/crops/{id}:
 *   put:
 *     summary: Update a crop
 *     tags: [Crops]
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
 *               name:
 *                 type: string
 *                 example: Maize
 *               unit:
 *                 type: string
 *                 example: kg
 *     responses:
 *       200:
 *         description: Crop updated successfully
 *       400:
 *         description: Invalid input or crop ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: Crop not found
 */

router.get('/', controller.listCrops);
router.get('/:id', controller.getOneCrop);
router.post('/', auth, requireRole('admin'), validate(createCropSchema), controller.createCrop);
router.put('/:id', auth, requireRole('admin'), validate(updateCropSchema), controller.updateCrop);

module.exports = router;