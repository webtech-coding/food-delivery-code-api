const authService = require('../services/auth.service');

// Controllers translate HTTP <-> service calls. By the time we get here,
// req.body has already been validated and cleaned by the validate middleware.
//
// No try/catch needed: Express 5 forwards errors from async handlers
// to the error handler automatically.

const registerCustomer = async (req, res) => {
    const { user } = await authService.registerCustomer(req.body);
    res.status(201).json({ success: true, data: { user } });
};

const registerRider = async (req, res) => {
    const { user, riderProfile } = await authService.registerRider(req.body);
    res.status(201).json({ success: true, data: { user, riderProfile } });
};

module.exports = { registerCustomer, registerRider };
