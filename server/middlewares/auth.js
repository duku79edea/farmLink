const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const auth = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization || '';
        const parts = authorization.trim().split(/\s+/);

        if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
            return res.status(401).json({
                error: 'Please log in'
            });
        }

        const token = parts[1];
        let payload;
        try {
            payload = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
            return res.status(401).json({
                error: 'Session expired, please log in again'
            });
        }
        if (!payload || !Number.isInteger(Number(payload.id)) || Number(payload.id) <= 0) {
            return res.status(401).json({
                error: 'Invalid authentication token'
            });
        }

        const user = await userModel.findById(payload.id);
        if (!user || !user.is_active) {
            return res.status(401).json({
                error: 'Please log in'
            });
        }

        req.user = {
            id: user.id,
            role: user.role
        };
        next();
    } catch (err) {
        next(err);
    }
}

module.exports = auth;