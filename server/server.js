require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    const server = app.listen(port, () => {
      console.log(`DevPulse API listening on port ${port}`);
    });

    const shutdown = () => {
      server.close(() => process.exit(0));
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error(`Failed to connect to MongoDB: ${error.message}`);
    process.exitCode = 1;
  }
}

startServer();
