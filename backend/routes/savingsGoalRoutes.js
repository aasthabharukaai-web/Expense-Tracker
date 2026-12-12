
const express = require("express");
const router = express.Router();

const SavingsGoal = require("../models/SavingsGoals");
const authMiddleware = require("../middleware/authMiddleware");

const {
    checkSavingsMilestones
} = require("../utils/notificationService");

// CREATE A SAVINGS GOAL
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { name, targetAmount, deadline } = req.body;

        if (!name || !targetAmount || Number(targetAmount) <= 0) {
            return res.status(400).json({
                message: "Please provide a valid goal name and target amount."
            });
        }

        const goal = await SavingsGoal.create({
            name,
            targetAmount: Number(targetAmount),
            deadline: deadline || null,
            savedAmount: 0,
            user: req.userId
        });

        res.status(201).json({
            message: "Savings goal created successfully!",
            goal
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// GET ALL SAVINGS GOALS
router.get("/", authMiddleware, async (req, res) => {
    try {
        const goals = await SavingsGoal.find({
            user: req.userId
        }).sort({ createdAt: -1 });

        res.json(goals);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// UPDATE SAVINGS GOAL
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const { name, targetAmount, savedAmount, deadline } = req.body;

        const existingGoal = await SavingsGoal.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!existingGoal) {
            return res.status(404).json({
                message: "Savings goal not found."
            });
        }

        const previousSavedAmount = existingGoal.savedAmount;

        if (name !== undefined) {
            existingGoal.name = name.trim();
        }

        if (targetAmount !== undefined) {
            if (Number(targetAmount) <= 0) {
                return res.status(400).json({
                    message: "Target amount must be greater than zero."
                });
            }

            existingGoal.targetAmount = Number(targetAmount);
        }

        if (savedAmount !== undefined) {
            if (Number(savedAmount) < 0) {
                return res.status(400).json({
                    message: "Saved amount cannot be negative."
                });
            }

            existingGoal.savedAmount = Number(savedAmount);
        }

        if (deadline !== undefined) {
            existingGoal.deadline = deadline || null;
        }

        const goal = await existingGoal.save();

        // Check savings milestones after the goal is updated.
        if (savedAmount !== undefined) {
            try {
                await checkSavingsMilestones({
                    goal,
                    previousSavedAmount
                });
            } catch (notificationError) {
                console.error(
                    "Savings notification error:",
                    notificationError.message
                );
            }
        }

        res.json({
            message: "Savings goal updated successfully!",
            goal
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// DELETE SAVINGS GOAL
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const goal = await SavingsGoal.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!goal) {
            return res.status(404).json({
                message: "Savings goal not found."
            });
        }

        res.json({
            message: "Savings goal deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
