const express = require('express');
const cors = require('cors');
const path = require('path');
const logger = require('./src/utils/logger');
const dotenv = require('dotenv');
const app = express();

process.env.NODE_ENV = process.env.NODE_ENV && process.env.NODE_ENV ==='prod' ? 'prod' : 'dev';
logger.info(`NODE_ENV: ${process.env.NODE_ENV}`);
const envPath = path.join(__dirname, `.env.${process.env.NODE_ENV}`);
dotenv.config({ path: envPath });

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
}));
app.use(express.json());

module.exports = app;