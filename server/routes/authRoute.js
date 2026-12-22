const express = require('express');
const validate = require('../middlewares/validation_handler');
const { loginSchema } = require('../validators/authSchema');
const controller = require('../controllers/authController');

const router = express.Router();

router.post('/login', validate(loginSchema), controller.login);

module.exports = router;