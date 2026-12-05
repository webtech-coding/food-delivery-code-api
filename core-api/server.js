const app = require('./app');
const logger = require('./src/utils/logger');
const initDatabase = require('./src/database/init');

//initialize database and start the server
const start = async () => {
    try {
        await initDatabase();
        app.listen(process.env.PORT, () => {
            logger.info(`Server is running on port ${process.env.PORT}`);
        });
    } catch (error) {
        logger.error( { error },'Error connecting to MongoDB');
        process.exit(1);
    }
}
start();