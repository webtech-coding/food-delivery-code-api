const User = require('../database/models/User.model');
const RiderProfile = require('../database/models/RiderProfile.model');
const TokenService = require('./token.service');
const { ROLES } = require('../constants/roles');
const logger = require('../utils/logger');
const ApiError  = require('./../utils/ApiError');

// Business logic only — no req/res here, so the same functions can be
// reused later (e.g. from a seed script or an admin tool).

const registerCustomer = async ({ name, email, phone, password }) => {
    // Fields are picked one by one (never `...input`) and the role is set here,
    // so a client can't smuggle in "role" or "isActive".
    const user = await User.create({ name, email, phone, password, role: ROLES.CUSTOMER });
    return { user };
};

const registerRider = async ({ name, email, phone, password, vehicleType, vehicleNumber }) => {
    const user = await User.create({ name, email, phone, password, role: ROLES.RIDER });

    try {
        const riderProfile = await RiderProfile.create({ user: user._id, vehicleType, vehicleNumber });
        return { user, riderProfile };
    } catch (err) {
        await User.deleteOne({ _id: user._id }).catch((cleanupErr) => {
            logger.error({ err: cleanupErr, userId: user._id }, 'Failed to roll back rider user');
        });
        throw err;
    }
};

const signInUser = async (user, meta={})=>{
    if(!user.isActive) {
        throw new ApiError(403, 'Your account has been disabled');
    }
    
    const accessToken = TokenService.generateAccessToken(user);
    const {rawToken, expiresAt} = await TokenService.generateRefreshToken(user, meta)

    return {accessToken, refreshToken:rawToken, refreshTokenTTL:expiresAt }
}

module.exports = { registerCustomer, registerRider, signInUser };
