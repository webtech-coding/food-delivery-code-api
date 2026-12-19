const { z } = require('zod');
const { VEHICLE_TYPES } = require('../constants/rider');

const baseRegisterFields = {
    name: z
        .string({ error: 'name is required' })
        .trim()
        .min(2, 'name must be at least 2 characters')
        .max(60, 'name must be at most 60 characters'),
    email: z
        .string({ error: 'email is required' })
        .trim()
        .toLowerCase()
        .pipe(z.email('email is not valid')),
    phone: z
        .string({ error: 'phone is required' })
        .trim()
        .regex(/^\+?[0-9]{7,15}$/, 'phone must be 7–15 digits, optionally starting with +'),
    password: z
        .string({ error: 'password is required' })
        .min(8, 'password must be at least 8 characters')
        // bcrypt only uses the first 72 bytes; longer passwords would be silently truncated
        .max(72, 'password must be at most 72 characters'),
};

const registerCustomerSchema = z.object(baseRegisterFields);

const registerRestaurantOwnerSchema = z.object(baseRegisterFields); 

const registerRiderSchema = z
    .object({
        ...baseRegisterFields,
        vehicleType: z.enum(Object.values(VEHICLE_TYPES), {
            error: `vehicleType must be one of: ${Object.values(VEHICLE_TYPES).join(', ')}`,
        }),
        vehicleNumber: z.string().trim().max(20, 'vehicleNumber must be at most 20 characters').optional(),
    })


const signInSchema=z.object({
    email:z.string({error:'email is erquire'}).trim().toLowerCase(),
    password:z.string({error:'password is required'}).min(8, 'Password should be at least 8 characters')
})

module.exports = { registerCustomerSchema, registerRiderSchema, signInSchema, registerRestaurantOwnerSchema };
