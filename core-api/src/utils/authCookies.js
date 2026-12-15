// One place for auth cookie options. Setting and clearing MUST use the same
// path, otherwise the browser treats them as different cookies and the
// "clear" silently does nothing.
const ACCESS_COOKIE = 'accessToken';
const REFRESH_COOKIE = 'refreshToken';
const ACCESS_TOKEN_MAX_AGE_MS = 15 * 60 * 1000; // keep in line with JWT_TOKEN_TTL

const baseOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'prod',
    sameSite: 'lax',
});

const accessCookieOptions = () => ({ ...baseOptions(), path: '/' });
// Only sent to /api/v1/auth/* (refresh, signout), never to normal API calls.
const refreshCookieOptions = () => ({ ...baseOptions(), path: '/api/v1/auth' });

const setAuthCookies = (res, { accessToken, refreshToken, refreshTokenExpiresAt }) => {
    res.cookie(ACCESS_COOKIE, accessToken, { ...accessCookieOptions(), maxAge: ACCESS_TOKEN_MAX_AGE_MS });
    res.cookie(REFRESH_COOKIE, refreshToken, { ...refreshCookieOptions(), expires: refreshTokenExpiresAt });
};

const clearAuthCookies = (res) => {
    res.clearCookie(ACCESS_COOKIE, accessCookieOptions());
    res.clearCookie(REFRESH_COOKIE, refreshCookieOptions());
};

module.exports = { setAuthCookies, clearAuthCookies, REFRESH_COOKIE };
