const townModel = require('../models/townModel');
const { parseId } = require('../utils/parseId');

const listTown = async (req, res, next) => {
    try{
        const list = await townModel.findAll();
        res.json({
            data: list
        });
    }catch(err){
        next(err);
    }
}

const createTown = async (req, res, next) => {
    try{
        const town = await townModel.createTown(req.validated.body);
        res.status(201).json({
            message: 'Town is created successfully!',
            data: town
        });
    }catch(err){
        next(err);
    }
}

const updateTown = async (req, res, next) => {
    try{
        const id = parseId(req.params.id);
        if(!id){
            return res.status(400).json({
                message: 'Invalid town id'
            });
        }
        const town  = await townModel.updateTown(id, req.validated.body);
        if(!town){
            return res.status(404).json({
                message: 'Town not found'
            });
        }
        res.status(200).json({
            message: 'Town is updated successfully!',
            data: town
        });
    }catch(err){
        next(err);
    }
}

module.exports = {
    listTown,
    createTown,
    updateTown
};
