const axios = require('axios');

const testSendNow = async () => {
    try {
        console.log('Calling POST /api/subscriptions/send-now for TSLA...');
        const res = await axios.post('http://localhost:5000/api/subscriptions/send-now', {
            email: 'gouranggupta100@gmail.com',
            stockSymbol: 'TSLA'
        });

        console.log('Response:', res.data);
    } catch (err) {
        console.error('Error:', err.response ? err.response.data : err.message);
    }
};

testSendNow();
