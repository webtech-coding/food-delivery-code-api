const AuthService = require('../services/auth.service');

const registerCustomer = async (req, res) => {
    const { user } = await AuthService.registerCustomer(req.body);
    res.status(201).json({ success: true, data: { user } });
};

const registerRider = async (req, res) => {
    const { user, riderProfile } = await AuthService.registerRider(req.body);
    res.status(201).json({ success: true, data: { user, riderProfile } });
};

const signInUser = async (req, res)=>{
    const user = req.user
    const userAgent = req.get('user-agent')
    const ip = req.ip;
    const tokens = await AuthService.signInUser(user, {userAgent, ip});
    const {accessToken, refreshToken, refreshTokenTTL } = tokens

    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "prod",
        sameSite: "lax",
        maxAge: 15 * 60 * 1000,
        path: "/"
      });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "prod",
        sameSite: "lax",
        expires:refreshTokenTTL,
        path: "/api/v1/auth"
    })
    
    res.status(200).json({success:true, data:{user, accessToken, refreshToken, refreshTokenTTL}})
}

const signOutUser = async (req, res)=>{
    const refreshToken =  req.refreshToken;
    await AuthService.signOutUser(refreshToken)

    const cookieParams =  {
        httpOnly: true,
        secure: process.env.NODE_ENV === "prod",
        sameSite: "lax",
        maxAge: 15 * 60 * 1000,
        path: "/"
    }

    res.clearCookie('accessToken', cookieParams);
    res.clearCookie('refreshToken', {...cookieParams, path:'/api/v1/auth'});

    res.status(200).json({success:true, message:'User signed out'});
}

const signOutAll =async (req, res)=>{
    const userId = req.id;
    await AuthService.signOutAll(userId);

    const cookieParams =  {
        httpOnly: true,
        secure: process.env.NODE_ENV === "prod",
        sameSite: "lax",
        maxAge: 15 * 60 * 1000,
        path: "/"
    }

    res.clearCookie('accessToken', cookieParams);
    res.clearCookie('refreshToken', {...cookieParams, path:'/api/v1/auth'});

    res.status(200).json({success:true, message:'User signed out of all devices'});
}

module.exports = { registerCustomer, registerRider, signInUser, signOutUser, signOutAll};
