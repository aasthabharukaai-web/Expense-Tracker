
const express = require("express");
const router = express.Router();

const Transaction = require("../models/Transaction");
const authMiddleware = require("../middleware/authMiddleware");

const {
    checkBudgetAlerts
} = require("../utils/notificationService");

// All routes below require login
router.use(authMiddleware);


// 1. Add a new transaction
router.post("/", async (req, res) => {
    try {
        const { title, amount, type, category, date } = req.body;

        const newTransaction = new Transaction({
            title,
            amount,
            type,
            category,
            date,
            user: req.userId
        });

        const savedTransaction = await newTransaction.save();

        // Check budget alerts after saving an expense.
        if (savedTransaction.type === "expense") {
            try {
                await checkBudgetAlerts({
                    userId: req.userId,
                    category: savedTransaction.category,
                    date: savedTransaction.date
                });
            } catch (notificationError) {
                console.error(
                    "Budget notification error:",
                    notificationError.message
                );
            }
        }

        res.status(201).json({
            message: "Transaction added successfully!",
            transaction: savedTransaction
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to add transaction",
            error: error.message
        });
    }
});


// 2. Get only the logged-in user's transactions
router.get("/", async (req, res) => {
    try {
        const transactions = await Transaction.find({
            user: req.userId
        }).sort({ date: -1 });

        res.status(200).json(transactions);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch transactions",
            error: error.message
        });
    }
});


// 3. Update only the logged-in user's transaction
router.put("/:id", async (req, res) => {
    try {
        const { title, amount, type, category, date } = req.body;

        const existingTransaction = await Transaction.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!existingTransaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        const oldTransaction = existingTransaction.toObject();

        existingTransaction.title = title;
        existingTransaction.amount = amount;
        existingTransaction.type = type;
        existingTransaction.category = category;
        existingTransaction.date = date;

        const updatedTransaction = await existingTransaction.save();

        // Recheck the old budget if the transaction was previously an expense.
        if (oldTransaction.type === "expense") {
            try {
                await checkBudgetAlerts({
                    userId: req.userId,
                    category: oldTransaction.category,
                    date: oldTransaction.date
                });
            } catch (notificationError) {
                console.error(
                    "Old budget notification error:",
                    notificationError.message
                );
            }
        }

        // Recheck the new budget if the updated transaction is an expense.
        if (updatedTransaction.type === "expense") {
            try {
                await checkBudgetAlerts({
                    userId: req.userId,
                    category: updatedTransaction.category,
                    date: updatedTransaction.date
                });
            } catch (notificationError) {
                console.error(
                    "New budget notification error:",
                    notificationError.message
                );
            }
        }

        res.status(200).json({
            message: "Transaction updated successfully!",
            transaction: updatedTransaction
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update transaction",
            error: error.message
        });
    }
});


// 4. Delete only the logged-in user's transaction
router.delete("/:id", async (req, res) => {
    try {
        const deletedTransaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!deletedTransaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        // Recheck the budget after deleting an expense.
        if (deletedTransaction.type === "expense") {
            try {
                await checkBudgetAlerts({
                    userId: req.userId,
                    category: deletedTransaction.category,
                    date: deletedTransaction.date
                });
            } catch (notificationError) {
                console.error(
                    "Budget notification error:",
                    notificationError.message
                );
            }
        }

        res.status(200).json({
            message: "Transaction deleted successfully!"
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to delete transaction",
            error: error.message
        });
    }
});

module.exports = router;
