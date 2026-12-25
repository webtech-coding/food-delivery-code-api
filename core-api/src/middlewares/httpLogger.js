const crypto = require('crypto');
const pinoHttp = require('pino-http');
const logger = require('../utils/logger');

// Logs one line per request when the response finishes. Register it FIRST in
// app.js so requests rejected by cors / express.json are logged too.
const httpLogger = pinoHttp({
    logger,
    genReqId: (req, res) => {
        const id = req.get('x-request-id') || crypto.randomUUID();
        res.setHeader('x-request-id', id);
        return id;
    },
    customLogLevel: (_req, res, err) =>
        err || res.statusCode >= 500 ? 'error'
        : res.statusCode >= 400 ? 'warn'
        : 'info',
    // Tokens travel in these; never write them to logs
    redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
    // /swagger loads several JS/CSS assets per page view; don't log each one
    autoLogging: { ignore: (req) => req.url === '/health' || req.url.startsWith('/swagger') },
});

module.exports = httpLogger;
