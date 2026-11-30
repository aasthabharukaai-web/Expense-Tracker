
const mongoose = require("mongoose");

// Define the structure of a transaction
const transactionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0.01
        },

        type: {
            type: String,
            enum: ["income", "expense"],
            required: true
        },

        category: {
            type: String,
            required: true
        },

        date: {
            type: Date,
            default: Date.now
        },

        // Connect this transaction to its owner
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

// Create the Transaction model
const Transaction = mongoose.model("Transaction", transactionSchema);

module.exports = Transaction;
