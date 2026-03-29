const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const emailService = require("../services/email.service")
const tokenBlacklistModel = require("../models/blacklist.model");

/**
 * -User Register Controller
   -POST /api/auth/register/
 * 
 */
async function userRegisterController(req,res){
    const {email,password ,name} = req.body
    const isExists = await userModel.findOne({
        email:email
    })
    if(isExists){
        return res.status(422).json({
            message:"User Already exists with email.",
            status:"failed"
        })
    }
    
    const user = await userModel.create({
        email,password,name
    })
    
    const token = jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:"3d"})
    
    res.cookie("token")

    res.status(201).json({
        user:{
            _id:user._id,
            email:user.email,
            nam:user.name
        },
        token
    })

    await emailService.sendRegistrationEmail(user.email,user.name);

}

// User Login Controller
// -POST /api/auth/login
async function userLoginController(req, res) {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Email or password is INVALID",
      });
    }

    const isValidPassword = await user.comparePassword(password);

    if (!isValidPassword) {
      return res.status(401).json({
        message: "Email or Password is INVALID",
      });
    }

    // ✅ Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "3d" }
    );

    // ✅ Set cookie properly (IMPORTANT FIX)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
      maxAge: 3 * 24 * 60 * 60 * 1000, // 3 days
    });

    // ✅ Send response FIRST (fast API)
    res.status(200).json({
      user: {
        _id: user._id,
        email: user.email,
        name: user.name, // fixed typo
      },
      token,
    });

    // ✅ Send email AFTER response (non-blocking)
   await  emailService.sendLoginAlertEmail(user.email, user.name, {
      ip: req.ip,
      device: req.headers["user-agent"],
      location: "India (approx)", // later replace with geo-ip
    }).catch((err) => {
      console.error("Login email failed:", err.message);
    });

  } catch (error) {
    console.error("[LOGIN_ERROR]", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

/**
 * User Logout Controller
 * -POST /api/auth/logout
 */
async function userLogoutController(req, res) {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(400).json({
        message: "User logged out successfully",
      });
    }
    // Add token to blacklist
    
    await tokenBlacklistModel.create({ token:token });
    // Clear cookie
    res.clearCookie("token", "");

    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("[LOGOUT_ERROR]", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}
module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController,
   
}