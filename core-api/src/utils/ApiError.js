// An error we throw on purpose, carrying the HTTP status to send.
// Anything that is NOT an ApiError is treated as an unexpected bug (500).
//
//   throw new ApiError(409, 'Email is already registered');
//   throw ApiError.badRequest('Validation failed', details);
class ApiError extends Error {
    constructor(statusCode, message, details) {
        super(message);
        this.name = 'ApiError';
        this.statusCode = statusCode;
        this.details = details;
    }

    static badRequest(message = 'Bad request', details) {
        return new ApiError(400, message, details);
    }

    static conflict(message = 'Conflict', details) {
        return new ApiError(409, message, details);
    }

    static notFound(message = 'Not found') {
        return new ApiError(404, message);
    }

    static unAuthorized(message = 'Unauthorized user', details){
        return new ApiError(401, message, details)
    }
}

module.exports = ApiError;
