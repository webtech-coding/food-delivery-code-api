const { z } = require('zod');
const { PAYMENT_METHODS, ORDER_LIMITS } = require('../constants/order');

// Checked here so a malformed id becomes a 400, not a Mongoose CastError (500).
const objectId = (name) =>
    z
        .string({ error: `${name} is required` })
        .regex(/^[a-f\d]{24}$/i, `${name} is not a valid id`);

const orderItemSchema = z.object({
    menuItemId: objectId('menuItem'),
    quantity: z
        .number({ error: 'quantity must be a number' })
        .int('quantity must be a whole number')
        .min(1, 'quantity must be at least 1')
        .max(ORDER_LIMITS.MAX_QUANTITY, `quantity must be at most ${ORDER_LIMITS.MAX_QUANTITY}`),
});

// The client sends { lng, lat }. The service turns it into a GeoJSON Point
// ([longitude, latitude]) for the model.
const locationSchema = z.object({
    lng: z
        .number({ error: 'lng must be a number' })
        .min(-180, 'lng must be between -180 and 180')
        .max(180, 'lng must be between -180 and 180'),
    lat: z
        .number({ error: 'lat must be a number' })
        .min(-90, 'lat must be between -90 and 90')
        .max(90, 'lat must be between -90 and 90'),
});

const deliveryAddressSchema = z.object(
    {
        line1: z
            .string({ error: 'deliveryAddress.line1 is required' })
            .trim()
            .min(1, 'deliveryAddress.line1 is required')
            .max(200, 'deliveryAddress.line1 must be at most 200 characters'),
        instructions: z
            .string()
            .trim()
            .max(200, 'deliveryAddress.instructions must be at most 200 characters')
            .optional(),
        location: locationSchema.optional(),
    },
    { error: 'deliveryAddress is required' },
);

// POST /api/v1/order
// Only ids and quantities are accepted for items. Fields the server sets (customer, status,
// prices) are stripped by validate() if a client sends them.
const placeOrderSchema = z.object({
    restaurantId: objectId('restaurantId'),
    items: z
        .array(orderItemSchema, { error: 'items must be a list' })
        .min(1, 'an order needs at least one item')
        .max(ORDER_LIMITS.MAX_ITEMS, `an order can have at most ${ORDER_LIMITS.MAX_ITEMS} items`)
        .superRefine((items, ctx) => {
            // Each menu item may appear once; send a higher quantity instead.
            const seen = new Set();
            items.forEach(({ menuItemId }, i) => {
                const key = menuItemId.toLowerCase();
                if (seen.has(key)) {
                    ctx.addIssue({
                        code: 'custom',
                        path: [i, 'menuItemId'],
                        message: 'this menu item is already in the order; increase its quantity instead',
                    });
                }
                seen.add(key);
            });
        }),
    deliveryAddress: deliveryAddressSchema,
    contactPhone: z
        .string({ error: 'contactPhone is required' })
        .trim()
        .regex(/^\+?[0-9]{7,15}$/, 'contactPhone must be 7–15 digits, optionally starting with +'),
    paymentMethod: z
        .enum(Object.values(PAYMENT_METHODS), {
            error: `paymentMethod must be one of: ${Object.values(PAYMENT_METHODS).join(', ')}`,
        })
        .default(PAYMENT_METHODS.CASH_ON_DELIVERY),
    note: z.string().trim().max(1000, 'note must be at most 1000 characters').optional(),
});

// The Idempotency-Key header (optional). Used by the controller, not by validate(),
// because validate() only checks req.body.
const idempotencyKeySchema = z
    .string()
    .trim()
    .min(1, 'Idempotency-Key must not be empty')
    .max(100, 'Idempotency-Key must be at most 100 characters')
    .optional();

module.exports = { placeOrderSchema, idempotencyKeySchema };
