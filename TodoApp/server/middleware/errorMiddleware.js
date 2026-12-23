
const errorHandler = (err, req, res, next) => {
    console.error(err);

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || 'Internal Server Error';

    if (err.type === 'entity.parse.failed') {
        statusCode = 400;
        message = 'Invalid JSON request body';
    }

    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(error => error.message)
            .join(', ');
    }

    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid data provided';
    }

    if (err.code === 11000) {
        statusCode = 400;
        message = 'Duplicate value is not allowed';
    }

    if (statusCode >= 500) {
        statusCode = 500;
        message = 'Internal Server Error';
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorHandler;
