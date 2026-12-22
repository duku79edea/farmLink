const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const login = async (req, res, next) => {
    try {
        const { phone, password } = req.validated.body;
        const user = await userModel.findByPhone(phone);
        const valid = user && user.is_active && await bcrypt.compare(password, user.password_hash);

        if (!valid) {
            return res.status(401).json({
                error: 'Incorrect phone or password'
            });
        }
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                role: user.role
            }
        });
    } catch (err) {
        next(err);
    }
}

module.exports = { login };