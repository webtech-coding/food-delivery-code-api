const router = require('express').Router();
const AuthMiddleware = require('./../middlewares/auth.middleware');

router.get('/me', AuthMiddleware.verifyUser)

module.exports = router