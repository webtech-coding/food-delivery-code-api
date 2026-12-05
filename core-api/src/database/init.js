const mongoose = require('mongoose');
const logger = require('../utils/logger');
const initDatabase = async () => {
    const DB_HOST  = process.env.DB_HOST;
    const DB_PORT = process.env.DB_PORT;
    const DB_NAME = process.env.DB_NAME;
    const connection_string = `mongodb://${DB_HOST}:${DB_PORT}/${DB_NAME}`;

    await mongoose.connect(connection_string);
    logger.info('Connected to MongoDB');
    return mongoose.connection;
}

module.exports = initDatabase;