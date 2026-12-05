const mongoose = require('mongoose');
const pointSchema = require('../schemas/point.schema');
const { RIDER_STATUS, VEHICLE_TYPES } = require('../../constants/rider');

// Rider-only data, kept out of the User document.
// One RiderProfile per User with role RIDER.
const riderProfileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true, // one profile per rider account
            immutable: true,
        },
        vehicleType: {
            type: String,
            enum: Object.values(VEHICLE_TYPES),
            required: true,
        },
        vehicleNumber: {
            type: String,
            trim: true,
            uppercase: true,
            maxlength: 20,
            // a bicycle has no registration plate
            required: function () {
                return this.vehicleType !== VEHICLE_TYPES.BICYCLE;
            },
        },

        // ── Approval ──────────────────────────────────────────
        status: {
            type: String,
            enum: Object.values(RIDER_STATUS),
            default: RIDER_STATUS.APPROVED,
        },
        statusReason: { type: String, trim: true, maxlength: 200 }, // why rejected/suspended
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // the admin
        reviewedAt: { type: Date },

        // ── Live state (used from Phase 5/6) ──────────────────
        isOnline: { type: Boolean, default: false },
        currentLocation: { type: pointSchema }, // no default: the 2dsphere index skips docs without it
        lastLocationAt: { type: Date },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (_doc, ret) => {
                delete ret._id;
                delete ret.__v;
                return ret;
            },
        },
    },
);

// "Find approved, online riders near this restaurant" — the dispatch query.
riderProfileSchema.index({ currentLocation: '2dsphere' });
// Admin list: "show me all PENDING riders".
riderProfileSchema.index({ status: 1, createdAt: -1 });

// Only approved, online riders may receive delivery requests.
riderProfileSchema.virtual('canTakeDeliveries').get(function () {
    return this.status === RIDER_STATUS.APPROVED && this.isOnline;
});

module.exports = mongoose.model('RiderProfile', riderProfileSchema);
