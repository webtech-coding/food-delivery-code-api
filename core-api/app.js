require('./src/config/env'); // must stay first
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const httpLogger = require('./src/middlewares/httpLogger');
const authRoutes = require('./src/routes/auth.routes');
const userRoutes = require('./src/routes/user.routes');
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
app.use('/api/v1/user', userRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
