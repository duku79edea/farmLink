const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const express = require('express');
const validate = require('../middlewares/validation_handler');
const { idParams } = require('../validators/common');
const { createUserSchema, setActiveSchema } = require('../validators/usersSchema');
const controller = require('../controllers/userController');

const router = express.Router();
router.use(auth, requireRole('admin'));

router.get('/', controller.listUsers);
router.post('/', validate(createUserSchema), controller.createUser);
router.patch('/:id', validate(idParams, 'params'), validate(setActiveSchema), controller.setUserActive);

module.exports = router;