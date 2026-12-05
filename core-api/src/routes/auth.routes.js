const router = require('express').Router();
const validate = require('../middlewares/validate');
const authController = require('../controllers/auth.controller');
const { registerCustomerSchema, registerRiderSchema } = require('../validations/auth.validation');

// POST /api/v1/auth/register/customer
router.post('/register/customer', validate(registerCustomerSchema), authController.registerCustomer);

// POST /api/v1/auth/register/rider
router.post('/register/rider', validate(registerRiderSchema), authController.registerRider);

module.exports = router;
