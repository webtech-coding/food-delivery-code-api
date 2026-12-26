require('./src/config/env'); // must stay first
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');

const httpLogger = require('./src/middlewares/httpLogger');
const authRoutes = require('./src/routes/auth.routes');
const riderRoutes = require('./src/routes/rider.routes');
const restaurants = require('./src/routes/restaurant.routes');
const orderRoutes = require('./src/routes/order.routes');
const openapiSpec = require('./src/swagger/openapi.swagger');
const { notFound, errorHandler } = require('./src/middlewares/errorHandler');

const app = express();

app.use(httpLogger); // first, so every request is logged
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

//Register routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/rider', riderRoutes);
app.use('/api/v1/restaurant',restaurants);
app.use('/api/v1/order', orderRoutes);
// API docs, dev only: public docs make the API easier to probe. Must stay above notFound.
if (process.env.NODE_ENV !== 'prod') {
    app.use('/swagger', swaggerUi.serve, swaggerUi.setup(openapiSpec));
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
