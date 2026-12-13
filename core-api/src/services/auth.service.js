const User = require('../database/models/User.model');
const RiderProfile = require('../database/models/RiderProfile.model');
const TokenService = require('./token.service');
const RefreshToken = require('./../database/models/RefreshToken.model');
const { ROLES } = require('../constants/roles');
const logger = require('../utils/logger');
const ApiError  = require('./../utils/ApiError');
const ERROR_CODES = require('../utils/errorCodes');
const TOKEN_REVEOKE_REASONS = require('./../constants/tokenRevokeReasons');

const registerCustomer = async ({ name, email, phone, password }) => {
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
        throw new ApiError(403, 'Your account has been disabled', { code: ERROR_CODES.ACCOUNT_DISABLED });
    }
    
    const accessToken = TokenService.generateAccessToken(user);
    const {rawToken, expiresAt} = await TokenService.generateRefreshToken(user, meta)

    return {accessToken, refreshToken:rawToken, refreshTokenTTL:expiresAt }
}

const signOutUser = async (rawToken)=>{
    const token = await RefreshToken.findByRawToken(rawToken);
    if(!token)return //token migh have been deleted automatically

    await RefreshToken.revokeFamily(token.family, TOKEN_REVEOKE_REASONS.LOGOUT);
    await RiderProfile.updateOne({user:token.user}, {isOnline:false})
}

const signOutAll = async (userId)=>{
    await RefreshToken.revokeAllForUser(userId);
    await RiderProfile.updateOne({user:userId}, {isOnline:false});
}

module.exports = { registerCustomer, registerRider, signInUser, signOutUser, signOutAll};
