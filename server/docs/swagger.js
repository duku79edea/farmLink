const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'FarmLink API',
            version: '1.0.0',
            description: 'API documentation for FarmLink, a platform that helps farmers in South Sudan access crop prices and agricultural advice.'
        },
        servers: [
            {
                url: '/',
                description: 'Current server'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter your JWT token obtained from the login endpoint.'
                }
            }
        },
        tags: [
            { name: 'Health', description: 'API health status' },
            { name: 'Authentication', description: 'User authentication' },
            { name: 'Crops', description: 'Crop management' },
            { name: 'Towns', description: 'Town management' },
            { name: 'Markets', description: 'Market management' },
            { name: 'Prices', description: 'Crop price management' },
            { name: 'Advice', description: 'Agricultural advice management' },
            { name: 'Users', description: 'User management' }
        ]
    },
    apis: ['./app.js', './routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;