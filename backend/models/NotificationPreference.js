
const mongoose = require("mongoose");

const notificationPreferenceSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        // Delivery Methods

        inAppEnabled: {
            type: Boolean,
            default: true
        },

        browserEnabled: {
            type: Boolean,
            default: false
        },

        soundEnabled: {
            type: Boolean,
            default: true
        },

        // Notification Types
        budgetAlerts: {
            type: Boolean,
            default: true
        },

        savingsMilestones: {
            type: Boolean,
            default: true
        },

    },
    {
        timestamps: true
    }
);

const NotificationPreference = mongoose.model(
    "NotificationPreference",
    notificationPreferenceSchema
);

module.exports = NotificationPreference;
