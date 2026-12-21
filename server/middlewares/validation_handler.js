const validate = function(schema, source = "body") {
    if (!schema || typeof schema.validate !== 'function') {
        throw new Error(`validate("${source}") received an undefined schema`)
    }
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
