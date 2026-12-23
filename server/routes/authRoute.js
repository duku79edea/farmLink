const express = require('express');
const validate = require('../middlewares/validation_handler');
const { loginSchema } = require('../validators/authSchema');
const controller = require('../controllers/authController');

const router = express.Router();

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login a FarmLink user
 *     description: Authenticates a user using their phone number and password.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *               - password
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "+211912345678"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "Password123"
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: JWT authentication token
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     name:
 *                       type: string
 *                     role:
 *                       type: string
 *                       enum: [admin, agent]
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Incorrect phone or password, or inactive account
 */
router.post('/login', validate(loginSchema), controller.login);

module.exports = router;