
const mongoose = require("mongoose");

const savingsGoalSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        targetAmount: {
            type: Number,
            required: true,
            min: 0.01
        },

        savedAmount: {
            type: Number,
            default: 0,
            min: 0
        },

        deadline: {
            type: Date,
            default: null
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

const SavingsGoal = mongoose.model("SavingsGoal", savingsGoalSchema);

module.exports = SavingsGoal;
