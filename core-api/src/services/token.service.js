const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const RefreshToken = require('./../database/models/RefreshToken.model');

const jwtSecret = () => process.env.JWT_SECRET;
const jwtTokenTtl = () => process.env.JWT_TOKEN_TTL || '15m';
const refreshTokenTtlDays = () => Number(process.env.REFRESH_TOKEN_TTL) || 30;

/**
 * Sign JSON webtoken
 */
const generateAccessToken = (user) => {
    const payload = {
        sub: user._id.toString(),
        role: user.role,
    };

    return jwt.sign(payload, jwtSecret(), { expiresIn: jwtTokenTtl() });
};

const verifyToken = (token) => jwt.verify(token, jwtSecret());

const generateRefreshToken = async (user, { family, userAgent, ip } = {}) => {
    const rawToken = crypto.randomBytes(48).toString('base64url');
    const tokenHash = RefreshToken.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + refreshTokenTtlDays() * 24 * 60 * 60 * 1000);

    const doc = await RefreshToken.create({
        user: user._id,
        tokenHash,
        family: family || crypto.randomUUID(),
        expiresAt,
        userAgent,
        ip,
    });

    return { rawToken, expiresAt, id: doc._id };
};

module.exports = { generateAccessToken, verifyToken, generateRefreshToken };
