const sequelize = require('./config/database');
const { morningJob } = require('./jobs/stockJobs');

sequelize.sync().then(async () => {
    console.log('Manually triggering Morning Update Job...');
    await morningJob();
    console.log('Done triggering job.');
    process.exit(0);
}).catch(err => {
    console.error('Error syncing DB:', err);
    process.exit(1);
});
