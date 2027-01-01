const Order = require('./../database/models/Order.model');
const ApiError = require('./../utils/ApiError');
const Restaurant = require('./../database/models/Restaurant.model');
const MenuItem = require('./../database/models/MenuItem.model');

const {emitOrderCreated} = require('./../socket/events/order.events');

const createOrder = async (orderPayload, user) => {
    const { restaurantId, items, deliveryAddress, paymentMethod, contactPhone, note } = orderPayload;
    const { location } = deliveryAddress;

    //check if the restaurant exists
    const selectedRestaurant = await Restaurant.findById(restaurantId);
    if(!selectedRestaurant)throw ApiError.notFound();
    if(!selectedRestaurant.isOpen) throw ApiError.restaurantClosed();

    const menuItemIds = items.map(({ menuItemId }) => menuItemId);

    const menuItems = await MenuItem.find({
        _id: { $in: menuItemIds },
        restaurant: restaurantId,   // only this restaurant's dishes
    }).select('name price isAvailable');
    
    // .id is the string form of _id (always lowercase hex)
    const foundIds = new Set(menuItems.map((menuItem) => menuItem.id));
    
    const missing = items
        .map(({ menuItemId }, i) => ({ menuItemId: menuItemId.toLowerCase(), i }))
        .filter(({ menuItemId }) => !foundIds.has(menuItemId));
    
    if (missing.length > 0) {
        throw ApiError.badRequest(
            'Some menu items were not found in this restaurant',
            missing.map(({ i }) => ({
                field: `items.${i}.menuItemId`,
                message: 'menu item not found in this restaurant',
            })),
        );
    }

    const order = await Order.create({
        customer: user.id,
        restaurant: restaurantId,
        items: items.map(({ menuItemId, quantity }) => ({ menuItemId: menuItemId, quantity })),
        deliveryAddress: {
            ...deliveryAddress,
            location: location && { type: 'Point', coordinates: [location.lng, location.lat] },
        },
        payment: { method: paymentMethod },
        contactPhone,
        note,
    });
    // emit the order created event here
    emitOrderCreated(order)
    return { order };
};

module.exports = { createOrder };
