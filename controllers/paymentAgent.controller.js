// const PaymentAgent = require('../models/payment_agent.model');
// const Notification = require('../models/notification.model');

// exports.createPayment = async (req, res) => {
//   try {
//     const { agentId, requestId, amount, paidByAdminId } = req.body;

//     const payment = await PaymentAgent.create({
//       agentId,
//       requestId,
//       amount,
//       paidByAdminId,
//       status: 'paid',
//     });

//     await Notification.create({
//       userId: agentId,
//       title: 'Payment Received',
//       message: `You received ₹${amount} for Request ID: ${requestId}`,
//     });

//     res.status(201).json({ message: 'Agent payment created successfully', data: payment });
//   } catch (error) {
//     res.status(500).json({ message: 'Error creating payment', error: error.message });
//   }
// };

// exports.getPayments = async (req, res) => {
//   try {
//     const payments = await PaymentAgent.findAll({
//       include: ['agent', 'request', 'admin'],
//       order: [['createdAt', 'DESC']],
//     });
//     res.json({ data: payments });
//   } catch (error) {
//     res.status(500).json({ message: 'Error fetching payments', error: error.message });
//   }
// };
