
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            required: true
        },

        type: {
            type: String,
            enum: [
                "budget_warning",
                "budget_exceeded",
                "savings_milestone",
                "goal_completed",
                "monthly_summary",
                "general"
            ],
            default: "general"
        },

        isRead: {
            type: Boolean,
            default: false
        },

        dedupeKey: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate notifications for the same user and event.
notificationSchema.index(
    { user: 1, dedupeKey: 1 },
    {
        unique: true,
        partialFilterExpression: {
            dedupeKey: { $type: "string" }
        }
    }
);

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

module.exports = Notification;
