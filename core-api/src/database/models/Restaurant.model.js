const mongoose = require('mongoose');
const pointSchema = require('../schemas/point.schema');

// Money is stored as an integer in minor units (5000 = 50.00) to avoid
// floating-point rounding errors.
const wholeNumber = {
    validator: Number.isInteger,
    message: '{PATH} must be a whole number (minor units)',
};

const restaurantSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'may only contain lowercase letters, numbers and hyphens'],
        },
        description: {
            type: String,
            trim: true,
            maxlength: 500,
        },
        cuisines: {
            type: [{ type: String, trim: true }],
            default: [],
        },
        phone: {
            type: String,
            trim: true,
            match: [/^\+?[0-9]{7,15}$/, 'is not a valid phone number'],
        },
        address: {
            type: String,
            trim: true,
        },
        // GeoJSON Point: coordinates are [longitude, latitude]
        location: {
            type: pointSchema,
            required: true,
        },
        // Manual open/closed switch; opening hours come later
        isOpen: {
            type: Boolean,
            default: false,
        },
        deliveryFee: {
            type: Number,
            required: true,
            min: 0,
            validate: wholeNumber,
        },
        minOrderAmount: {
            type: Number,
            default: 0,
            min: 0,
            validate: wholeNumber,
        },
        estimatedPrepMinutes: {
            type: Number,
            min: 1,
            default: 20,
        },
        imageUrl: {
            type: String,
            trim: true,
        },
        owner:{
            type:mongoose.Schema.Types.ObjectId,
            ref:'User',
            required:true,
        }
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

// "Restaurants near the customer" queries
restaurantSchema.index({ location: '2dsphere' });
restaurantSchema.index({ owner: 1 })

module.exports = mongoose.model('Restaurant', restaurantSchema);
