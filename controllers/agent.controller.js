const sequelize = require('sequelize');
const { hashPassword, generateTempPassword, comparePassword } = require('../utils/password.util');
const { saveBase64File } = require('../utils/fileUpload');
const { Agent, Category } = require("../models");
const { Op, fn, col, literal, Sequelize } = require("sequelize");
const ServiceRequest = require("../models/service_request.model");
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

    return res.status(200).json({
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


exports.getAgentList = async (req, res) => {
  try {

    const { searchBY } = req.body;
    let searchCondition = { is_deleted: false };

    // 🔍 SEARCH LOGIC (ELSE PART)
    if (searchBY) {

      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(searchBY);
      const isNumber = !isNaN(searchBY);

      if (isEmail) {
        // ✉️ EMAIL
        searchCondition.email = { [Op.like]: `%${searchBY}%` };

      } else if (isNumber) {
        // 🔢 MOBILE
        searchCondition.phone = { [Op.like]: `%${searchBY}%` };

      } else {
        // 🔤 NAME
        searchCondition.name = { [Op.like]: `%${searchBY}%` };
      }
    }

    // ================= AGENT LIST =================
    const agents = await Agent.findAll({
      where: searchCondition,
      attributes: {
        include: [
          [col("category.name"), "category_name"],

          [fn("COUNT", col("serviceRequests.id")), "total_requests"],

          [
            literal(`
              CASE
                WHEN SUM(
                  CASE 
                    WHEN serviceRequests.status IN ('assigned','in_progress','pending','confirmed')
                    THEN 1 ELSE 0
                  END
                ) > 0 THEN 'On Job'
                ELSE 'Available'
              END
            `),
            "agent_status"
          ],

          [
            literal(`
              SUM(CASE 
                WHEN serviceRequests.status = 'completed' THEN 1 ELSE 0 
              END)
            `),
            "completed_count"
          ],

          [
            literal(`
              SUM(CASE 
                WHEN serviceRequests.status IN ('assigned','in_progress','pending','confirmed')
                THEN 1 ELSE 0 
              END)
            `),
            "active_count"
          ],

          [
            literal(`
              SUM(CASE 
                WHEN serviceRequests.status = 'cancelled' THEN 1 ELSE 0 
              END)
            `),
            "cancel_count"
          ]
        ]
      },
      include: [
        {
          model: Category,
          as: "category",
          attributes: []
        },
        {
          model: ServiceRequest,
          as: "serviceRequests",
          attributes: [],
          required: false,
          where: { is_deleted: false }
        }
      ],
      group: ["Agent.id", "category.id"],
      raw: true
    });

    // ================= DASHBOARD TOTALS =================
    const totals = await Agent.findOne({
      where: { is_deleted: false },
      attributes: [
        [fn("COUNT", col("Agent.id")), "total_agents"],

        [
          fn("SUM", literal(`
            CASE 
              WHEN (
                SELECT COUNT(sr.id)
                FROM service_request sr
                WHERE sr.agentId = Agent.id
                  AND sr.is_deleted = 0
                  AND sr.status IN ('assigned','in_progress','pending','confirmed')
              ) = 0 THEN 1 ELSE 0
            END
          `)),
          "total_available_agents"
        ],

        [
          fn("SUM", literal(`
            CASE 
              WHEN (
                SELECT COUNT(sr.id)
                FROM service_request sr
                WHERE sr.agentId = Agent.id
                  AND sr.is_deleted = 0
                  AND sr.status IN ('assigned','in_progress','pending','confirmed')
              ) > 0 THEN 1 ELSE 0
            END
          `)),
          "total_on_job_agents"
        ]
      ],
      raw: true
    });

    res.status(200).json({
      status: true,
      data: agents,
      totals
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};



// exports.getAgentList = async (req, res) => {
//   try {
//     const agents = await Agent.findAll({
//       where: { is_deleted: false },
//       attributes: {
//         include: [
//           [sequelize.col("category.name"), "category_name"]
//         ]
//       },
//       include: [
//         {
//           model: Category,
//           as: "category",
//           attributes: []   // category object hide
//         }
//       ]
//     });

//     res.status(200).json({ status: true, data: agents });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };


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


