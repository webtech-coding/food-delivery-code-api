const router = require('express').Router();
const AuthMiddleware = require('../middlewares/auth.middleware');
const RiderController = require('./../controllers/rider.controller');
const {ROLES} = require('./../constants/roles')

router.get('/me', AuthMiddleware.verifyUser,  AuthMiddleware.authorizeRole(ROLES.RIDER), RiderController.getRider)

module.exports = router