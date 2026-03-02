const express = require('express');
const router = express.Router();
const Subscription = require('../models/Subscription');
const { sendEmail } = require('../utils/emailSender');

// Route: Add a new subscription
// POST /api/subscriptions
router.post('/', async (req, res) => {
    try {
        const { email, stockSymbol } = req.body;

        if (!email || !stockSymbol) {
            return res.status(400).json({ error: 'Email and stock symbol are required.' });
        }

        // Check if subscription already exists
        let subscription = await Subscription.findOne({
            where: {
                email: email.toLowerCase(),
                stockSymbol: stockSymbol.toUpperCase()
            }
        });

        if (subscription) {
            if (!subscription.isActive) {
                subscription.isActive = true;
                await subscription.save();

                // Send reactivation email
                const subject = `Subscription Reactivated: ${stockSymbol.toUpperCase()}`;
                const htmlContent = `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2 style="color: #2563eb;">Welcome Back!</h2>
                        <p>Your subscription for <strong>${stockSymbol.toUpperCase()}</strong> has been successfully reactivated.</p>
                        <p>You will now resume receiving daily updates for this stock.</p>
                        <br/>
                        <p>Best regards,<br/>Stock Alerts Team</p>
                    </div>
                `;
                await sendEmail(email, subject, htmlContent);

                return res.status(200).json({ message: 'Subscription reactivated successfully.', subscription });
            }
            return res.status(400).json({ error: 'You are already subscribed to this stock.' });
        }

        subscription = await Subscription.create({
            email,
            stockSymbol,
        });

        // Send new subscription email
        const subject = `Successfully Subscribed: ${stockSymbol.toUpperCase()}`;
        const htmlContent = `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #2563eb;">Subscription Confirmed</h2>
                <p>Hello,</p>
                <p>You have successfully subscribed to daily stock alerts for <strong>${stockSymbol.toUpperCase()}</strong>.</p>
                <p>We will keep you updated with the latest opening and closing prices.</p>
                <br/>
                <p>Best regards,<br/>Stock Alerts Team</p>
            </div>
        `;
        await sendEmail(email, subject, htmlContent);

        res.status(201).json({ message: 'Subscribed successfully!', subscription });

    } catch (err) {
        console.error('Error adding subscription:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// Route: Unsubscribe
// DELETE /api/subscriptions
router.delete('/', async (req, res) => {
    try {
        const { email, stockSymbol } = req.body;

        if (!email || !stockSymbol) {
            return res.status(400).json({ error: 'Email and stock symbol are required.' });
        }

        const subscription = await Subscription.findOne({
            where: {
                email: email.toLowerCase(),
                stockSymbol: stockSymbol.toUpperCase()
            }
        });

        if (!subscription) {
            return res.status(404).json({ error: 'Subscription not found.' });
        }

        subscription.isActive = false;
        await subscription.save();

        res.status(200).json({ message: 'Unsubscribed successfully.', subscription });

    } catch (err) {
        console.error('Error removing subscription:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

const { sendOnDemandUpdate } = require('../jobs/stockJobs');

// Route: Send immediate update
// POST /api/subscriptions/send-now
router.post('/send-now', async (req, res) => {
    try {
        const { email, stockSymbol } = req.body;

        if (!email || !stockSymbol) {
            return res.status(400).json({ error: 'Email and stock symbol are required.' });
        }

        const result = await sendOnDemandUpdate(email, stockSymbol);

        if (result.success) {
            res.status(200).json({ message: result.message });
        } else {
            res.status(400).json({ error: result.message });
        }

    } catch (err) {
        console.error('Error sending immediate update:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

module.exports = router;
