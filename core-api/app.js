const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const logger = require('./src/utils/logger');

const authRoutes = require('./src/routes/auth.routes');
const userRoutes = require('./src/routes/user.routes');
const { notFound, errorHandler } = require('./src/middlewares/errorHandler');


const app = express();

process.env.NODE_ENV = process.env.NODE_ENV && process.env.NODE_ENV ==='prod' ? 'prod' : 'dev';
logger.info(`NODE_ENV: ${process.env.NODE_ENV}`);
const envPath = path.join(__dirname, `.env.${process.env.NODE_ENV}`);
dotenv.config({ path: envPath });

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
}));

app.use((req, res, next)=>{
    next();
})
app.use(express.json());
app.use(cookieParser());

//Register routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/user', userRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;