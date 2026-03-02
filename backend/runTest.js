const sequelize = require('./config/database');
require('dotenv').config();
const Subscription = require('./models/Subscription');
const { morningJob } = require('./jobs/stockJobs');

sequelize.sync().then(async () => {
    try {
        // Find or create test subscription
        const [sub, created] = await Subscription.findOrCreate({
            where: { email: process.env.EMAIL_USER || 'gouranggupta100@gmail.com', stockSymbol: 'AAPL' },
            defaults: {
                isActive: true
            }
        });

        console.log(`Test subscription for ${sub.email} (${sub.stockSymbol}) created or found.`);

        console.log('Manually triggering Morning Update Job...');
        await morningJob();
        console.log('Done triggering job.');
        process.exit(0);
    } catch (err) {
        console.error('Error during test:', err);
        process.exit(1);
    }
});
