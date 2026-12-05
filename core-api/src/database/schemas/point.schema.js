const mongoose = require('mongoose');

// GeoJSON Point, the format MongoDB's 2dsphere index understands.
// Note the order: [longitude, latitude] — the opposite of what map apps show.
const pointSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ['Point'],
            required: true,
        },
        coordinates: {
            type: [Number],
            required: true,
            validate: {
                validator: ([lng, lat] = []) =>
                    lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90,
                message: 'coordinates must be [longitude, latitude] within valid ranges',
            },
        },
    },
    { _id: false },
);

module.exports = pointSchema;
