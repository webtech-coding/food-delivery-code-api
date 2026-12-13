const router = require('express').Router();
const AuthMiddleware = require('../middlewares/auth.middleware');
const UserController = require('./../controllers/user.controller');

router.get('/me', AuthMiddleware.verifyUser, UserController.getUser)

module.exports = router