function errorHandler(err, req, res, next) {
    console.log("Application Error: ", err);

    if(res.headersSent){
        return next(err)
    }

    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        status: "ERROR",
        message: statusCode < 500 ? err.message : "Internal Server Error",
    });
}
module.exports = errorHandler;