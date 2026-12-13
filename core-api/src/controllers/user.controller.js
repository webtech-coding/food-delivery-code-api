const UserService = require('./../services/user.service');
const getUser = async (req, res)=>{
    const {id, role} = req.user;
    const userData = await UserService.getUser(id, role); 
    res.status(200).json({
        success:true,
        data:userData
    })
}

module.exports = {getUser};