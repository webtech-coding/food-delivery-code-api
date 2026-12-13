const ERROR_CODES = require('./errorCodes');
class ApiError extends Error {
    constructor(statusCode, message, { code, details } = {}) {
        super(message);
        this.name = 'ApiError';
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
    }

    static badRequest(message = 'Bad request', details) {
        return new ApiError(400, message, {code:ERROR_CODES.VALIDATION_FAILED, details});
    }

    static conflict(message = 'Conflict', details) {
        return new ApiError(409, message, {code:ERROR_CODES.CONFLICT, details});
    }

    static notFound(message = 'Not found', details) {
        return new ApiError(404, message, {code: ERROR_CODES.NOT_FOUND, details});
    }

    static authRequired(message="Authenticatin required", details){
        return new ApiError(401, message, {code:ERROR_CODES.AUTH_REQUIRED, details});
    }

    static unAuthorized(message = 'Invalid email or password', details){
        return new ApiError(401, message, {code:ERROR_CODES.INVALID_CREDENTIALS, details})
    }

    static tokenInvalid(message="Invalid token", details){
        return new ApiError(401, message, {code:ERROR_CODES.TOKEN_INVALID, details})
    }

    static tokenExpired(message="Token expired", details){
        return new ApiError(401, message, {code:ERROR_CODES.TOKEN_EXPIRED, details});
    }

    static forbidden(message="Access forbidden", details){
        return new ApiError(403, message, {code:ERROR_CODES.FORBIDDEN, details})
    }
}

module.exports = ApiError;
