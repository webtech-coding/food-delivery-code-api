// Rider approval lifecycle:
//   PENDING ──approve──> APPROVED ──suspend──> SUSPENDED
//          └──reject───> REJECTED
const RIDER_STATUS = Object.freeze({
    PENDING: 'PENDING',
    APPROVED: 'APPROVED',
    REJECTED: 'REJECTED',
    SUSPENDED: 'SUSPENDED',
});

const VEHICLE_TYPES = Object.freeze({
    BICYCLE: 'BICYCLE',
    BIKE: 'BIKE',
    SCOOTER: 'SCOOTER',
    CAR: 'CAR',
});

module.exports = { RIDER_STATUS, VEHICLE_TYPES };
