const TOKEN_REVOKE_REASONS = Object.freeze({
    ROTATED: 'ROTATED',             // exchanged for a newer token on /auth/refresh
    LOGOUT: 'LOGOUT',               // signed out on this device
    LOGOUT_ALL: 'LOGOUT_ALL',       // signed out everywhere
    REUSE_DETECTED: 'REUSE_DETECTED', // an old token was replayed → family killed
});

module.exports = TOKEN_REVOKE_REASONS;
