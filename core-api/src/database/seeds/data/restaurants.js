// Seed data: plain data only, no logic.
// - Prices and fees are integers in minor units (25000 = Rs 250.00).
// - location.coordinates are [longitude, latitude].
// - Menu items are matched by name when re-seeding, so renaming an item
//   creates a new one (and the old one is removed).
// - sortOrder is taken from each item's position within its category.

module.exports = [
    {
        slug: 'momo-house',
        name: 'Momo House',
        description: 'Steamed, fried and jhol momos made fresh every morning, plus Nepali favourites.',
        cuisines: ['Nepali', 'Tibetan'],
        phone: '+9779801000001',
        address: 'Thamel Marg, Kathmandu',
        location: { type: 'Point', coordinates: [85.3123, 27.7154] },
        deliveryFee: 5000,
        minOrderAmount: 30000,
        estimatedPrepMinutes: 20,
        menu: {
            Momo: [
                { name: 'Chicken Steam Momo', description: '10 pcs, served with tomato achar', price: 25000 },
                { name: 'Buff Steam Momo', description: '10 pcs, served with tomato achar', price: 22000 },
                { name: 'Veg Steam Momo', description: '10 pcs, cabbage, carrot and paneer', price: 20000 },
                { name: 'Chicken Jhol Momo', description: '10 pcs in spicy sesame-tomato soup', price: 28000 },
                { name: 'Chicken C-Momo', description: '10 pcs tossed in hot chilli sauce', price: 30000 },
            ],
            Mains: [
                { name: 'Chicken Thukpa', description: 'Tibetan noodle soup', price: 28000 },
                { name: 'Veg Chowmein', description: 'Stir-fried noodles with vegetables', price: 18000 },
                { name: 'Dal Bhat Set', description: 'Rice, lentils, seasonal curry and pickles', price: 35000 },
            ],
            Sides: [
                { name: 'Aloo Sadeko', description: 'Spiced potato salad', price: 15000 },
                // sold out: to test the "unavailable" state in the app
                { name: 'Sel Roti', description: 'Sweet rice-flour ring bread, 2 pcs', price: 12000, isAvailable: false },
            ],
            Drinks: [
                { name: 'Masala Tea', price: 6000 },
                { name: 'Sweet Lassi', price: 12000 },
            ],
        },
    },
    {
        slug: 'slice-of-heaven',
        name: 'Slice of Heaven',
        description: 'Wood-fired pizzas, fresh pasta and garlic bread.',
        cuisines: ['Pizza', 'Italian'],
        phone: '+9779801000002',
        address: 'Jhamsikhel Road, Lalitpur',
        location: { type: 'Point', coordinates: [85.3075, 27.6795] },
        deliveryFee: 8000,
        minOrderAmount: 50000,
        estimatedPrepMinutes: 30,
        menu: {
            Pizza: [
                { name: 'Margherita', description: 'Tomato, mozzarella, basil', price: 65000 },
                { name: 'Pepperoni', description: 'Tomato, mozzarella, pepperoni', price: 85000 },
                { name: 'Chicken Tikka Pizza', description: 'Tandoori chicken, onion, green chilli', price: 90000 },
                { name: 'Veggie Supreme', description: 'Peppers, mushroom, olives, sweetcorn', price: 75000 },
            ],
            Pasta: [
                { name: 'Penne Arrabbiata', description: 'Spicy tomato sauce', price: 55000 },
                { name: 'Chicken Alfredo', description: 'Creamy parmesan sauce', price: 70000 },
            ],
            Sides: [
                { name: 'Garlic Bread', description: '4 pcs', price: 25000 },
                { name: 'Cheesy Garlic Bread', description: '4 pcs with mozzarella', price: 32000 },
                // sold out: to test the "unavailable" state in the app
                { name: 'Chicken Wings', description: '6 pcs, BBQ glaze', price: 45000, isAvailable: false },
            ],
            Drinks: [
                { name: 'Coke 500ml', price: 10000 },
                { name: 'Fresh Lime Soda', price: 12000 },
            ],
        },
    },
];
