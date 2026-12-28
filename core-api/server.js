require('./src/config/env'); // must stay first: loads .env before anything reads it
const app = require('./app');
const http = require('http');
const logger = require('./src/utils/logger');
const initDatabase = require('./src/database/init');
const {initSocket} = require('./src/socket/init');

//initialize database and start the server
const start = async () => {
    try {
        await initDatabase();
        const server = http.createServer(app);
        initSocket(server);
        server.listen(process.env.PORT, () => {
            logger.info(`Server is running on port ${process.env.PORT} (NODE_ENV: ${process.env.NODE_ENV})`);
        });
    } catch (err) {
        logger.error({ err }, 'Error connecting to MongoDB');
        process.exit(1);
    }
}
start();
