const User = require('./../database/models/User.model');
const RiderProfile = require('./../database/models/RiderProfile.model');
const ApiError = require('./../utils/ApiError');
const {ROLES} = require('./../constants/roles');

const getUser = async (id, role)=>{
    const userData = await User.findById(id);
    if(!userData) throw ApiError.authRequired('User no longer exists');

    const user = userData.toJSON();

    if(role === ROLES.RIDER){
        user.riderProfile = await RiderProfile.findOne({ user: id }).select('-updatedAt');
    }

    return user;
}

module.exports = {getUser};
