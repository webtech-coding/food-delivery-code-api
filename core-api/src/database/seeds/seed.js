// Seeds restaurants and their menus from ./data/restaurants.js.
//
//   npm run seed             upsert: create missing, update changed, remove items
//                            no longer in the data file. Safe to run repeatedly,
//                            and existing ids stay the same.
//   npm run seed -- --fresh  delete all restaurants + menu items first.
//
// Only the restaurants and menuitems collections are touched; users and
// tokens are never affected.
require('../../config/env'); // must stay first
const mongoose = require('mongoose');
const initDatabase = require('../init');
const logger = require('../../utils/logger');
const Restaurant = require('../models/Restaurant.model');
const MenuItem = require('../models/MenuItem.model');
const restaurants = require('./data/restaurants');

const seedRestaurant = async ({ menu, ...restaurantData }) => {
    // runValidators: updates skip schema validation by default
    const restaurant = await Restaurant.findOneAndUpdate(
        { slug: restaurantData.slug },
        { $set: restaurantData },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );

    const names = [];
    for (const [category, items] of Object.entries(menu)) {
        for (const [index, item] of items.entries()) {
            names.push(item.name);
            await MenuItem.findOneAndUpdate(
                // `restaurant` comes from the filter on insert (it's immutable, so not in $set)
                { restaurant: restaurant._id, name: item.name },
                { $set: { isAvailable: true, ...item, category, sortOrder: index + 1 } },
                { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
            );
        }
    }

    // Items removed from the data file are removed from the database too
    const { deletedCount } = await MenuItem.deleteMany({ restaurant: restaurant._id, name: { $nin: names } });

    logger.info({ slug: restaurant.slug, items: names.length, removed: deletedCount }, 'Seeded restaurant');
};

const run = async () => {
    if (process.env.NODE_ENV === 'prod') {
        throw new Error('Refusing to seed: NODE_ENV is prod');
    }

    await initDatabase();
    // Make sure unique indexes exist before upserting, so duplicates are impossible
    await Promise.all([Restaurant.init(), MenuItem.init()]);

    if (process.argv.includes('--fresh')) {
        await MenuItem.deleteMany({});
        await Restaurant.deleteMany({});
        logger.warn('--fresh: deleted all restaurants and menu items');
    }

    for (const data of restaurants) {
        await seedRestaurant(data);
    }

    const [restaurantCount, itemCount] = await Promise.all([
        Restaurant.countDocuments(),
        MenuItem.countDocuments(),
    ]);
    logger.info({ restaurants: restaurantCount, menuItems: itemCount }, 'Seed complete');
};

run()
    .catch((err) => {
        logger.error({ err }, 'Seed failed');
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
