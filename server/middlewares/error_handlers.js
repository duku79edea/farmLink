function errorHandler(err, req, res, next) {
    console.log("Application Error: ", err);

    if(res.headersSent){
        return next(err);
    }
    if(err.type === 'entity.parse.failed'){
        return res.status(400).json({
            error: "Invalid JSON format"
        });
    }
    if (err.code === '23503') {
        return res.status(400).json({
            error: 'Market or crop does not exist'
        });
    }
    if (err.code === '23505') {
        return res.status(400).json({
            error: 'That value already exists'
        });
    }
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        status: "ERROR",
        message: statusCode < 500 ? err.message : "Internal Server Error",
    });
}
module.exports = errorHandler;