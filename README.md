# Stock Automation Tool (MERN Stack)

A full-stack application that allows users to subscribe to daily stock market updates. It fetches real-time stock prices and sends automated emails using Gmail at 9:30 AM (Opening) and 3:30 PM (Closing).

## Architecture
- **Frontend**: React (Vite), TailwindCSS v4
- **Backend**: Node.js, Express, node-cron
- **Database**: SQLite (via Sequelize)

## Features
- Subscribe to specific stock symbols (e.g., AAPL for US markets, RELIANCE.NS for Indian markets).
- Receive an opening email at 9:30 AM IST with current morning prices.
- Receive a closing email at 3:30 PM IST with closing prices, comparing to the morning price and showing percentage change.
- Unsubscribe from alerts easily.

## Prerequisites
1. **Node.js** installed on your machine.
2. (Optional) DB Viewer like DB Browser for SQLite to view the created database file.
3. A **Gmail App Password**. Since direct password login is disabled by Google, you need to generate an App Password in your Google Account settings (Security > 2-Step Verification > App Passwords).

## Setup & Running

### 1. Backend Setup
1. Open a terminal and navigate to the \`backend\` folder:
   \`\`\`bash
   cd "d:/STOCK AUTOMATION/backend"
   \`\`\`
2. Install dependencies (already done if initialized by the assistant):
   \`\`\`bash
   npm install
   \`\`\`
3. Create a \`.env\` file in the \`backend\` folder with the following contents:
   \`\`\`env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/stock-automation
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_16_digit_app_password
   \`\`\`
4. Start the backend server:
   \`\`\`bash
   node server.js
   \`\`\`

### 2. Frontend Setup
1. Open a new terminal and navigate to the \`frontend\` folder:
   \`\`\`bash
   cd "d:/STOCK AUTOMATION/frontend"
   \`\`\`
2. Install dependencies (already done):
   \`\`\`bash
   npm install
   \`\`\`
3. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`
   The UI should be available at \`http://localhost:5173\`.

## Important Notes on Timings
- The cron jobs are configured to run at 9:30 AM and 3:30 PM **IST (Asia/Kolkata)**.
- If you want to change the timezone, edit \`backend/jobs/stockJobs.js\` and change the \`timezone\` string.
