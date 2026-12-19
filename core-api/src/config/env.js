// Loads .env.<NODE_ENV> into process.env. Must be required before any other
// module that reads process.env at load time (e.g. the logger reads LOG_LEVEL).
const path = require('path');
const dotenv = require('dotenv');

process.env.NODE_ENV = process.env.NODE_ENV === 'prod' ? 'prod' : 'dev';
dotenv.config({ path: path.join(__dirname, '..', '..', `.env.${process.env.NODE_ENV}`), quiet: true });
