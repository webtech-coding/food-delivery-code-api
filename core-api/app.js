const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const app = express();

process.env.NODE_ENV = process.env.NODE_ENV && process.env.NODE_ENV ==='prod' ? 'prod' : 'dev';
dotenv.config({ path: `${process.env.NODE_ENV}.env` });

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
}));
app.use(express.json());

module.exports = app;