const express = require('express'); 
const app = express();
const cors = require("cors");
const path = require("path");
app.use(cors({
  origin: "*",  
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  
}));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use("/assets", express.static(path.join(__dirname, "assets")));
 app.use(express.json()); 
 app.use((req, res, next) => {
  console.log(`[Request] ${req.method} ${req.url}`);
  next();
});

 app.get('/', (req, res) => res.json({ status: 'ok' })); 
 app.use('/api/auth', require('./routes/auth.routes'));
 app.use('/api/admin', require('./routes/admin.routes'));
  app.use('/api/agent', require('./routes/agent.routes'));
 app.use("/api/category", require("./routes/category.routes"));
// app.use("/api/subcategory", require("./routes/subcategory.routes"));
app.use("/api/payment/agent", require("./routes/paymentAgent.routes"));
app.use('/api/service', require('./routes/service.routes'));
app.use('/api/payments', require('./routes/payment.routes'));
// app.use('/api/notifications', require('./routes/notifications.routes'))
app.use('/api/online-services', require('./routes/online_service.routes'));
app.use('/api/user', require('./routes/user.routes'));

  app.use('/api/test', require('./routes/test.routes'));

  app.use((err, req, res, next) => {
  console.error('[API Error]:', err);
  res.status(500).json({ status: false, message: err.message });
});
  module.exports = app;