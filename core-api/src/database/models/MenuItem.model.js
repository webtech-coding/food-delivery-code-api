const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
    {
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true,
            immutable: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },
        description: {
            type: String,
            trim: true,
            maxlength: 500,
        },
        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50,
        },
        // Integer in minor units (45000 = 450.00)
        price: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: '{PATH} must be a whole number (minor units)',
            },
        },
        // "Sold out today" switch
        isAvailable: {
            type: Boolean,
            default: true,
        },
        // Display order within a category
        sortOrder: {
            type: Number,
            default: 0,
        },
        imageUrl: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (_doc, ret) => {
                delete ret._id;
                delete ret.__v;
                return ret;
            },
        },
    },
);

// A restaurant's menu, grouped by category and in display order
menuItemSchema.index({ restaurant: 1, category: 1, sortOrder: 1 });
// The same dish can't appear twice in one restaurant (also the seed's upsert key)
menuItemSchema.index({ restaurant: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('MenuItem', menuItemSchema);
