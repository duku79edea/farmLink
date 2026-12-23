const marketModel = require('../models/marketModel');
const { parseId } = require('../utils/parseId');

const listMarket = async (req, res, next) => {
    try{
        const markets = await marketModel.findAll();
        res.status(200).json({
            data: markets
        });
    }catch(err){
        next(err);
    }
}

const createMarket = async (req, res, next) => {
    try{
        const market = await marketModel.createMarket(req.validated.body);
        res.status(201).json({
            message: 'Market is created successfully!',
            data: market
        });
    }catch(err){
        next(err);
    }
}

const updateMarket = async (req, res, next) => {
    try{
        const id = parseId(req.params.id);
        if(!id){
            return res.status(400).json({
                message: 'Invalid market id'
            });
        }
        const market = await marketModel.updateMarket(id, req.validated.body);
        if(!market){
            return res.status(404).json({
                message: 'Market not found'
            });
        }
        res.status(200).json({
            message: 'Market is updated successfully',
            data: market
        });
    }catch(err){
        next(err);
    }
}

module.exports = {
    listMarket,
    createMarket,
    updateMarket
}