// controllers/user.controller.js
const { Op } = require('sequelize');
const Customer = require('../models/Customer.model');
const { hashPassword, comparePassword } = require('../utils/password.util');
const jwt = require('jsonwebtoken');
const LoginActivity = require('../models/login_activity.model');
const otpService = require("../utils/otp.util");

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

exports.checkUserEmailExists = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const exists = await Customer.findOne({ where: { email, is_deleted: false, isVerified: true } });

    return res.status(200).json({
      exists: !!exists,
      message: exists ? "Email already registered" : "Email available"
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.checkUserPhoneExists = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone is required" });
    }


    const exists = await Customer.findOne({ where: { phone ,is_deleted: false, isVerified: true } });

    return res.status(200).json({
      exists: !!exists,
      message: exists ? "Phone already registered" : "Phone available"
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.verifyOTPResend = async (req, res) => {
  try {
    const { phone, otp, action } = req.body;
    if (action === "verify") {
      console.log("Verifying OTP for phone:", phone, "with OTP:", otp);
      const customer = await Customer.findOne({ where: { phone, is_deleted: false } });
      if (!customer) return res.status(404).json({ message: "Customer not found" });

      const resVerify = await otpService.verifyOTP(customer, otp);
      console.log("OTP verification result:", resVerify);
      if (resVerify.status) {

        customer.isVerified = true;
        customer.otp = null;
        customer.otpExpires = null;
        await customer.save();
        return res.status(200).json({ status: true, message: "OTP verified successfully" });
      }
    }
    if (action === "resend") {
      const customer = await Customer.findOne({ where: { phone, is_deleted: false } });
      if (!customer) return res.status(404).json({ message: "Customer not found" });

      const resOtp = await otpService.generateOTP();
      if (!resOtp.status) return res.status(500).json({ message: "Failed to send OTP" });

      customer.otp = resOtp.otp;
      customer.otpExpires = resOtp.otpExpires;
      await customer.save();

      console.log("OTP:", resOtp.otp);

      return res.status(200).json({ status: true, message: resOtp.message, Otp: resOtp.otp });
    }

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const customerId = req.user?.id;
    if (!customerId) return res.status(401).json({ message: 'Unauthorized' });

    const { name, phone, address, city, pincode } = req.body;
    const customer = await Customer.findByPk(customerId);
    if (!customer || customer.is_deleted) return res.status(404).json({ message: 'Customer not found' });

    customer.name = name ?? customer.name;
    customer.phone = phone ?? customer.phone;
    customer.address = address ?? customer.address;
    customer.city = city ?? customer.city;
    customer.pincode = pincode ?? customer.pincode;

    await customer.save();
    return res.json({ message: 'Profile updated successfully', data: { id: customer.id, name: customer.name, email: customer.email } });
  } catch (e) {
    console.error('Update profile error', e);
    return res.status(500).json({ message: 'Server error' });
  }
};


exports.DeleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const requester = req.user;

    if (requester.role === 'customer' && requester.id != id) {
      return res.status(403).json({ message: 'You can delete only your own account' });
    }

    const customer = await Customer.findByPk(id);
    if (!customer || customer.is_deleted) {
      return res.status(404).json({ message: 'Customer not found or already deleted' });
    }

    await customer.update({ is_deleted: true });
    res.json({ message: 'Customer deleted successfully (soft delete)' });
  } catch (err) {
    console.error('Soft delete error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }

};


exports.listUsers = async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    const where = { is_deleted: false };
    if (q) {
      where[Op.or] = [
        { name: { [Op.like]: `%${q}%` } },
        { email: { [Op.like]: `%${q}%` } },
        { phone: { [Op.like]: `%${q}%` } },
      ];
    }
    const offset = (page - 1) * limit;
    const users = await User.findAndCountAll({ where, limit: parseInt(limit), offset: parseInt(offset), order: [['createdAt', 'DESC']] });
    return res.json({ message: 'Users fetched', data: users });
  } catch (e) {
    console.error('List users error', e);
    return res.status(500).json({ message: 'Server error' });
  }
};
