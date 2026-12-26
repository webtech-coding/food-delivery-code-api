const OrderService = require('./../services/order.service');

// POST /api/v1/order  (CUSTOMER)
const createOrder = async (req, res) => {
    const { order } = await OrderService.createOrder(req.body, req.user);
    req.log.info({ orderId: order.id, restaurantId: req.body.restaurantId }, 'Order placed');
    res.status(201).json({ success: true, data: { order } });
};

module.exports = { createOrder };
