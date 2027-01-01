const router = require('express').Router();
const AuthMiddleware = require('../middlewares/auth.middleware');
const RestaurantController = require('../controllers/restaurant.controller');
const {ROLES} = require('../constants/roles')


// GET /api/v1/restaurant/me — must stay above /:slug, or "me" is read as a slug
router.get(
    '/me',
    AuthMiddleware.verifyUser,
    AuthMiddleware.authorizeRole(ROLES.RESTAURANT_OWNER),
    RestaurantController.getMyRestaurants,
)

// GET /api/v1/restaurant — public list of all restaurants
router.get('/', RestaurantController.listRestaurants)


// GET /api/v1/restaurant/:slug — public
router.get('/:slug', RestaurantController.getRestaurant)


module.exports = router
