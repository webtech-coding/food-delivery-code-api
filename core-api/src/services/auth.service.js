const User = require('../database/models/User.model');
const RiderProfile = require('../database/models/RiderProfile.model');
const RiderService = require('./rider.service');
const TokenService = require('./token.service');
const RestaurantService = require('./restaurant.service');
const RefreshToken = require('./../database/models/RefreshToken.model');
const { ROLES } = require('../constants/roles');
const logger = require('../utils/logger');
const ApiError  = require('./../utils/ApiError');
const ERROR_CODES = require('../constants/errorCodes');
const TOKEN_REVOKE_REASONS = require('./../constants/tokenRevokeReasons');

// A ROTATED token replayed within this window is treated as a harmless race
// (two tabs, or a retry after a lost response), not as theft.
const REUSE_GRACE_MS = 10 * 1000;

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

const registerRestaurantOwner = async ({name, email, phone, password})=>{
    const owner = await User.create({name, email, phone, password, role:ROLES.RESTAURANT_OWNER});
    return {owner}
}

const signInUser = async (user, meta={})=>{
    if(!user.isActive) {
        throw new ApiError(403, 'Your account has been disabled', { code: ERROR_CODES.ACCOUNT_DISABLED });
    }
    
    const accessToken = TokenService.generateAccessToken(user);
    const { rawToken, expiresAt } = await TokenService.generateRefreshToken(user, meta)

    if(user.role === ROLES.RIDER){
        await RiderService.markRiderOnline(user)
    }else if(user.role === ROLES.RESTAURANT_OWNER){
        await RestaurantService.markRestaurantOpen(user)
    }
    return {accessToken, refreshToken:rawToken, refreshTokenTTL:expiresAt }
}

const signOutUser = async (rawToken)=>{
    const token = await RefreshToken.findByRawToken(rawToken);
    if(!token)return //token migh have been deleted automatically

    await RefreshToken.revokeFamily(token.family, TOKEN_REVOKE_REASONS.LOGOUT);
    await RiderProfile.updateOne({user:token.user}, {isOnline:false})
}

const signOutAll = async (userId)=>{
    await RefreshToken.revokeAllForUser(userId);
    await RiderProfile.updateOne({user:userId}, {isOnline:false});
}

// A revoked token was presented again. Always throws.
const handleRevokedToken = async (token, meta) => {
    const isRotated = token.revokedReason === TOKEN_REVOKE_REASONS.ROTATED;
    const sinceRevokedMs = Date.now() - token.revokedAt.getTime();

    // Lost a race with another refresh of the same token → let the client retry
    if (isRotated && sinceRevokedMs < REUSE_GRACE_MS) {
        throw ApiError.refreshConflict();
    }

    // An old, already-rotated token is back → someone kept a copy. We can't tell
    // the user from the attacker, so end the whole session for both.
    if (isRotated) {
        await RefreshToken.revokeFamily(token.family, TOKEN_REVOKE_REASONS.REUSE_DETECTED);
        await RiderProfile.updateOne({ user: token.user }, { isOnline: false });
        logger.warn(
            { userId: token.user, family: token.family, ip: meta.ip, userAgent: meta.userAgent },
            'Refresh token reuse detected, family revoked',
        );
    }

    // LOGOUT / LOGOUT_ALL / REUSE_DETECTED: the session was ended on purpose
    throw ApiError.sessionRevoked();
};

// POST /auth/refresh: swap a valid refresh token for a new access + refresh token.
const refreshSession = async (rawToken, meta = {}) => {
    const token = await RefreshToken.findByRawToken(rawToken);

    // Unknown (TTL-deleted, DB wiped, forged) or expired but not yet deleted —
    // the TTL monitor runs ~every 60s, so never rely on it for correctness.
    if (!token || token.expiresAt <= new Date()) {
        throw ApiError.sessionExpired();
    }

    if (token.revokedAt) {
        await handleRevokedToken(token, meta);
    }

    // The user may have been deleted or disabled since signing in
    const user = await User.findById(token.user);
    if (!user || !user.isActive) {
        await RefreshToken.revokeFamily(token.family, TOKEN_REVOKE_REASONS.LOGOUT);
        if (!user) throw ApiError.sessionRevoked('User no longer exists');
        throw new ApiError(403, 'Your account has been disabled', { code: ERROR_CODES.ACCOUNT_DISABLED });
    }

    // Rotate atomically: only ONE request can flip revokedAt from null.
    // Two concurrent refreshes with the same token both pass the checks above,
    // but only one gets a document back here.
    const claimed = await RefreshToken.findOneAndUpdate(
        { _id: token._id, revokedAt: null },
        { $set: { revokedAt: new Date(), revokedReason: TOKEN_REVOKE_REASONS.ROTATED } },
        { new: true },
    );
    if (!claimed) {
        throw ApiError.refreshConflict();
    }

    // New token in the SAME family, so reuse detection can link them
    const accessToken = TokenService.generateAccessToken(user);
    const next = await TokenService.generateRefreshToken(user, { ...meta, family: token.family });
    await RefreshToken.updateOne({ _id: claimed._id }, { replacedBy: next.id });

    return { user, accessToken, refreshToken: next.rawToken, refreshTokenExpiresAt: next.expiresAt };
};

module.exports = { registerCustomer, registerRider, signInUser, signOutUser, signOutAll, refreshSession, registerRestaurantOwner };
