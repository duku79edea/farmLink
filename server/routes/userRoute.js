const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const express = require('express');
const validate = require('../middlewares/validation_handler');
const { idParams } = require('../validators/common');
const { createUserSchema, setActiveSchema } = require('../validators/usersSchema');
const controller = require('../controllers/userController');

const router = express.Router();

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     description: Retrieves all registered users. Passwords and password hashes are never returned.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *
 *   post:
 *     summary: Create a user
 *     description: Creates a new FarmLink user. The default role is agent if no role is provided.
 *     tags: [Users]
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
 *               - phone
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Deng
 *               phone:
 *                 type: string
 *                 example: "+211912345678"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "Password123"
 *               role:
 *                 type: string
 *                 enum: [agent, admin]
 *                 default: agent
 *                 example: agent
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Invalid input or phone number already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */

/**
 * @swagger
 * /api/users/{id}:
 *   patch:
 *     summary: Activate or deactivate a user
 *     description: Changes the active status of a user. An admin cannot deactivate their own account.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - is_active
 *             properties:
 *               is_active:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: User active status updated successfully
 *       400:
 *         description: Invalid user ID or cannot deactivate your own account
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: User not found
 */

router.use(auth, requireRole('admin'));

router.get('/', controller.listUsers);
router.post('/', validate(createUserSchema), controller.createUser);
router.patch('/:id', validate(idParams, 'params'), validate(setActiveSchema), controller.setUserActive);

module.exports = router;