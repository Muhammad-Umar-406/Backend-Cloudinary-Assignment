require("dotenv").config();
const express = require("express");
const connectDB = require("./src/config/db.js");
const imageRoutes = require("./src/routes/imageRoutes.js");
const errorHandler = require("./src/middleware/errorHandler.js");

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/images", imageRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Image Upload API is running ✅" });
});

// Error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
