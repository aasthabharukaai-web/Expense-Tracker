
const express = require("express");
const dotenv = require("dotenv");
const dns = require("node:dns");
const cors = require("cors");

const connectDB = require("./config/db");

const transactionRoutes = require("./routes/transactionRoutes");
const authRoutes = require("./routes/authRoutes");

// Load environment variables
dotenv.config();

// Use Google's DNS servers
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// Transaction routes
app.use("/api/transactions", transactionRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Expense Tracker Backend is Running!");
});

// Set port
const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();
