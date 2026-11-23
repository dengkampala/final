const mongoose = require('mongoose');
const env = require('./environment');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      // Auto-reconnect settings
      heartbeatFrequencyMS: 10000,
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4 — avoids IPv6 fallback delays
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    console.log('Retrying in 5 seconds...');
    setTimeout(connectDB, 5000); // Auto-retry instead of crashing
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected — attempting to reconnect...');
  setTimeout(connectDB, 3000);
});

mongoose.connection.on('error', (err) => {
  console.error(`MongoDB error: ${err}`);
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected');
});

module.exports = connectDB;
