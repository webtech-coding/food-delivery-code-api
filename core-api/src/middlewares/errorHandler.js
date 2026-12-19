const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const ERROR_CODES = require('../constants/errorCodes');

// Unknown URL → 404 in our JSON format (instead of Express's HTML page).
const notFound = (req, _res, next) => {
    next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

// Turns known error types into an ApiError with the right status code.
const toApiError = (err) => {
    if (err instanceof ApiError) return err;

    // Malformed JSON body, e.g. {"name": "Ana",}
    if (err.type === 'entity.parse.failed') {
        return new ApiError(400, 'Request body is not valid JSON', {code:ERROR_CODES.INVALID_JSON});
    }

    // MongoDB unique index violated (email / phone already used)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || 'field';
        return ApiError.conflict(`${field} is already registered`, [
            { field, message: `${field} is already registered` },
        ]);
    }

    // Mongoose schema validation (a safety net — zod should catch these first)
    if (err instanceof mongoose.Error.ValidationError) {
        const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
        return ApiError.badRequest('Validation failed', details);
    }

    return null; // unexpected
};

// Express recognises an error handler by its 4 parameters — keep all four
// (the _ prefix tells ESLint that _next is unused on purpose).
const errorHandler = (err, req, res, _next) => {
    const apiError = toApiError(err);

    if (!apiError) {
        // A real bug: log everything, but don't leak internals to the client.
        // res.err makes pino-http attach the stack to this request's log line;
        // req.log tags this line with the same request id.
        res.err = err;
        (req.log || logger).error({ err }, 'Unhandled error');
        return res.status(500).json({
            success: false,
            error: { message: 'Something went wrong', code:ERROR_CODES.INTERNAL_ERROR },
        });
    }

    return res.status(apiError.statusCode).json({
        success: false,
        error: {
            code: apiError.code,
            message: apiError.message,
            ...(apiError.details && { details: apiError.details }),
        },
    });
};

module.exports = { notFound, errorHandler };
