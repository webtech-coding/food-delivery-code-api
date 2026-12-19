const AuthService = require('../services/auth.service');
const { setAuthCookies, clearAuthCookies } = require('../utils/authCookies');
const ERROR_CODES = require('../constants/errorCodes');

const registerCustomer = async (req, res) => {
    const { user } = await AuthService.registerCustomer(req.body);
    res.status(201).json({ success: true, data: { user } });
};

const registerRider = async (req, res) => {
    const { user, riderProfile } = await AuthService.registerRider(req.body);
    res.status(201).json({ success: true, data: { user, riderProfile } });
};

const registerRestaurantOwner = async (req, res)=>{
    const {owner} = await AuthService.registerRestaurantOwner(req.body);
    res.status(201).json({success:true, data:{user:owner}})
}

const signInUser = async (req, res)=>{
    const user = req.user
    const userAgent = req.get('user-agent')
    const ip = req.ip;
    const { accessToken, refreshToken, refreshTokenTTL } = await AuthService.signInUser(user, {userAgent, ip});

    setAuthCookies(res, { accessToken, refreshToken, refreshTokenExpiresAt: refreshTokenTTL });
    res.status(200).json({success:true, data:{user, accessToken, refreshToken, refreshTokenTTL}})
}

const signOutUser = async (req, res)=>{
    await AuthService.signOutUser(req.refreshToken)
    clearAuthCookies(res);
    res.status(200).json({success:true, message:'User signed out'});
}

const signOutAll = async (req, res)=>{
    await AuthService.signOutAll(req.user.id);
    clearAuthCookies(res);
    res.status(200).json({success:true, message:'User signed out of all devices'});
}

// POST /auth/refresh
const renewSession = async (req, res)=>{
    try {
        const { user, accessToken, refreshToken, refreshTokenExpiresAt } = await AuthService.refreshSession(
            req.refreshToken,
            { userAgent: req.get('user-agent'), ip: req.ip },
        );
        setAuthCookies(res, { accessToken, refreshToken, refreshTokenExpiresAt });
        // Same shape as /signin, so clients handle both the same way
        res.status(200).json({ success: true, data: { user, accessToken, refreshToken, refreshTokenTTL: refreshTokenExpiresAt } });
    } catch (err) {
        // A lost race (409) means the OTHER request already set fresh cookies — keep them.
        // Every other failure means this session is over → don't leave dead cookies behind.
        if (err.code !== ERROR_CODES.REFRESH_CONFLICT) clearAuthCookies(res);
        throw err; // errorHandler still sends the JSON error
    }
}

module.exports = { registerCustomer, registerRider, signInUser, signOutUser, signOutAll, renewSession, registerRestaurantOwner };
