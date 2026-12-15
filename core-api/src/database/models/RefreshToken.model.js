const crypto = require('crypto');
const mongoose = require('mongoose');
const TOKEN_REVOKE_REASONS = require('../../constants/tokenRevokeReasons');

// One document = one refresh token = one login session on one device.
//
// Rotation: every /auth/refresh retires the current token and issues a new
// one in the same `family`:
//
//   login      → A (family F)
//   refresh(A) → A revoked, replacedBy B
//   refresh(B) → B revoked, replacedBy C
//
// If a revoked token (e.g. A) is ever used again, it was copied → revoke the
// whole family F, logging out both the real user and the attacker.
const refreshTokenSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            immutable: true,
            index: true, // "log out everywhere" → all tokens of a user
        },
        // Only the SHA-256 hash is stored. The raw token goes to the client
        // once and is never saved, so a database leak exposes no usable tokens.
        tokenHash: {
            type: String,
            required: true,
            unique: true, // also the index used to look a token up on /refresh
            immutable: true,
        },
        // Groups all tokens created by rotation from one login.
        family: {
            type: String,
            required: true,
            immutable: true,
            index: true,
        },
        expiresAt: {
            type: Date,
            required: true,
            immutable: true,
        },
        revokedAt: {
            type: Date,
            default: null, // null = still usable
        },
        // Why it stopped being usable — helpful when debugging sessions.
        revokedReason: {
            type: String,
            enum: [...Object.values(TOKEN_REVOKE_REASONS), null],
            default: null,
        },
        replacedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'RefreshToken',
            default: null,
        },
        // Device info, for a future "active sessions" screen.
        userAgent: { type: String, maxlength: 300 },
        ip: { type: String, maxlength: 45 }, // 45 = longest IPv6 text form
    },
    { timestamps: true },
);

// TTL index: MongoDB deletes each document automatically once `expiresAt`
// passes (a background job runs about every 60 seconds).
// Revoked tokens are deliberately kept until then — we need them to
// recognise a reused (stolen) token.
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

refreshTokenSchema.virtual('isExpired').get(function () {
    return this.expiresAt.getTime() <= Date.now();
});

refreshTokenSchema.virtual('isActive').get(function () {
    return !this.revokedAt && !this.isExpired;
});

// SHA-256 is enough here (unlike passwords, which need bcrypt): the token is
// long and random, so there is nothing to guess or brute-force.
refreshTokenSchema.statics.hashToken = function (rawToken) {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
};

refreshTokenSchema.statics.findByRawToken = function (rawToken) {
    return this.findOne({ tokenHash: this.hashToken(rawToken) });
};

// Revoke every still-active token of a family (reuse detection).
refreshTokenSchema.statics.revokeFamily = function (family, reason = TOKEN_REVOKE_REASONS.REUSE_DETECTED) {
    return this.updateMany(
        { family, revokedAt: null },
        { $set: { revokedAt: new Date(), revokedReason: reason } },
    );
};

// Revoke every still-active token of a user ("log out everywhere").
refreshTokenSchema.statics.revokeAllForUser = function (userId, reason = TOKEN_REVOKE_REASONS.LOGOUT_ALL) {
    return this.updateMany(
        { user: userId, revokedAt: null },
        { $set: { revokedAt: new Date(), revokedReason: reason } },
    );
};

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);
