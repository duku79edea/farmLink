const cropModel = require('../models/cropModel');
const { parseId } = require('../utils/parseId');

const listCrops = async (req, res, next) => {
    try{
        const crops = await cropModel.findAll();
        res.json({
            data: crops
        });
    }catch(err){
        next(err);
    }
}

const getOneCrop = async (req, res, next) => {
    try{
        const id = parseId(req.params.id);
        if(!id){
            return res.status(404).json({
                message: 'Invalid crop id'
            });
        }
        const crop = await cropModel.findById(id);
        if(!crop){
            return res.status(404).json({
                message: 'Crop not found'
            });
        }
        res.json({
            data: crop
        });
    }catch(err){
        next(err);
    }
}

const createCrop = async (req, res, next) => {
    try{
        const crop = await cropModel.createCrop(req.validated.body);
        if(!crop){
            return res.status(404).json({
                message: 'Crop not found'
            });
        }
        res.json({
            message: 'Crop created successfully',
            data: crop
        });
    }catch(err){
        next(err);
    }
}

const updateCrop = async (req, res, next) => {
    try{
        const id = parseId(req.params.id);
        if(!id){
            return res.status(404).json({
                message: 'Invalid crop id'
            });
        }
        const crop = await cropModel.updateCrop(id, req.validated.body);
        if(!crop){
            return res.status(404).json({
                message: 'Crop not found'
            });
        }
        res.json({
            message: 'Crop updated successfully',
            data: crop
        });

    }catch(err){
        next(err);
    }
}

module.exports = {
    listCrops,
    getOneCrop,
    createCrop,
    updateCrop
}