const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');

const listUsers = async (req, res, next) => {
    try {
        const users = await userModel.findAll();
        res.json({
            users: users
        });
    } catch (err) {
        next(err);
    }
}

const createUser = async (req, res, next) => {
    try {
        const { name, phone, password, role } = req.validated.body;
        const password_hash = await bcrypt.hash(password, 10)

        const user = await userModel.createUser({ name, phone, password_hash, role });
        res.status(201).json({
            message: 'User created',
            data: user
        });
    } catch (err) {
        next(err);
    }
}

const setUserActive = async (req, res, next) => {
    try {
        const { id } = req.validated.params;
        const { is_active } = req.validated.body;

        if (req.user && Number(id) === Number(req.user.id) && is_active === false) {
            return res.status(400).json({
                error: 'You cannot disable your own account'
            });
        }

        const user = await userModel.setActive(id, is_active);
        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            });
        }
        res.json({
            message: is_active ? 'User enabled' : 'User disabled',
            data: user
        });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    listUsers,
    createUser,
    setUserActive
};