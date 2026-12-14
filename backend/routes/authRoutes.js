
const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const SavingsGoal = require("../models/SavingsGoals");
const Notification = require("../models/Notification");
const NotificationPreference = require("../models/NotificationPreference");

const authMiddleware = require("../middleware/authMiddleware");

// ================= HELPER FUNCTIONS =================

function createToken(user) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    return jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
}


// ================= SIGN UP =================

router.post("/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name: trimmedName,
            email: normalizedEmail,
            password: hashedPassword
        });

        await user.save();

        const token = createToken(user);

        return res.status(201).json({
            message: "Account created successfully!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Signup Error:", error);

        // Handle duplicate email if two signup requests happen together.
        if (error.code === 11000) {
            return res.status(400).json({
                message: "Email is already registered."
            });
        }

        return res.status(500).json({
            message: "Server error during signup."
        });
    }
});


// ================= LOGIN =================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Please enter email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password."
            });
        }

        const token = createToken(user);

        return res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            message: "Server error during login."
        });
    }
});


// ================= UPDATE PROFILE =================

router.put("/profile", authMiddleware, async (req, res) => {
    try {
        const { name, email } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            !name.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                message: "Name and email are required."
            });
        }

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: req.userId }
        });

        if (existingUser) {
            return res.status(400).json({
                message: "This email is already being used."
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.userId,
            {
                name: trimmedName,
                email: normalizedEmail
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        return res.status(200).json({
            message: "Profile updated successfully!",
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email
            }
        });

    } catch (error) {
        console.error("Profile Update Error:", error);

        return res.status(500).json({
            message: "Server error while updating profile."
        });
    }
});


// ================= CHANGE PASSWORD =================

router.put("/change-password", authMiddleware, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            !currentPassword ||
            !newPassword
        ) {
            return res.status(400).json({
                message: "Please provide your current and new password."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must contain at least 8 characters."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "Your new password must be different from your current password."
            });
        }

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Your current password is incorrect."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        return res.status(200).json({
            message: "Password changed successfully!"
        });

    } catch (error) {
        console.error("Change Password Error:", error);

        return res.status(500).json({
            message: "Server error while changing password."
        });
    }
});


// ================= DELETE ACCOUNT =================

router.delete("/delete-account", authMiddleware, async (req, res) => {
    let session;

    try {
        const { currentPassword } = req.body;

        if (
            typeof currentPassword !== "string" ||
            !currentPassword
        ) {
            return res.status(400).json({
                message: "Please enter your current password."
            });
        }

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Your current password is incorrect."
            });
        }

        session = await User.startSession();

        await session.withTransaction(async () => {

            await Transaction.deleteMany({
                user: user._id
            }).session(session);

            await Budget.deleteMany({
                user: user._id
            }).session(session);

            await SavingsGoal.deleteMany({
                user: user._id
            }).session(session);

            await Notification.deleteMany({
                user: user._id
            }).session(session);

            await NotificationPreference.deleteMany({
                user: user._id
            }).session(session);

            await User.deleteOne({
                _id: user._id
            }).session(session);
        });

        return res.status(200).json({
            message: "Your account and all associated data have been permanently deleted."
        });

    } catch (error) {
        console.error("Account Deletion Error:", error);

        return res.status(500).json({
            message: "Unable to delete your account. Please try again later."
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
});


// ================= EXPORT ROUTER =================

module.exports = router;
