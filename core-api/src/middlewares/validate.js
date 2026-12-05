const ApiError = require('../utils/ApiError');

// Validates req.body against a zod schema.
// On success, req.body is REPLACED with the parsed data: trimmed, lowercased,
// and with unknown fields (like a sneaky "role": "ADMIN") stripped out.
//
//   router.post('/register/customer', validate(registerCustomerSchema), controller.registerCustomer);
const validate = (schema) => (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
        const details = result.error.issues.map((issue) => ({
            field: issue.path.join('.') || 'body',
            message: issue.message,
        }));
        return next(ApiError.badRequest('Validation failed', details));
    }

    req.body = result.data;
    return next();
};

module.exports = validate;
