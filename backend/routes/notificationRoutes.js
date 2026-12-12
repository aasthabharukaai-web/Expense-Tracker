
const express = require("express");
const router = express.Router();

const Notification = require("../models/Notification");
const NotificationPreference = require("../models/NotificationPreference");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);


// 1. GET NOTIFICATION PREFERENCES
router.get("/preferences", async (req, res) => {
    try {
        let preferences = await NotificationPreference.findOne({
            user: req.userId
        });

        if (!preferences) {
            preferences = await NotificationPreference.create({
                user: req.userId
            });
        }

        res.json(preferences);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch notification preferences",
            error: error.message
        });
    }
});


// 2. UPDATE NOTIFICATION PREFERENCES
router.put("/preferences", async (req, res) => {
    try {
        const allowedFields = [
            "inAppEnabled",
            "browserEnabled",
            "soundEnabled",
            "budgetAlerts",
            "savingsMilestones",
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                if (typeof req.body[field] !== "boolean") {
                    return res.status(400).json({
                        message: `${field} must be true or false.`
                    });
                }

                updates[field] = req.body[field];
            }
        }

        const preferences = await NotificationPreference.findOneAndUpdate(
            { user: req.userId },
            {
                $set: updates,
                $setOnInsert: { user: req.userId }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.json({
            message: "Notification preferences updated successfully!",
            preferences
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update notification preferences",
            error: error.message
        });
    }
});


// 3. GET ALL NOTIFICATIONS
router.get("/", async (req, res) => {
    try {
        const notifications = await Notification.find({
            user: req.userId
        }).sort({ createdAt: -1 }).limit(100);

        const unreadCount = await Notification.countDocuments({
            user: req.userId,
            isRead: false
        });

        res.json({
            notifications,
            unreadCount
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch notifications",
            error: error.message
        });
    }
});


// 4. MARK ONE NOTIFICATION AS READ
router.patch("/:id/read", async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                isRead: true
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found."
            });
        }

        res.json({
            message: "Notification marked as read.",
            notification
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update notification",
            error: error.message
        });
    }
});


// 5. MARK ALL NOTIFICATIONS AS READ
router.patch("/read-all", async (req, res) => {
    try {
        await Notification.updateMany(
            {
                user: req.userId,
                isRead: false
            },
            {
                isRead: true
            }
        );

        res.json({
            message: "All notifications marked as read."
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update notifications",
            error: error.message
        });
    }
});

module.exports = router;
