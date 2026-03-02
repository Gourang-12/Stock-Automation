const cron = require('node-cron');
const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance();
const Subscription = require('../models/Subscription');
const { sendEmail } = require('../utils/emailSender');

// In-memory cache for today's opening prices (simplification for comparison)
// Ideally, this should be in a DB if we scale, but for a single instance node app, this works.
const dailyOpeningPrices = {};

const fetchStockPrice = async (symbol) => {
    try {
        const result = await yahooFinance.quote(symbol);
        return {
            price: result.regularMarketPrice,
            currency: result.currency,
            name: result.shortName || symbol,
            open: result.regularMarketOpen,
            previousClose: result.regularMarketPreviousClose,
        };
    } catch (err) {
        console.error(`Error fetching price for ${symbol}:`, err.message);
        return null;
    }
};

// 9:30 AM Morning Update Job
const morningJob = async () => {
    console.log('Running 9:30 AM Morning Update Job...');
    try {
        const subscriptions = await Subscription.findAll({ where: { isActive: true } });
        if (subscriptions.length === 0) return;

        for (const sub of subscriptions) {
            const stockData = await fetchStockPrice(sub.stockSymbol);
            if (stockData) {
                // Store opening price for closing comparison
                dailyOpeningPrices[sub.stockSymbol] = stockData.price; // Or stockData.open if available

                const subject = `Morning Stock Update: ${stockData.name} (${sub.stockSymbol})`;
                const html = `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2>Good Morning!</h2>
            <p>Here is your 9:30 AM update for <strong>${stockData.name}</strong>.</p>
            <p style="font-size: 24px; color: #2563eb;">Current Price: <strong>${stockData.currency} ${stockData.price}</strong></p>
            ${stockData.open ? `<p>Today's Open: ${stockData.currency} ${stockData.open}</p>` : ''}
            <hr />
            <p style="font-size: 12px; color: #999;">You are receiving this because you subscribed via the Stock Automation Tool.</p>
          </div>
        `;
                await sendEmail(sub.email, subject, html);
            }
        }
    } catch (err) {
        console.error('Error in morning job:', err);
    }
};

// 3:30 PM Closing Update Job
const closingJob = async () => {
    console.log('Running 3:30 PM Closing Update Job...');
    try {
        const subscriptions = await Subscription.findAll({ where: { isActive: true } });
        if (subscriptions.length === 0) return;

        for (const sub of subscriptions) {
            const stockData = await fetchStockPrice(sub.stockSymbol);
            if (stockData) {
                const morningPrice = dailyOpeningPrices[sub.stockSymbol] || stockData.open || stockData.previousClose;

                let color = '#333';
                let direction = '';
                const difference = stockData.price - morningPrice;
                const percentChange = ((difference) / morningPrice * 100).toFixed(2);

                if (difference > 0) {
                    color = '#16a34a'; // Green
                    direction = 'Up 📈';
                } else if (difference < 0) {
                    color = '#dc2626'; // Red
                    direction = 'Down 📉';
                }

                const subject = `Closing Stock Update: ${stockData.name} (${sub.stockSymbol}) - ${direction}`;
                const html = `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
              <h2>Market Closed!</h2>
              <p>Here is your 3:30 PM closing update and comparison for <strong>${stockData.name}</strong>.</p>
              
              <table style="width: 100%; max-width: 400px; border-collapse: collapse; margin-top: 15px;">
                <tr>
                    <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Closing Price:</strong></td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 18px;"><strong>${stockData.currency} ${stockData.price}</strong></td>
                </tr>
                <tr>
                    <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Morning Price:</strong></td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee;">${stockData.currency} ${morningPrice}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Change:</strong></td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; color: ${color};">
                        <strong>${direction} ${stockData.currency} ${Math.abs(difference).toFixed(2)} (${percentChange}%)</strong>
                    </td>
                </tr>
              </table>
  
              <hr style="margin-top: 30px;" />
              <p style="font-size: 12px; color: #999;">You are receiving this because you subscribed via the Stock Automation Tool.</p>
            </div>
          `;
                await sendEmail(sub.email, subject, html);
            }
        }
    } catch (err) {
        console.error('Error in closing job:', err);
    }
};

const initCronJobs = () => {
    // 9:30 AM IST is '30 9 * * 1-5' (Mon-Fri)
    cron.schedule('30 9 * * 1-5', morningJob, {
        scheduled: true,
        timezone: "Asia/Kolkata"
    });

    // 3:30 PM IST is '30 15 * * 1-5' (Mon-Fri)
    cron.schedule('30 15 * * 1-5', closingJob, {
        scheduled: true,
        timezone: "Asia/Kolkata"
    });

    console.log('Cron jobs initialized for 9:30 AM and 3:30 PM IST (Mon-Fri)');
};

// On-Demand Update Function
const sendOnDemandUpdate = async (email, stockSymbol) => {
    console.log(`Sending on-demand update to ${email} for ${stockSymbol}...`);
    try {
        const stockData = await fetchStockPrice(stockSymbol);
        if (stockData) {
            const subject = `On-Demand Stock Update: ${stockData.name} (${stockSymbol})`;
            const html = `
                <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                    <h2>Stock Update Configured!</h2>
                    <p>Here is your on-demand update for <strong>${stockData.name}</strong>.</p>
                    <p style="font-size: 24px; color: #2563eb;">Current Price: <strong>${stockData.currency} ${stockData.price}</strong></p>
                    ${stockData.open ? `<p>Today's Open: ${stockData.currency} ${stockData.open}</p>` : ''}
                    <hr />
                    <p style="font-size: 12px; color: #999;">You requested this immediate update via the Stock Automation Tool.</p>
                </div>
            `;
            await sendEmail(email, subject, html);
            return { success: true, message: `Update sent to ${email} for ${stockSymbol}` };
        } else {
            return { success: false, message: `Could not fetch price for ${stockSymbol}` };
        }
    } catch (err) {
        console.error('Error in on-demand update:', err);
        return { success: false, message: 'Internal error generating update.' };
    }
};

module.exports = {
    initCronJobs,
    morningJob, // Exported for manual testing
    closingJob,  // Exported for manual testing
    sendOnDemandUpdate // Exported for API use
};
