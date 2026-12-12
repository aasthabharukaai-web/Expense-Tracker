
const express = require("express");
const dotenv = require("dotenv");

// Load environment variables FIRST
dotenv.config();

const dns = require("node:dns");
const cors = require("cors");

const connectDB = require("./config/db");

// Import routes AFTER loading environment variables
const transactionRoutes = require("./routes/transactionRoutes");
const authRoutes = require("./routes/authRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const savingsGoalRoutes = require("./routes/savingsGoalRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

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

// Budget routes
app.use("/api/budgets", budgetRoutes);

// Savings Goals routes
app.use("/api/savings-goals", savingsGoalRoutes);

// Notification routes
app.use("/api/notifications", notificationRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Expense Tracker Backend is Running!");
});

// Set port
const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();
