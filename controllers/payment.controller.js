const Payment = require('../models/payment_customer.model');
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { transactionId, status } = req.body;
    const payment = await Payment.findOne({ where: { transactionId } });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    await payment.update({ status });
    res.json({ message: 'Payment status updated', data: payment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


exports.getPaymentByRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const data = await Payment.findOne({ where: { requestId } });
    if (!data) return res.status(404).json({ message: 'No payment found' });
    res.json({ message: 'Payment fetched', data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
