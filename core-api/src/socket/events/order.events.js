const { getIO } = require('./../init');
const { getRestaurantRoom} = require('./../rooms');
const SOCKET_EVENTS = require('./../../constants/socketEvents');

const emitOrderCreated =(order)=>{
    const io= getIO();
    if(!io)throw new Error('No socket to emit event');
    io.to(getRestaurantRoom(order.restaurant)).emit(SOCKET_EVENTS, order.toJSON());
}

module.exports = { emitOrderCreated}