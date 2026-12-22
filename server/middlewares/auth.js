const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const auth = async (req, res, next) => {
    try {
        const [scheme, token] = (req.headers.authorization || '').split(' ');
        if (scheme !== 'Bearer' || !token) {
            return res.status(401).json({
                error: 'Please log in'
            });
        }

        let payload;
        try {
            payload = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
            return res.status(401).json({
                error: 'Session expired, please log in again'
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