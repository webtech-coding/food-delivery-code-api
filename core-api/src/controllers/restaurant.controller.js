const RestaurantService = require('../services/restaurant.service');

// GET /api/v1/restaurant/me  (RESTAURANT_OWNER)
const getMyRestaurants = async (req, res) => {
    const restaurants = await RestaurantService.getOwnerRestaurants(req.user.id);
    res.status(200).json({ success: true, data: { restaurants } });
};

// GET /api/v1/restaurant  (public)
const listRestaurants = async (_req, res) => {
    const restaurants = await RestaurantService.listRestaurants();
    res.status(200).json({ success: true, data: { restaurants } });
};

// GET /api/v1/restaurant/:slug  (public)
const getRestaurant = async (req, res) => {
    const { restaurant, menu } = await RestaurantService.getRestaurantBySlug(req.params.slug);
    res.status(200).json({ success: true, data: { restaurant, menu } });
};

module.exports = { getMyRestaurants, listRestaurants, getRestaurant };
