const ORDER_STATUS = Object.freeze({
    PLACED: 'PLACED',
    ACCEPTED: 'ACCEPTED',
    PREPARING: 'PREPARING',
    READY_FOR_PICKUP: 'READY_FOR_PICKUP',
    PICKED_UP: 'PICKED_UP',
    DELIVERED: 'DELIVERED',
    REJECTED: 'REJECTED',
    CANCELLED: 'CANCELLED',
});

const PAYMENT_METHODS = Object.freeze({
    CASH_ON_DELIVERY: 'CASH_ON_DELIVERY',
});

const PAYMENT_STATUS = Object.freeze({
    PENDING: 'PENDING',
    PAID: 'PAID',
    REFUNDED: 'REFUNDED',
});

// Limits shared by the model and the request validation
const ORDER_LIMITS = Object.freeze({
    MAX_ITEMS: 50,
    MAX_QUANTITY: 50,
});

module.exports = { ORDER_STATUS, PAYMENT_METHODS, PAYMENT_STATUS, ORDER_LIMITS };
