const notFound = (req, res, next) => {
    res.status(404).json({
        status: "ERROR",
        message: `Route not found: ${req.method} ${req.originalUrl} is not found`
    });
}
module.exports = notFound;