const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validation_handler');
const { createTownSchema, updateTownSchema } = require('../validators/townSchema');
const controller = require('../controllers/townController');
const express = require('express');

const router = express.Router();

/**
 * @swagger
 * /api/towns:
 *   get:
 *     summary: Get all towns
 *     tags: [Towns]
 *     responses:
 *       200:
 *         description: List of all towns
 */

/**
 * @swagger
 * /api/towns:
 *   post:
 *     summary: Create a town
 *     tags: [Towns]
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
 *               - state
 *             properties:
 *               name:
 *                 type: string
 *                 example: Juba
 *               state:
 *                 type: string
 *                 example: Central Equatoria
 *     responses:
 *       201:
 *         description: Town created successfully
 *       400:
 *         description: Invalid input or town already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */

/**
 * @swagger
 * /api/towns/{id}:
 *   put:
 *     summary: Update a town
 *     tags: [Towns]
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
 *                 example: Juba
 *               state:
 *                 type: string
 *                 example: Central Equatoria
 *     responses:
 *       200:
 *         description: Town updated successfully
 *       400:
 *         description: Invalid input or town ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: Town not found
 */

router.get('/', controller.listTown);
router.post('/', auth, requireRole('admin'), validate(createTownSchema), controller.createTown);
router.put('/:id', auth, requireRole('admin'), validate(updateTownSchema), controller.updateTown);

module.exports = router;