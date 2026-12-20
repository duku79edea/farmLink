const validate = function(schema, source = "body") {
    return function(req, res, next) {
        const dataToValidate = req[source] || {}
        const { value, error } = schema.validate(dataToValidate, {
            abortEarly: true,
            stripUnknown: true,
        })
        if (error) {
            return res.status(400).json({
              error: error.details[0].message,
            })
        }
        req.validated = {
            ...( req.validated || {} ),
            [source]: value
        }
        next()
    }
}

module.exports = validate;
