const mongoose = require("mongoose");

const RETRY_DELAY_MS = 5000;

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error("MongoDB Connection Failed: MONGO_URI is not configured.");
    return;
  }

  try {
    const connection = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      `MongoDB Connected: ${connection.connection.host}`
    );
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    console.error(
      `Retrying MongoDB connection in ${RETRY_DELAY_MS / 1000} seconds.`
    );
    setTimeout(connectDB, RETRY_DELAY_MS);
  }
};

module.exports = connectDB;