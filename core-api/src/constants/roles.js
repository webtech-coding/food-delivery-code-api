// Every account has exactly one role.
// The role is decided by the endpoint a user registers through,
// never by a value sent in the request body.
const ROLES = Object.freeze({
    CUSTOMER: 'CUSTOMER',
    RIDER: 'RIDER',
    ADMIN: 'ADMIN',
    RESTAURANT_OWNER:'RESTAURANT_OWNER'
});

module.exports = { ROLES };
