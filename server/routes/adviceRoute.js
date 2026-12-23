const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validation_handler');
const { createAdviceSchema, updateAdviceSchema } = require('../validators/adviceSchema');
const controller = require('../controllers/adviceController');
const express = require('express');

const router = express.Router();

/**
 * @swagger
 * /api/advice/{id}:
 *   get:
 *     summary: Get agricultural advice for a crop
 *     description: Retrieves all advice associated with the specified crop ID.
 *     tags: [Advice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Crop ID
 *     responses:
 *       200:
 *         description: Advice retrieved successfully
 *       400:
 *         description: Invalid crop ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: Crop not found
 *
 *   put:
 *     summary: Update agricultural advice
 *     description: Updates an existing advice record using its advice ID. At least one field must be provided.
 *     tags: [Advice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Advice record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               crop_id:
 *                 type: integer
 *                 example: 1
 *               title:
 *                 type: string
 *                 example: How to grow maize
 *               body:
 *                 type: string
 *                 example: Prepare fertile soil and plant maize at the beginning of the rainy season.
 *               season:
 *                 type: string
 *                 example: Rainy season
 *     responses:
 *       200:
 *         description: Advice updated successfully
 *       400:
 *         description: Invalid ID or request data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: Advice not found
 *
 *   delete:
 *     summary: Delete agricultural advice
 *     description: Deletes an existing advice record using its advice ID.
 *     tags: [Advice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Advice record ID
 *     responses:
 *       200:
 *         description: Advice deleted successfully
 *       400:
 *         description: Invalid advice ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: Advice not found
 */

/**
 * @swagger
 * /api/advice:
 *   post:
 *     summary: Create agricultural advice
 *     description: Creates advice for a crop. The authenticated admin is associated with the submitted advice.
 *     tags: [Advice]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - crop_id
 *               - title
 *               - body
 *               - season
 *             properties:
 *               crop_id:
 *                 type: integer
 *                 example: 1
 *               title:
 *                 type: string
 *                 example: How to grow maize
 *               body:
 *                 type: string
 *                 example: Prepare fertile soil and plant maize at the beginning of the rainy season.
 *               season:
 *                 type: string
 *                 example: Rainy season
 *     responses:
 *       201:
 *         description: Advice created successfully
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */

router.use(auth, requireRole('admin'));

router.get('/:id', controller.listByCrop);
router.post('/', validate(createAdviceSchema), controller.createAdvice);
router.put('/:id', validate(updateAdviceSchema), controller.updateAdvice);
router.delete('/:id', controller.deleteAdvice);

module.exports = router;