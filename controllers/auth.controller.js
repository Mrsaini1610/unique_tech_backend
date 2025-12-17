const { hashPassword, comparePassword } = require('../utils/password.util');
const { generateToken } = require('../utils/token.util');
const Admin = require('../models/admin.model');
const Agent = require('../models/agent.model');
const Customer = require('../models/customer.model');
const LoginActivity = require('../models/login_activity.model');
const otpService = require("../utils/otp.util");
// exports.registration = async (req, res) => {
//   try {
//     const { name, email, gender, phone, address, city, pincode } = req.body;


//    const resOtp = await otpService.generateOTP(); 
//     if (!resOtp.status) {
//       return res.status(500).json({ message: "Failed to send OTP" });
//     }

//     const otp = resOtp.otp;
//     const otpExpires = resOtp.otpExpires;

//     // Create user (temporary)
//     const user = await User.create({
//       name,
//       email,
//       gender,
//       phone,
//       address,
//       city,
//       pincode,
//       otp,
//       otpExpires,
//       isVerified: false
//     });

//     console.log("OTP:", resOtp.otp);

//     return res.status(200).json({ status: true, message: resOtp.message, role: "user", Otp: resOtp.otp });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

exports.registration = async (req, res) => {
  try {
    const { name, email, gender, phone, address, city, pincode } = req.body;


  let customer = await Customer.findOne({
      where: {
        [Op.and]: [
          { isVerified: false },
          {
            [Op.or]: [{ email }, { phone }]
          }
        ]
      }
    });

  
    const resOtp = await otpService.generateOTP();
    if (!resOtp.status) {
      return res.status(500).json({ message: "Failed to send OTP" });
    }

    const otp = resOtp.otp;
    const otpExpires = resOtp.otpExpires;

   
    if (customer) {
      await customer.update({
        name,
        email,
        gender,
        phone,
        address,
        city,
        pincode,
        otp,
        otpExpires,
        isVerified: false
      });

      console.log("OTP Updated for Existing User:", otp);

      return res.status(200).json({
        status: true,
        message: resOtp.message,
        role: "customer",
        otp: otp
      });
    }

  
    customer = await Customer.create({
      name,
      email,
      gender,
      phone,
      address,
      city,
      pincode,
      otp,
      otpExpires,
      isVerified: false
    });

    console.log("New User OTP:", otp);

    return res.status(200).json({
      status: true,
      message: resOtp.message,
      role: "customer",
      otp: otp
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { phone, otp, action } = req.body;

    if (!phone) return res.status(400).json({ message: "Phone required" });


    let account = await Admin.findOne({ where: { phone, is_deleted: false } });
    let role = null;

    if (account) {
      role = account.role;
    } else {
      account = await Agent.findOne({ where: { phone, is_deleted: false } });
      if (account) role = "agent";
    }

    if (!account) {
      account = await Customer.findOne({ where: { phone, is_deleted: false,isVerified:true } });
      if (account) role = "coustomer";
    }

    if (!account) {
      return res.status(200).json({ status: false, type: "error",token:null, message: "Phone not registered" });
    }

    if (action === "send" || action === "resend") {
      const resOtp = await otpService.generateOTP();
      if (!resOtp.status) return res.status(500).json({ message: "Failed to send OTP" });
      account.otp = resOtp.otp;
      account.otpExpires = resOtp.otpExpires;
      await account.save();

      console.log("OTP:", resOtp.otp);

      return res.json({ status: true, type: "send", message: resOtp.message, role: account.role, Otp: resOtp.otp });
    }


    if (action === "verify") {
      const verify = await otpService.verifyOTP(account, otp);
      if (!verify.status) return res.status(400).json(verify);

      account.otp = null;
      account.otpExpires = null;
      account.lastLogin = new Date();
      await account.save();

      const token = generateToken({ id: account.id, role });

      await LoginActivity.create({
        userType: role,
        userId: account.id,
        ipAddress: req.ip,
        device: req.headers["user-agent"],
      });

      let incompleteFields = [];

      if (role === "agent") {
        if (!account.isPhoneVerified) incompleteFields.push("PhoneVerified");
        if (!account.isEmailVerified) incompleteFields.push("EmailVerified");
        if (!account.address) incompleteFields.push("address");
        if (!account.aadhaarNumber) incompleteFields.push("aadhaarNumber");
        if (!account.aadhaarFront) incompleteFields.push("aadhaarFront");
        if (!account.aadhaarBack) incompleteFields.push("aadhaarBack");
        if (!account.licenseCert) incompleteFields.push("licenseCert");
      }

      if (role === "customer") {
        if (!account.phone) incompleteFields.push("phone");
        if (!account.address) incompleteFields.push("address");
      }

      return res.json({
        status: true,
        type: "verify",
        message: "OTP Verified, Login Successful",
        role,
        token,
        user: {
          id: account.id,
          name: account.name,
          phone: account.phone,
          role,
          incompleteFields
        }
      });
    }

    res.status(400).json({ message: "Invalid action" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.logout = async (req, res) => {
  try {
    const { userId } = req.body;
    await recordLogout(userId);
    res.json({
      message: 'Logout successful'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
