const ERROR_CODES = require('../constants/errorCodes');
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

    static authRequired(message="Authentication required", details){
        return new ApiError(401, message, {code:ERROR_CODES.AUTH_REQUIRED, details});
    }

    static unAuthorized(message = 'Invalid email or password', details){
        return new ApiError(401, message, {code:ERROR_CODES.INVALID_CREDENTIALS, details})
    }

    static sessionExpired(message = 'Session expired', details){
        return new ApiError(401, message, {code:ERROR_CODES.SESSION_EXPIRED, details})
    }

    static sessionRevoked(message = 'Session was revoked, please sign in again', details){
        return new ApiError(401, message, {code:ERROR_CODES.SESSION_REVOKED, details})
    }

    static refreshConflict(message = 'Session was refreshed by another request, retry', details){
        return new ApiError(409, message, {code:ERROR_CODES.REFRESH_CONFLICT, details})
    }

    static tokenInvalid(message="Invalid token", details){
        return new ApiError(401, message, {code:ERROR_CODES.TOKEN_INVALID, details})
    }

    static tokenExpired(message="Token expired", details){
        return new ApiError(401, message, {code:ERROR_CODES.TOKEN_EXPIRED, details});
    }

    static forbidden(message="Access denied", details){
        return new ApiError(403, message, {code:ERROR_CODES.FORBIDDEN, details})
    }

    static restaurantClosed(message="Restaurant closed. Order can't be placed", details){
        return new ApiError(400, message, { code:ERROR_CODES.RESTAURANT_CLOSED}, details)
    }
}

module.exports = ApiError;
