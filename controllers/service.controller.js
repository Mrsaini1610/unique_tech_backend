const ServiceRequest = require('../models/service_request.model');
const OnlineService = require('../models/online_service.model');
const Category = require('../models/category.model');
const SubCategory = require('../models/subcategory.model');
const Payment = require('../models/payment_customer.model');
const Customer = require('../models/customer.model');
const Agent = require('../models/agent.model');
const otpUtil = require('../utils/otp.util');
const { Op } = require("sequelize");


exports.createService = async (req, res) => {
  const t = await ServiceRequest.sequelize.transaction();
  try {
    const { categoryId, subCategoryId, serviceType, issueDescription, pincode, payment } = req.body;
    const userId = req.user.id;

    if (!categoryId || !subCategoryId || !serviceType)
      return res.status(400).json({ message: 'Required fields missing' });
    const request = await ServiceRequest.create({
      userId, categoryId, subCategoryId, serviceType, issueDescription, pincode
    }, { transaction: t });

    if (payment && payment.amount && payment.method) {
      await Payment.create({
        requestId: request.id,
        userId,
        amount: payment.amount,
        method: payment.method,
        status: 'success', 
        transactionId: payment.transactionId || `TXN-${Date.now()}`,
        paymentDate: new Date()
      }, { transaction: t });
    }

    await t.commit();

    await notify.createAndSend({
      userId,
      title: 'Service Request Created',
      message: `Your ${serviceType} service request #${request.id} created successfully with payment ₹${payment?.amount || 0}.`
    });

    res.status(201).json({
      message: 'Service booked successfully',
      data: request,
      payment: payment || null
    });

  } catch (err) {
    await t.rollback();
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


exports.assignAgent = async (req, res) => {
  try {
    const { requestId, agentId } = req.body;

    const request = await ServiceRequest.findByPk(requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    request.agentId = agentId;
    request.status = 'assigned';
    await request.save();

    const agent = await Agent.findByPk(agentId);
    await notify.createAndSend({
      userId: agentId,
      title: 'New Service Assigned',
      message: `You are assigned to request #${request.id}`
    });

    res.json({ message: 'Agent assigned successfully', data: request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.startService = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { meetLink, scheduledDate, scheduledTime, durationMinutes } = req.body;
    const agentId = req.user.id;

    const request = await ServiceRequest.findByPk(requestId);
    if (!request || request.agentId !== agentId)
      return res.status(404).json({ message: 'Invalid request or access denied' });

    request.status = 'in_progress';
    request.startTime = new Date();

    if (request.serviceType === 'offline') {
      const otp = otpUtil.generateOtp(6);
      const hashed = await otpUtil.hashOtp(otp);
      request.otp = hashed;

      await notify.createAndSend({
        userId: request.userId,
        title: 'OTP for Service Start',
        message: `Use OTP ${otp} to start your service #${request.id}`
      });
    } else {
      await OnlineService.create({
        requestId: request.id,
        agentId,
        meetLink,
        scheduledDate,
        scheduledTime,
        durationMinutes
      });
    }

    await request.save();
    res.json({ message: 'Service started successfully', data: request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.completeService = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { otp } = req.body;
    const agentId = req.user.id;

    const request = await ServiceRequest.findByPk(requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (request.serviceType === 'offline') {
      const valid = await otpUtil.verifyOtp(otp, request.otp);
      if (!valid) return res.status(401).json({ message: 'Invalid OTP' });
    }

    request.status = 'completed';
    request.endTime = new Date();
    request.duration = Math.round((request.endTime - request.startTime) / 60000);
    await request.save();

    res.json({ message: 'Service completed successfully', data: request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getAllRequestsAdmin = async (req, res) => {
  try {
    const today = new Date().setHours(0, 0, 0, 0);

   
    const totalRequests = await ServiceRequest.count();
    const todayRequests = await ServiceRequest.count({
      where: { createdAt: { [Op.gte]: today } }
    });
    const totalInProgress = await ServiceRequest.count({
      where: { status: "in_progress" }
    });
    const totalCompleted = await ServiceRequest.count({
      where: { status: "completed" }
    });

   
const reqs = await ServiceRequest.findAll({
  attributes: { exclude: [] }, // <-- ServiceRequest ke sare fields automatically milenge
  include: [
    { 
      model: Customer, 
      as: "customer", 
      attributes: ["name", "email", "phone"]   // <-- only selected fields
    },
    { 
      model: Agent, 
      as: "agent", 
      attributes: ["name", "phone","email"]            // <-- only selected fields
    },
    { 
      model: Category, 
      as: "category", 
      attributes: ["name"]                     // <-- only name
    },
    { 
      model: SubCategory, 
      as: "subCategory", 
      attributes: ["name"]                     // <-- only name
    }
  ],
  raw: true,
  nest: false
});

// flatten keys (customer.name → customer_name)
const finalList = reqs.map(r => {
  const obj = {};
  for (let k in r) {
    obj[k.replace(/\./g, "_")] = r[k];
  }
  return obj;
});




    res.status(200).json({
      totals: {
        totalRequests,
        todayRequests,
        totalInProgress,
        totalCompleted
      },
      list: finalList
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getAgentRequests = async (req, res) => {
  try {
    const agentId = req.user.id;

    const today = new Date().setHours(0, 0, 0, 0);

    // ---------- TOTALS ----------
    const totalRequests = await ServiceRequest.count({
      where: { agentId }
    });

    const todayRequests = await ServiceRequest.count({
      where: {
        agentId,
        createdAt: { [Op.gte]: today }
      }
    });

    const totalInProgress = await ServiceRequest.count({
      where: { agentId, status: "in_progress" }
    });

    const totalCompleted = await ServiceRequest.count({
      where: { agentId, status: "completed" }
    });

    // ---------- LIST ----------
    const requests = await ServiceRequest.findAll({
      where: { agentId },
      include: [
        { model: Customer, as: "customer", attributes: ["id", "name", "email", "phone"] },
        { model: Category, as: "category", attributes: ["id", "name"] },
        { model: SubCategory, as: "subCategory", attributes: ["id", "name"] }
      ],
      order: [["createdAt", "DESC"]]
    });

    res.json({
      totals: {
        totalRequests,
        todayRequests,
        totalInProgress,
        totalCompleted
      },
      list: requests
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

