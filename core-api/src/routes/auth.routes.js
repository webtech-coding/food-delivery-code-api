const router = require('express').Router();
const validate = require('../middlewares/validate');
const AuthController = require('../controllers/auth.controller');
const { registerCustomerSchema, registerRiderSchema, signInSchema } = require('../validations/auth.validation');
const AuthMiddleware = require('./../middlewares/auth.middleware');

// POST /api/v1/auth/register/customer
router.post('/register/customer', validate(registerCustomerSchema), AuthController.registerCustomer);

// POST /api/v1/auth/register/rider
router.post('/register/rider', validate(registerRiderSchema), AuthController.registerRider);

// POST /api/v1/auth/signin
router.post(
    '/signin',
    validate(signInSchema),
    AuthMiddleware.verifyCredentials,
    AuthController.signInUser
)

router.post(
    '/signout',
    AuthMiddleware.verifyRefreshToken,
    AuthController.signOutUser
)

router.post(
    '/signout-all',
    AuthMiddleware.verifyUser,
    AuthController.signOutAll
)


module.exports = router;
