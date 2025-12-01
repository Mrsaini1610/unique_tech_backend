const Agent = require('../models/agent.model');
const { hashPassword, generateTempPassword, comparePassword } = require('../utils/password.util');
const { saveBase64File } = require('../utils/fileUpload');

exports.registrationAgent = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        message: "Name, Email and Phone are required"
      });
    }

    const emailExists = await Agent.findOne({
      where: { email, is_deleted: false }
    });
    if (emailExists) {
      return res.status(400).json({ message: "Email already exists" });
    }


    const phoneExists = await Agent.findOne({
      where: { phone, is_deleted: false }
    });
    if (phoneExists) {
      return res.status(400).json({ message: "Phone already exists" });
    }


    const agent = await Agent.create({
      name,
      email,
      phone
    });

    return res.status(201).json({
      message: "Agent created successfully",
      data: agent
    });

  } catch (err) {
    console.error("Agent Register Error:", err);
    return res.status(500).json({ message: err.message });
  }
};
exports.updateAgentProfile = async (req, res) => {
  try {
    console.log("Incoming Body: ", req.body);

    const agent = await Agent.findByPk(req.user.id);
    if (!agent) return res.status(404).json({ message: "Agent not found" });

    const {
      name,
      email,
      gender,
      address,
      city,
      pincode,
      aadhaarNumber,
      aadhaarFront,
      aadhaarBack,
      licenseCert,
    } = req.body;


    agent.address = address ?? agent.address;
    agent.gender = gender ?? agent.gender;
    agent.name = name ?? agent.name;
    agent.email = email ?? agent.email;

    agent.aadhaarNumber = aadhaarNumber ?? agent.aadhaarNumber;
    agent.city = city ?? agent.city;
    agent.pincode = pincode ?? agent.pincode;



    if (aadhaarFront && aadhaarFront.startsWith("data:")) {
      agent.aadhaarFront = saveBase64File(aadhaarFront, "Agent", "aadhaarFront");
    }

    if (aadhaarBack && aadhaarBack.startsWith("data:")) {
      agent.aadhaarBack = saveBase64File(aadhaarBack, "Agent", "aadhaarBack");
    }

    if (licenseCert && licenseCert.startsWith("data:")) {
      agent.licenseCert = saveBase64File(licenseCert, "Agent", "licenseCert");
    }

    await agent.save();

    return res.json({
      message: "Profile updated successfully",
      data: agent
    });

  } catch (err) {
    console.log("ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};


exports.getAgentProfile = async (req, res) => {
  try {
    const agent = await Agent.findByPk(req.user.id);
    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    const BASE_URL = process.env.BASE_URL || "http://localhost:4000/";

    const data = {
      id: agent.id,
      name: agent.name,
      email: agent.email,
      gender: agent.gender,
      
      phone: agent.phone,
      address: agent.address,
      aadhaarNumber: agent.aadhaarNumber,
      city: agent.city,
      pincode: agent.pincode,
      rating: agent.rating,

      aadhaarFront: agent.aadhaarFront ? BASE_URL + agent.aadhaarFront : null,
      aadhaarBack: agent.aadhaarBack ? BASE_URL + agent.aadhaarBack : null,
      licenseCert: agent.licenseCert ? BASE_URL + agent.licenseCert : null,

      createdAt: agent.createdAt,
      updatedAt: agent.updatedAt
    };

    res.json({
      message: "Agent profile fetched successfully",
      data
    });

  } catch (err) {
    console.log("ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};



exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        message: 'Old and new passwords required'
      });
    }

    const agent = await Agent.findByPk(req.user.id);

    if (!agent) {
      return res.status(404).json({
        message: 'Agent Not found'
      });
    }

    const valid = await comparePassword(oldPassword, agent.password);
    if (!valid) {
      return res.status(400).json({ message: 'Incorrect old password' });
    }

    const hashed = await hashPassword(newPassword);
    await agent.update({
      password: hashed,
      temporaryPassword: false,
      lastPasswordChange: new Date()
    });

    res.json({
      message: 'Password updated successfully'
    });
  } catch (err) {
    res.status(500).json({ messageb: err.message });
  }
};


