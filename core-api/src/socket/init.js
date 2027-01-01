const {Server} =  require('socket.io');
const cookieParser = require('cookie-parser');

const { authenticateSocket, joinRooms } = require('./middlewares');

let io = null
const initSocket =(httpServer)=>{
    if(io)throw new Error('Socket io exists already');
    io = new Server(httpServer, {
        path:'/api/socket.io',
        transports:['websocket'],
        maxHttpBufferSize:50_000
    });
    io.engine.use(cookieParser());
    io.use(authenticateSocket);
    io.use(joinRooms);
}

const getIO =()=>io

module.exports = { initSocket,getIO };