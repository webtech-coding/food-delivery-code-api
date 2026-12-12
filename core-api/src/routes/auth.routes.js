const router = require('express').Router();
const validate = require('../middlewares/validate');
const authController = require('../controllers/auth.controller');
const { registerCustomerSchema, registerRiderSchema, signInSchema } = require('../validations/auth.validation');
const AuthMiddleware = require('./../middlewares/auth.middleware');

// POST /api/v1/auth/register/customer
router.post('/register/customer', validate(registerCustomerSchema), authController.registerCustomer);

// POST /api/v1/auth/register/rider
router.post('/register/rider', validate(registerRiderSchema), authController.registerRider);

// POST /api/v1/auth/signin
router.post(
    '/signin',
    validate(signInSchema),
    AuthMiddleware.verifyCredentials,
    authController.signInUser
)


module.exports = router;
