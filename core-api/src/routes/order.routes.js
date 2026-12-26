const router = require('express').Router();
const AuthMiddleware = require('./../middlewares/auth.middleware');
const {ROLES} = require('./../constants/roles');
const validate = require('./../middlewares/validate');
const {placeOrderSchema} = require('./../validations/order.validation');
const OrderCotroller = require('./../controllers/order.controller');

router.post('/',
    AuthMiddleware.verifyUser,
    AuthMiddleware.authorizeRole(ROLES.CUSTOMER),
    validate(placeOrderSchema),
    OrderCotroller.createOrder
)


module.exports = router;