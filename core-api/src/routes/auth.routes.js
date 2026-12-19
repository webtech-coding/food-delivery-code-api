const router = require('express').Router();
const validate = require('../middlewares/validate');
const AuthController = require('../controllers/auth.controller');
const { registerCustomerSchema, registerRiderSchema, signInSchema, registerRestaurantOwnerSchema } = require('../validations/auth.validation');
const AuthMiddleware = require('./../middlewares/auth.middleware');

// POST /api/v1/auth/register/customer
router.post('/register/customer', validate(registerCustomerSchema), AuthController.registerCustomer);

// POST /api/v1/auth/register/rider
router.post('/register/rider', validate(registerRiderSchema), AuthController.registerRider);

// POST /api/v1/auth/register/restaurant_owner
router.post('/register/restaurant_owner', validate(registerRestaurantOwnerSchema), AuthController.registerRestaurantOwner)

// POST /api/v1/auth/signin
router.post(
    '/signin',
    validate(signInSchema),
    AuthMiddleware.verifyCredentials,
    AuthController.signInUser
)

router.post(
    '/signout',
    AuthMiddleware.validateRefreshToken,
    AuthController.signOutUser
)

router.post(
    '/signout-all',
    AuthMiddleware.verifyUser,
    AuthController.signOutAll
)

// POST /api/v1/auth/refresh
// Token from the cookie (web) or body { refreshToken } (mobile). Validity,
// rotation and reuse detection happen in AuthService.refreshSession.
router.post(
    '/refresh',
    AuthMiddleware.validateRefreshToken,
    AuthController.renewSession
)


module.exports = router;
