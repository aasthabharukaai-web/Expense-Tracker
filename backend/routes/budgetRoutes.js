
const express = require("express");
const router = express.Router();

const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const authMiddleware = require("../middleware/authMiddleware");

// All budget routes require login.
router.use(authMiddleware);


// 1. Add a new budget
router.post("/", async (req, res) => {
    try {
        const { category, amount, month, year } = req.body;

        if (!category || !amount || !month || !year) {
            return res.status(400).json({
                message: "Please provide category, amount, month and year."
            });
        }

        const newBudget = new Budget({
            category,
            amount,
            month,
            year,
            user: req.userId
        });

        const savedBudget = await newBudget.save();

        res.status(201).json({
            message: "Budget created successfully!",
            budget: savedBudget
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "A budget already exists for this category and month."
            });
        }

        res.status(400).json({
            message: "Failed to create budget",
            error: error.message
        });

    }
});


// 2. Get the logged-in user's budgets
router.get("/", async (req, res) => {
    try {

        const budgets = await Budget.find({
            user: req.userId
        }).sort({ year: -1, month: -1 });

        res.status(200).json(budgets);

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch budgets",
            error: error.message
        });

    }
});


// 3. Get budgets with actual spending
router.get("/summary", async (req, res) => {
    try {

        const now = new Date();

        const month = Number(req.query.month) || now.getMonth() + 1;
        const year = Number(req.query.year) || now.getFullYear();

        const budgets = await Budget.find({
            user: req.userId,
            month,
            year
        });

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 1);

        const result = await Promise.all(
            budgets.map(async (budget) => {

                const spending = await Transaction.aggregate([
                    {
                        $match: {
                            user: budget.user,
                            type: "expense",
                            category: budget.category,
                            date: {
                                $gte: startDate,
                                $lt: endDate
                            }
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            totalSpent: { $sum: "$amount" }
                        }
                    }
                ]);

                const spent = spending.length > 0
                    ? spending[0].totalSpent
                    : 0;

                return {
                    ...budget.toObject(),
                    spent,
                    remaining: budget.amount - spent,
                    percentageUsed: budget.amount > 0
                        ? (spent / budget.amount) * 100
                        : 0
                };

            })
        );

        res.status(200).json(result);

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch budget summary",
            error: error.message
        });

    }
});


// 4. Update a budget
router.put("/:id", async (req, res) => {
    try {

        const { category, amount, month, year } = req.body;

        const updatedBudget = await Budget.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                category,
                amount,
                month,
                year
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedBudget) {
            return res.status(404).json({
                message: "Budget not found"
            });
        }

        res.status(200).json({
            message: "Budget updated successfully!",
            budget: updatedBudget
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "A budget already exists for this category and month."
            });
        }

        res.status(400).json({
            message: "Failed to update budget",
            error: error.message
        });

    }
});


// 5. Delete a budget
router.delete("/:id", async (req, res) => {
    try {

        const deletedBudget = await Budget.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!deletedBudget) {
            return res.status(404).json({
                message: "Budget not found"
            });
        }

        res.status(200).json({
            message: "Budget deleted successfully!"
        });

    } catch (error) {

        res.status(400).json({
            message: "Failed to delete budget",
            error: error.message
        });

    }
});


module.exports = router;
