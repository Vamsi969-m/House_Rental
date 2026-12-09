const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const authRoutes = require("./routes/authRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const reportRoutes = require("./routes/reportRoutes");
const inquiryRoutes = require("./routes/inquiryRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

// Connect MongoDB
connectDB();

// Test Route
app.get("/", (req, res) => {
  res.send("House Rental Website Backend is Running!");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    mongodbConnected: mongoose.connection.readyState === 1,
    googleAuthConfigured: Boolean(
      process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID
    ),
    googleMapsConfigured: Boolean(process.env.GOOGLE_MAPS_API_KEY),
  });
});

app.use("/api/properties", propertyRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/inquiries", inquiryRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "API route not found" });
});

app.use(errorMiddleware);

// Server
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;