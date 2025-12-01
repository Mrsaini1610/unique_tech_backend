
const jwt = require('jsonwebtoken');
const Admin = require('../models/admin.model');
const { hashPassword, comparePassword, generateTempPassword } = require('../utils/password.util');
const { saveBase64File } = require('../utils/fileUpload');

exports.registration = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;


    const exists = await Admin.findOne({
      where: {
        email
      }
    });
    if (exists) {
      return res.status(400).json({
        message: 'Email already registered'
      });
    }

    if (role === 'supportadmin') {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res.status(401).json({
          message: 'Token required'
        });
      }

      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET
        );
        if (decoded.role !== 'superadmin') {
          return res.status(403).json({
            message: 'Only superadmin can create support admin'
          });
        }
      } catch {
        return res.status(401).json({
          message: 'Invalid or expired token'
        });
      }
    }

    // For superadmin — allow without token if first admin
    const adminCount = await Admin.count({
      where: {
        is_deleted: false,
        role: 'superadmin'
      }
    });
    if (adminCount > 0 && role === 'superadmin') {
      return res.status(403).json({
        message: 'Superadmin already exists'
      });
    }

    let finalPassword = password;
    let isTemp = false;

    // Temporary password for supportadmin if not provided
    if (role === 'supportadmin' && !password) {
      finalPassword = generateTempPassword();
      isTemp = true;
    }

    const hashed = await hashPassword(finalPassword);

    const admin = await Admin.create({
      name,
      email,
      phone,
      role: role,
      password: hashed,
      temporaryPassword: isTemp
    });

    res.status(201).json({
      message: `${role || 'superadmin'} registered successfully`,
      tempPassword: isTemp ? finalPassword : undefined,
      data: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }
    });

  } catch (err) {
    console.error('Register Error:', err);
    res.status(500).json({ message: err.message });
  }
};


exports.changePassword = async (req, res) => {
  try {
    const adminId = req.user.id;
    const { oldPassword, newPassword } = req.body;

    const admin = await Admin.findByPk(adminId);

    if (!admin) {
      return res.status(404).json({
        message: 'Admin not found'
      });
    }

    const valid = await comparePassword(oldPassword, admin.password);
    if (!valid) {
      return res.status(401).json({
        message: 'Old password incorrect'
      });
    }

    const hashed = await hashPassword(newPassword);
    await admin.update({
      password: hashed,
      temporaryPassword: false,
      lastPasswordChange: new Date()
    });

    res.json({
      message: 'Password updated successfully'
    });
  } catch (err) {
    console.error('Change Password Error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const adminId = req.user.id;
    const {
      name,
      email,
      gender,
      address,
      city,
      pincode,
      aadhaarNumber,
      aadhaarFront,
      aadhaarBack
    } = req.body;

    const admin = await Admin.findByPk(adminId);

    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    const updateData = { name };
    if (email) updateData.email = email;
    if (gender) updateData.gender = gender;
    if (address) updateData.address = address;

    if (admin.role === 'supportadmin') {
      if (city) updateData.city = city;
      if (pincode) updateData.pincode = pincode;
      if (aadhaarNumber) updateData.aadhaarNumber = aadhaarNumber;

      // Save base64 files
      if (aadhaarFront) {
        const frontPath = await saveBase64File(aadhaarFront, 'supportadmin', 'aadhaarFront');
        updateData.aadhaarFront = frontPath;
      }
      if (aadhaarBack) {
        const backPath = await saveBase64File(aadhaarBack, 'supportadmin', 'aadhaarBack');
        updateData.aadhaarBack = backPath;
      }
    }

    await admin.update(updateData);

    res.json({ message: 'Profile updated successfully', admin });

  } catch (err) {
    console.error('SupportAdmin Update Error:', err);
    res.status(500).json({ message: err.message });
  }
};
