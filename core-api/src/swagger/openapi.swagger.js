// OpenAPI spec served by swagger-ui at /swagger (dev only, see app.js).
//
// Request bodies are generated from the zod schemas in src/validations, so
// they stay in sync automatically. Paths and responses are written by hand:
// add an entry here whenever you add a route.
const { z } = require('zod');
const Auth = require('../validations/auth.validation');
const { ROLES } = require('../constants/roles');
const { VEHICLE_TYPES, RIDER_STATUS } = require('../constants/rider');

// zod → OpenAPI. io:'input' describes what the client sends (before trim/lowercase).
const fromZod = (zodSchema) => {
    const schema = z.toJSONSchema(zodSchema, { io: 'input', target: 'openapi-3.0' });
    // `.pipe(z.email())` hides the email format from the generated schema
    if (schema.properties?.email) schema.properties.email.format = 'email';
    return schema;
};

const jsonBody = (schema, { required = true } = {}) => ({
    required,
    content: { 'application/json': { schema } },
});

const ok = (description, dataSchema) => ({
    description,
    content: {
        'application/json': {
            schema: {
                type: 'object',
                properties: { success: { type: 'boolean', example: true }, data: dataSchema },
            },
        },
    },
});

const okMessage = (description, example) => ({
    description,
    content: {
        'application/json': {
            schema: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example },
                },
            },
        },
    },
});

const errors = (...codes) => Object.fromEntries(codes.map((c) => [c, { $ref: `#/components/responses/Error${c}` }]));
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const authenticated = [{ bearerAuth: [] }, { cookieAuth: [] }];

const errorDescriptions = {
    400: 'Validation failed or malformed JSON (VALIDATION_FAILED, INVALID_JSON)',
    401: 'Not signed in or token problem (AUTH_REQUIRED, INVALID_CREDENTIALS, TOKEN_EXPIRED, TOKEN_INVALID, SESSION_EXPIRED, SESSION_REVOKED)',
    403: 'Wrong role or account disabled (FORBIDDEN, ACCOUNT_DISABLED)',
    404: 'Not found (NOT_FOUND)',
    409: 'Conflict (CONFLICT, REFRESH_CONFLICT)',
};

const point = {
    type: 'object',
    description: 'GeoJSON Point. Coordinates are [longitude, latitude].',
    properties: {
        type: { type: 'string', enum: ['Point'] },
        coordinates: { type: 'array', items: { type: 'number' }, minItems: 2, maxItems: 2, example: [85.3123, 27.7154] },
    },
};

const tokens = {
    type: 'object',
    properties: {
        user: ref('User'),
        accessToken: { type: 'string', description: 'JWT; also set as the httpOnly `accessToken` cookie' },
        refreshToken: { type: 'string', description: 'Opaque; also set as the httpOnly `refreshToken` cookie (path /api/v1/auth)' },
        refreshTokenTTL: { type: 'string', format: 'date-time', description: 'When the refresh token expires' },
    },
};

const refreshTokenBody = jsonBody(
    {
        type: 'object',
        description: 'Web clients send nothing: the `refreshToken` cookie is used. Mobile clients send the token here.',
        properties: { refreshToken: { type: 'string' } },
    },
    { required: false },
);

module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'Food Delivery core-api',
        version: '1.0.0',
        description:
            'Money values are integers in minor units (5000 = 50.00).\n\n' +
            'To try authenticated endpoints, call **POST /auth/signin** first: the browser stores the auth cookies ' +
            'and sends them on later calls. Or paste the returned `accessToken` into **Authorize → bearerAuth**.',
    },
    servers: [{ url: '/api/v1' }],
    tags: [{ name: 'Auth' }, { name: 'Rider' }, { name: 'Restaurant' }],
    components: {
        securitySchemes: {
            bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
            cookieAuth: { type: 'apiKey', in: 'cookie', name: 'accessToken' },
        },
        schemas: {
            Error: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: false },
                    error: {
                        type: 'object',
                        properties: {
                            code: { type: 'string', example: 'VALIDATION_FAILED' },
                            message: { type: 'string', example: 'Validation failed' },
                            details: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    properties: {
                                        field: { type: 'string', example: 'email' },
                                        message: { type: 'string', example: 'email is not valid' },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            User: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string' },
                    role: { type: 'string', enum: Object.values(ROLES) },
                    isActive: { type: 'boolean' },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                },
            },
            RiderProfile: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                    user: { type: 'string' },
                    vehicleType: { type: 'string', enum: Object.values(VEHICLE_TYPES) },
                    vehicleNumber: { type: 'string' },
                    status: { type: 'string', enum: Object.values(RIDER_STATUS) },
                    isOnline: { type: 'boolean' },
                    canTakeDeliveries: { type: 'boolean' },
                    currentLocation: point,
                    lastLocationAt: { type: 'string', format: 'date-time' },
                    createdAt: { type: 'string', format: 'date-time' },
                },
            },
            Restaurant: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                    slug: { type: 'string', example: 'momo-house' },
                    name: { type: 'string', example: 'Momo House' },
                    description: { type: 'string' },
                    cuisines: { type: 'array', items: { type: 'string' }, example: ['Nepali', 'Tibetan'] },
                    phone: { type: 'string' },
                    address: { type: 'string' },
                    location: point,
                    isOpen: { type: 'boolean' },
                    deliveryFee: { type: 'integer', example: 5000 },
                    minOrderAmount: { type: 'integer', example: 30000 },
                    estimatedPrepMinutes: { type: 'number', example: 20 },
                    imageUrl: { type: 'string' },
                    owner: { type: 'string', description: 'Only in owner responses, not on the public page' },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                },
            },
            MenuItem: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                    name: { type: 'string', example: 'Chicken Steam Momo' },
                    description: { type: 'string' },
                    category: { type: 'string', example: 'Momo' },
                    price: { type: 'integer', example: 25000 },
                    isAvailable: { type: 'boolean', description: 'false = sold out' },
                    sortOrder: { type: 'number' },
                    imageUrl: { type: 'string' },
                },
            },
        },
        responses: Object.fromEntries(
            Object.entries(errorDescriptions).map(([code, description]) => [
                `Error${code}`,
                { description, content: { 'application/json': { schema: ref('Error') } } },
            ]),
        ),
    },
    paths: {
        '/auth/register/customer': {
            post: {
                tags: ['Auth'],
                summary: 'Register a customer',
                requestBody: jsonBody(fromZod(Auth.registerCustomerSchema)),
                responses: {
                    201: ok('Customer created', { type: 'object', properties: { user: ref('User') } }),
                    ...errors(400, 409),
                },
            },
        },
        '/auth/register/rider': {
            post: {
                tags: ['Auth'],
                summary: 'Register a rider',
                description: '`vehicleNumber` is required unless `vehicleType` is BICYCLE.',
                requestBody: jsonBody(fromZod(Auth.registerRiderSchema)),
                responses: {
                    201: ok('Rider created', {
                        type: 'object',
                        properties: { user: ref('User'), riderProfile: ref('RiderProfile') },
                    }),
                    ...errors(400, 409),
                },
            },
        },
        '/auth/register/restaurant_owner': {
            post: {
                tags: ['Auth'],
                summary: 'Register a restaurant owner',
                requestBody: jsonBody(fromZod(Auth.registerRestaurantOwnerSchema)),
                responses: {
                    201: ok('Restaurant owner created', { type: 'object', properties: { user: ref('User') } }),
                    ...errors(400, 409),
                },
            },
        },
        '/auth/signin': {
            post: {
                tags: ['Auth'],
                summary: 'Sign in',
                description: 'Sets the `accessToken` and `refreshToken` cookies and also returns both tokens in the body.',
                requestBody: jsonBody(fromZod(Auth.signInSchema)),
                responses: { 200: ok('Signed in', tokens), ...errors(400, 401, 403) },
            },
        },
        '/auth/refresh': {
            post: {
                tags: ['Auth'],
                summary: 'Swap a refresh token for new tokens',
                description:
                    'The refresh token is rotated on every call. On **409 REFRESH_CONFLICT**, retry the original request ' +
                    '(another request already refreshed). On **401 SESSION_EXPIRED / SESSION_REVOKED**, sign in again.',
                requestBody: refreshTokenBody,
                responses: { 200: ok('New tokens issued', tokens), ...errors(401, 403, 409) },
            },
        },
        '/auth/signout': {
            post: {
                tags: ['Auth'],
                summary: 'Sign out on this device',
                requestBody: refreshTokenBody,
                responses: { 200: okMessage('Signed out, cookies cleared', 'User signed out'), ...errors(401) },
            },
        },
        '/auth/signout-all': {
            post: {
                tags: ['Auth'],
                summary: 'Sign out on every device',
                security: authenticated,
                responses: {
                    200: okMessage('All sessions revoked, cookies cleared', 'User signed out of all devices'),
                    ...errors(401),
                },
            },
        },
        '/rider/me': {
            get: {
                tags: ['Rider'],
                summary: "The signed-in rider's account and rider profile",
                description: 'RIDER only.',
                security: authenticated,
                responses: {
                    200: ok('OK', {
                        allOf: [ref('User'), { type: 'object', properties: { riderProfile: ref('RiderProfile') } }],
                    }),
                    ...errors(401, 403),
                },
            },
        },
        '/restaurant': {
            get: {
                tags: ['Restaurant'],
                summary: 'All restaurants (public)',
                description: 'Open restaurants first, then by name. The owner id is not included.',
                responses: {
                    200: ok('OK', {
                        type: 'object',
                        properties: { restaurants: { type: 'array', items: ref('Restaurant') } },
                    }),
                },
            },
        },
        '/restaurant/me': {
            get: {
                tags: ['Restaurant'],
                summary: "The signed-in owner's restaurants",
                description: 'RESTAURANT_OWNER only. Newest first.',
                security: authenticated,
                responses: {
                    200: ok('OK', {
                        type: 'object',
                        properties: { restaurants: { type: 'array', items: ref('Restaurant') } },
                    }),
                    ...errors(401, 403),
                },
            },
        },
        '/restaurant/{slug}': {
            get: {
                tags: ['Restaurant'],
                summary: 'Restaurant with its menu (public)',
                description: 'Menu is grouped by category, in display order. Sold-out items are included.',
                parameters: [
                    { name: 'slug', in: 'path', required: true, schema: { type: 'string' }, example: 'momo-house' },
                ],
                responses: {
                    200: ok('OK', {
                        type: 'object',
                        properties: {
                            restaurant: ref('Restaurant'),
                            menu: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    properties: {
                                        category: { type: 'string', example: 'Momo' },
                                        items: { type: 'array', items: ref('MenuItem') },
                                    },
                                },
                            },
                        },
                    }),
                    ...errors(404),
                },
            },
        },
    },
};
