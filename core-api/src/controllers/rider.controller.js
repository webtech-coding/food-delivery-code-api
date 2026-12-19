const RiderService = require('./../services/rider.service');
const getRider = async (req, res)=>{
    const { id } = req.user;
    const userData = await RiderService.getRider(id); 
    res.status(200).json({
        success:true,
        data:userData
    })
}

module.exports = {getRider};