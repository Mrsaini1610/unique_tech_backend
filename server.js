require('dotenv').config();
const app = require('./app');
const sequelize = require('./config/sequelize');
require('./models/admin.model');
require('./models/agent.model');
require('./models/category.model');
require('./models/login_activity.model');
require('./models/notification.model');
require('./models/payment_agent.model');
require('./models/payment_customer.model');
require('./models/rating.model');
require('./models/refresh_token.model');
require('./models/service_request.model');
require('./models/subcategory.model');
require('./models/customer.model');
require('./models/online_service.model');




// Sync database


// sequelize.sync({ alter: true }).
//     then(() => console.log('✅ Tables synced')).
//     catch(e => console.error('Sync err', e));


const PORT = process.env.PORT || 4000;
app.listen(PORT, '0.0.0.0', () => console.log('Server running on', PORT));