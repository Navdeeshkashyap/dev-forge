const mongoose = require('mongoose');

// Connects to MongoDB Atlas using the URI from .env.
// Returns a promise so server.js can await it before accepting HTTP requests.
const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGODB_URI);
  console.log(`[db] MongoDB connected — host: ${conn.connection.host}`);
};

module.exports = connectDB;
