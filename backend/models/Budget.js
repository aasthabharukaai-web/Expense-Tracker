
const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema(
    {
        category: {
            type: String,
            required: true,
            trim: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0.01
        },

        month: {
            type: Number,
            required: true,
            min: 1,
            max: 12
        },

        year: {
            type: Number,
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate budgets for the same category,
// month, year and user.
budgetSchema.index(
    {
        category: 1,
        month: 1,
        year: 1,
        user: 1
    },
    {
        unique: true
    }
);

const Budget = mongoose.model("Budget", budgetSchema);

module.exports = Budget;
