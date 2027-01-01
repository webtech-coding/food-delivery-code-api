const Restaurant = require('../database/models/Restaurant.model');
const MenuItem = require('../database/models/MenuItem.model');
const ApiError = require('../utils/ApiError');

// Restaurants owned by this user (an owner may have several)
const getOwnerRestaurants = (ownerId) => {
    return Restaurant.find({ owner: ownerId }).sort({ createdAt: -1 });
};

// Public list for customers: open restaurants first, then by name.
// The owner id is internal and left out, as on the restaurant page.
const listRestaurants = () => {
    return Restaurant.find({isOpen:1}).select('-owner').sort({ isOpen: -1, name: 1 });
};

// Public restaurant page: the restaurant plus its menu grouped by category.
// Unavailable items are included so the app can show them as sold out.
const getRestaurantBySlug = async (slug) => {
    const restaurant = await Restaurant.findOne({ slug: slug.toLowerCase() }).select('-owner');
    if (!restaurant) throw ApiError.notFound('Restaurant not found');

    const items = await MenuItem.find({ restaurant: restaurant._id })
        .select('-restaurant -createdAt -updatedAt')
        .sort({ category: 1, sortOrder: 1 });

    const menu = [];
    for (const item of items) {
        const last = menu[menu.length - 1];
        if (last && last.category === item.category) last.items.push(item);
        else menu.push({ category: item.category, items: [item] });
    }

    return { restaurant, menu };
};

const markRestaurantOpen =async (owner)=>{
    await Restaurant.findOneAndUpdate({owner:owner._id.toString()}, {$set:{isOpen:true}});
    return true;
}

module.exports = { getOwnerRestaurants, listRestaurants, getRestaurantBySlug, markRestaurantOpen };
