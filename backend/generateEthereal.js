const nodemailer = require('nodemailer');

async function createAccount() {
    let testAccount = await nodemailer.createTestAccount();
    console.log("Ethereal credentials:");
    console.log(`EMAIL_USER=${testAccount.user}`);
    console.log(`EMAIL_PASS=${testAccount.pass}`);
    console.log("Webmail URL: https://ethereal.email");
}

createAccount().catch(console.error);
