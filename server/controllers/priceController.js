const priceModel = require('../models/priceModel');
const { parseId } = require('../utils/parseId');
const LIMIT = 20;

const canModify = (user, price) => user.role === 'admin' || Number(price.user_id) === Number(user.id);

const list = async (req, res, next) => {
    try {
        const { town = null, crop = null, page } = req.validated.query;
        const { rows, total } = await priceModel.findLatest({
            townId: town,
            cropId: crop,
            limit: LIMIT,
            offset: (page - 1) * LIMIT,
        });
        res.json({
            data: rows,
            page,
            total
        });
    } catch (err) {
        next(err);
    }
};

const history = async (req, res, next) => {
    try {
        const { crop, market = null, page } = req.validated.query;
        const { rows, total } = await priceModel.findHistory({
            cropId: crop,
            marketId: market,
            limit: LIMIT,
            offset: (page - 1) * LIMIT,
        });
        res.json({
            data: rows,
            page,
            total
        });
    } catch (err) {
        next(err);
    }
};

const mine = async (req, res, next) => {
    try {
        const { page } = req.validated.query;
        const userId = req.user.role === 'admin' ? null : req.user.id;
        const { rows, total } = await priceModel.findMine({
            userId,
            limit: LIMIT,
            offset: (page - 1) * LIMIT,
        });
        res.json({
            data: rows,
            page,
            total
        });
    } catch (err) {
        next(err);
    }
};

const getOne = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                error: 'Invalid id'
            });
        }
        const price = await priceModel.findById(id);
        if (!price) {
            return res.status(404).json({
                error: 'Price not found'
            });
        }
        if (!canModify(req.user, price)) {
            return res.status(403).json({
                error: 'You can only access your own entries'
            });
        }
        res.json({
            data: price
        });
    } catch (err) {
        next(err);
    }
};

const create = async (req, res, next) => {
    try {
        const { market_id, crop_id, price } = req.validated.body;
        const created = await priceModel.createPrice({
            market_id,
            crop_id,
            price,
            user_id: req.user.id,
        });
        res.status(201).json({
            data: created
        });

    } catch (err) {
        next(err);
    }
};

const update = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                error: 'Invalid id'
            });
        }
        const existing = await priceModel.findById(id);
        if (!existing) {
            return res.status(404).json({
                error: 'Price not found'
            });
        }
        if (!canModify(req.user, existing)) {
            return res.status(403).json({
                error: 'You can only edit your own entries'
            });
        }
        const updated = await priceModel.updatePrice(id, req.validated.body);
        if(!updated) {
            return res.status(404).json({
                error: 'Price not found'
            });
        }
        res.json({
            data: updated
        });

    } catch (err) {
        next(err);
    }
};
const remove = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                error: 'Invalid id'
            });
        }
        const existing = await priceModel.findById(id);
        if (!existing) {
            return res.status(404).json({
                error: 'Price not found'
            });
        }
        if (!canModify(req.user, existing)) {
            return res.status(403).json({
                error: 'You can only delete your own entries'
            });
        }
        const deleted = await priceModel.deletePrice(id);
        if(!deleted) {
            return res.status(404).json({
                error: 'Price not found'
            });
        }
        res.json({
            message: 'Price deleted'
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    list,
    create,
    remove,
    update,
    getOne,
    mine,
    history
};
