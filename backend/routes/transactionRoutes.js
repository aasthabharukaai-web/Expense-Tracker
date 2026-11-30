
const express = require("express");
const router = express.Router();

const Transaction = require("../models/Transaction");
const authMiddleware = require("../middleware/authMiddleware");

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

        const updatedTransaction = await Transaction.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                title,
                amount,
                type,
                category,
                date
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTransaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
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
