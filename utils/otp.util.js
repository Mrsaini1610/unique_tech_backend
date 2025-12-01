
module.exports.generateOTP = async () => {
  const newOtp = Math.floor(100000 + Math.random() * 900000);
  const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

  

  return {
    status: true,
    otp: newOtp,
    otpExpires: otpExpires,
    message: "OTP sent"
  };
};


module.exports.verifyOTP = async (account, otp) => {
  if (!otp) return { status: false, message: "OTP required" };
  if (account.otp != otp) return { status: false, message: "Invalid OTP" };
  if (new Date() > account.otpExpires)
    return { status: false, message: "OTP expired" };


  return {
    status: true,
    message: "OTP verified"
  };
};

