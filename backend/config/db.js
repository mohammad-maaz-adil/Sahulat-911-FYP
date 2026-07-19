const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    mongoose.connection.on('error', err => {
      console.error('MongoDB Runtime Error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB Disconnected. Attempting reconnect...');
      setTimeout(connectDB, 5000);
    });

  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('Retrying in 5 seconds...');
    setTimeout(connectDB, 5000);
  }
};

module.exports = connectDB;