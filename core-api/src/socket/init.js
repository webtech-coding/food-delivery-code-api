const {Server} =  require('socket.io');
const cookieParser = require('cookie-parser');
const ERROR_CODES = require('./../constants/errorCodes');
const TokenService = require('./../services/token.service');
const {socketError} = require('./socketError');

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

    //join group
}

const initSocket =(httpServer)=>{
    const io = new Server(httpServer, {
        path:'/api/socket.io',
        transports:['websocket'],
        maxHttpBufferSize:50_000
    })

    // parse the cookie that is received with socket
    io.engine.use(cookieParser());
    io.use(authenticateSocket);
}

module.exports = {initSocket};