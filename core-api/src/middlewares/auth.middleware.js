const User = require('./../database/models/User.model');
const ApiError = require('./../utils/ApiError');
const logger = require('./../utils/logger');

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

module.exports = {verifyCredentials}