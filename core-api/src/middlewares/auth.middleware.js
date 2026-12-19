const User = require('./../database/models/User.model');
const ApiError = require('./../utils/ApiError');
const logger = require('./../utils/logger');
const TokenService = require('./../services/token.service');

const verifyCredentials = async (req, _, next)=>{
    const {email, password} = req.body;
    const user = await User.findOne({email}).select('+password')
    const isUserMatch = user && await user.comparePassword(password)
    // if no user found, throw 401 error
    if(!isUserMatch){
        logger.warn({email}, 'Failed to login user', 'Email and password did not match')
        throw ApiError.unAuthorized()
    }
    req.user = user;
    next();
}

const verifyUser = (req, _, next)=>{
    let accessToken = req.cookies?.accessToken
    if(!accessToken){
        accessToken = req.get('Authorization')?.replace('Bearer ','');
    }

    if(!accessToken)throw ApiError.authRequired();
    try {
        const tokenPayload = TokenService.verifyToken(accessToken);
        req.user = {id:tokenPayload.sub, role: tokenPayload.role}
    } catch (error) {
        if(error.name ==='TokenExpiredError') throw ApiError.tokenExpired()
        throw ApiError.tokenInvalid();
    }
    next();
}

const validateRefreshToken =(req, _, next)=>{
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken
    
    if(!refreshToken)throw ApiError.authRequired();
    req.refreshToken = refreshToken;
    next()
}

const authorizeRole = (role)=>(req, _res, next)=>{
    
    const { role: assingedRole} = req.user
    if(role !== assingedRole){
        throw ApiError.forbidden();
    } 

    next();
}

module.exports = {verifyCredentials, verifyUser, validateRefreshToken, authorizeRole}
