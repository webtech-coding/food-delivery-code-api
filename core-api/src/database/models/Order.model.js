const mongoose = require('mongoose');
const pointSchema = require('../schemas/point.schema');
const { ORDER_STATUS, PAYMENT_METHODS, PAYMENT_STATUS, ORDER_LIMITS } = require('../../constants/order');

const orderItemSchema = new mongoose.Schema(
    {
        menuItemId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            max: ORDER_LIMITS.MAX_QUANTITY,
            validate: { validator: Number.isInteger, message: '{PATH} must be a whole number' },
        }
    },
    { _id: false },
);
// Copied onto the order: the customer may change or delete their saved address later.
const deliveryAddressSchema = new mongoose.Schema(
    {
        line1: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        instructions: {
            type: String,
            trim: true,
            maxlength: 200,
        },
        // GeoJSON Point: coordinates are [longitude, latitude]
        location: {
            type: pointSchema,
        },
    },
    { _id: false },
);

const orderSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            immutable: true,
        },
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true,
            immutable: true,
        },
        items: {
            type: [orderItemSchema],
            validate: {
                validator: (items) => items.length >= 1 && items.length <= ORDER_LIMITS.MAX_ITEMS,
                message: `an order must have between 1 and ${ORDER_LIMITS.MAX_ITEMS} items`,
            },
        },
        deliveryAddress: {
            type: deliveryAddressSchema,
            required: true,
        },
        contactPhone: {
            type: String,
            required: true,
            trim: true,
            match: [/^\+?[0-9]{7,15}$/, 'is not a valid phone number'],
        },
        note: {
            type: String,
            trim: true,
            maxlength: 1000,
        },
        payment: {
            method: {
                type: String,
                enum: Object.values(PAYMENT_METHODS),
                default: PAYMENT_METHODS.CASH_ON_DELIVERY,
            },
            status: {
                type: String,
                enum: Object.values(PAYMENT_STATUS),
                default: PAYMENT_STATUS.PENDING,
            },
        },
        status: {
            type: String,
            enum: Object.values(ORDER_STATUS),
            default: ORDER_STATUS.PLACED,
        },
        idempotencyKey: {
            type: String,
            trim: true,
            maxlength: 100,
            immutable: true,
        }
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (_doc, ret) => {
                delete ret._id;
                delete ret.__v;
                delete ret.idempotencyKey;
                delete ret.requestHash;
                return ret;
            },
        },
    },
);


// A customer's order history, newest first
orderSchema.index({ customer: 1, createdAt: -1 });
// The restaurant dashboard: orders by status, newest first
orderSchema.index({ restaurant: 1, status: 1, createdAt: -1 });
// One order per (customer, idempotency key). Orders sent without a key are not indexed.
orderSchema.index(
    { customer: 1, idempotencyKey: 1 },
    { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } },
);

module.exports = mongoose.model('Order', orderSchema);
