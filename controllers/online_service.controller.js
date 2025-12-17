
const OnlineService = require('../models/online_service.model');
const Request = require('../models/service_request.model');
const Agent = require('../models/agent.model');
const Customer = require('../models/Customer.model');
// const notify = require('../utils/notify.util');

exports.createOnlineService = async (req, res) => {
  try {
    const { requestId, agentId, meetLink, scheduledDate, scheduledTime, durationMinutes, remarks } = req.body;


    if (!requestId || !agentId || !meetLink) {
      return res.status(400).json({
        message: 'requestId, agentId, and meetLink are required.'
      });
    }


    const request = await Request.findByPk(requestId);
    if (!request) {
      return res.status(400).json({
        message: 'Invalid requestId: Request not found.'
      });
    }

    const agent = await Agent.findByPk(agentId);
    if (!agent) {
      return res.status(400).json({
        message: 'Invalid agentId: Agent not found.'

      });
    }

    const newSession = await OnlineService.create({
      requestId,
      agentId,
      meetLink,
      scheduledDate: scheduledDate || new Date(),
      scheduledTime: scheduledTime || new Date().toTimeString().split(' ')[0],
      durationMinutes: durationMinutes || 30,
      remarks: remarks || null
    });


    const coustomer = await Customer.findByPk(request.userId);
    if (Customer) {
      await notify.createAndSend({
        userId: user.id,
        email: user.email,
        phone: user.phone,
        title: "Online Service Scheduled",
        message: `Your online service is scheduled. Join link: ${meetLink}`
      });
    }

    await notify.createAndSend({
      userId: agent.id,
      email: agent.email,
      phone: agent.phone,
      title: "New Online Service Assigned",
      message: `Join link: ${meetLink}`
    });

    return res.status(201).json({
      message: "Online service created successfully.",
      data: newSession
    });
  } catch (err) {
    console.error(" Error in createOnlineService:", err);
    res.status(500).json({ message: err.message });
  }
};


exports.getAllOnlineServices = async (req, res) => {
  try {
    const data = await OnlineService.findAll({
      where: { is_deleted: false },
      include: ["request", "agent"]
    });
    res.json({ message: "Fetched all online services", data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


exports.getOnlineServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await OnlineService.findByPk(id, {
      include: ["request", "agent"]
    });
    if (!data) {
      return res.status(404).json({
        message: "Not found"
      });
    }
    res.json({ message: "Fetched online service", data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


exports.updateOnlineService = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const service = await OnlineService.findByPk(id);
    if (!service) return res.status(404).json({ message: "Not found" });

    await service.update(updates);
    res.json({ message: "Online service updated", data: service });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.deleteOnlineService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await OnlineService.findByPk(id);
    if (!service) return res.status(404).json({ message: "Not found" });

    service.is_deleted = true;
    await service.save();
    res.json({ message: "Online service deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
