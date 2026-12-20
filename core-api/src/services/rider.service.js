const User = require('./../database/models/User.model');
const RiderProfile = require('./../database/models/RiderProfile.model');
const ApiError = require('./../utils/ApiError');

const getRider = async (id)=>{
    const userData = await User.findById(id);
    if(!userData) throw ApiError.authRequired('User no longer exists');

    const user = userData.toJSON();

    user.riderProfile = await RiderProfile.findOne({ user: id }).select('-updatedAt');

    return user;
}

const markRiderOnline = async (rider)=>{
    await RiderProfile.findOneAndUpdate({id: rider._id.toString()}, {isOnline:true});
    return true;
}   

module.exports = { getRider, markRiderOnline };
