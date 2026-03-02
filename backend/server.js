const express = require('express');
const sequelize = require('./config/database');
const cors = require('cors');
require('dotenv').config();
const { initCronJobs } = require('./jobs/stockJobs');
const subscriptionRoutes = require('./routes/subscriptionRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/subscriptions', subscriptionRoutes);

// Database Connection
sequelize.sync().then(() => {
    console.log('Connected to SQLite database and synced schemas');
    // Start Cron Jobs after DB connection
    initCronJobs();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((err) => {
    console.error('Database connection error:', err);
});
