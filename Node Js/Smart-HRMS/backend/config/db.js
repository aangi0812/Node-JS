const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/smart_hrms';
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    await Attendance.syncIndexes();
    console.log('MongoDB connected and attendance indexes synced');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
