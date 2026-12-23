const mongoose = require('mongoose');
const User = require('../models/userModel');
const Task = require('../models/Task');

module.exports = async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([User.init(), Task.init()]);
  console.log('MongoDB Connected: ' + mongoose.connection.name);
};
