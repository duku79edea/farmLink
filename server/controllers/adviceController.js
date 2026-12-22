const adviceModel = require('../models/adviceModel');
const cropModel = require('../models/cropModel');
const { parseId } = require('../utils/parseId');

const listByCrop = async (req, res, next) => {
    try{
        const cropId = parseId(req.params.id);
        if(!cropId){
            return res.status(400).json({
                message: 'Invalid Crop Id'
            });
        }
        const crop = await cropModel.findById(cropId);
        if(!crop){
            return res.status(400).json({
                message: 'Crop not found'
            });
        }
        const advice = await adviceModel.findByCrop(cropId);
        if(!advice){
            return res.status(400).json({
                message: 'Crop advice not found'
            });
        }
        res.status(200).json({
            message: 'Crop advice found successfully',
            data: advice
        });
    }catch(err){
        next(err);
    }
}

const createAdvice = async (req, res, next) => {
    try{
        const advice = await adviceModel.createAdvice({
            ...req.validated.body,
            user_id: req.user.id
        });
        res.status(201).json({
            message: 'Advice created successfully',
            data: advice
        });
    }catch(err){
        next(err);
    }
}

const updateAdvice = async (req, res, next) => {
    try{
        const id = parseId(req.params.id);
        if(!id){
            return res.status(400).json({
                message: 'Invalid ID'
            });
        }
        const advice = await adviceModel.updateAdvice(id, req.validated.body);
        if(!advice){
            return res.status(400).json({
                message: 'Crop advice not found'
            });
        }
        res.status(200).json({
            message: 'Advice updated successfully',
            data: advice
        });
    }catch(err){
        next(err);
    }
}

const deleteAdvice = async (req, res, next) => {
    try{
        const id = parseId(req.params.id);
        if(!id){
            return res.status(400).json({
                message: 'Invalid ID'
            });
        }
        const advice = await adviceModel.deleteAdvice(id);
        if(!advice){
            return res.status(400).json({
                message: 'Crop advice not found'
            });
        }
        res.status(200).json({
            message: 'Advice deleted successfully'
        });
    }catch(err){
        next(err);
    }
}

module.exports = {
    listByCrop,
    createAdvice,
    updateAdvice,
    deleteAdvice
};