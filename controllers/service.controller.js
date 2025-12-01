const ServiceRequest = require('../models/service_request.model');
const OnlineService = require('../models/online_service.model');
const User = require('../models/user.model');
const Agent = require('../models/agent.model');
const otpUtil = require('../utils/otp.util');
// const notify = require('../utils/notify.util'); 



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
