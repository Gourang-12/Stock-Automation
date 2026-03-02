const YahooFinance = require('yahoo-finance2').default;

async function testFetch() {
    try {
        console.log('Fetching AAPL...');
        const result = await YahooFinance.quote('AAPL');
        console.log('Success:', result.regularMarketPrice);
    } catch (err) {
        console.error('Fetch error:', err.message);
        console.error(err.stack);
    }
}
testFetch();
