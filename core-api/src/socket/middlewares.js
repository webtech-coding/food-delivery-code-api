const ERROR_CODES = require('./../constants/errorCodes');
const TokenService = require('./../services/token.service');
const { socketError } = require('./socketError');
const logger = require('./../utils/logger');
const {getRestaurantRoom, getUserRoom} = require('./rooms');

const { ROLES} = require('../constants/roles');
const Restaurant = require('../database/models/Restaurant.model');

const authenticateSocket =(socket, next)=>{
    const token = socket.request.cookies?.accessToken || socket.handshake?.auth?.token;
    if(!token)return socketError(ERROR_CODES.AUTH_REQUIRED, next)

    let payload;
    try {
        payload = TokenService.verifyToken(token);
    } catch (error) {
        const errCode = error.name === "TokenExpiredError" ? ERROR_CODES.TOKEN_EXPIRED : ERROR_CODES.TOKEN_INVALID
        return socketError(errCode, next)
    }

    socket.data.user = {id:payload.sub, role:payload.role};
    next();
}

const joinRooms =async (socket, next)=>{
    const {id, role} = socket.data.user;

    try {
        socket.join(getUserRoom(id));
        logger.info(`User with ID ${id} joined room`);

        if(role === ROLES.RESTAURANT_OWNER){
            const restaurant = await Restaurant.findOne({owner:id}).select('_id')
            socket.join(getRestaurantRoom(restaurant._id));
            logger.info(`Restaurant ${restaurant._id} with the owner ID ${id} joined room`);
        }
        next()
    } catch (error) {
        logger.error('Filed to join the room');
        return socketError(ERROR_CODES.INTERNAL_ERROR, next);
    }
}

module.exports = {joinRooms, authenticateSocket}