
const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const PendingSignup = require("../models/PendingSignup");

const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const SavingsGoal = require("../models/SavingsGoals");
const Notification = require("../models/Notification");
const NotificationPreference = require("../models/NotificationPreference");

const authMiddleware = require("../middleware/authMiddleware");

const {
    sendSignupOtpEmail
} = require("../utils/otpEmailService");

const OTP_EXPIRY_MINUTES = 5;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;
const OTP_MAX_RESENDS = 3;

// ================= HELPER FUNCTIONS =================

function createOtp() {
    return crypto.randomInt(100000, 1000000).toString();
}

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

function getRemainingCooldown(pendingSignup) {
    const lastUpdated = new Date(pendingSignup.updatedAt).getTime();

    const elapsedSeconds = Math.floor(
        (Date.now() - lastUpdated) / 1000
    );

    return Math.max(
        0,
        OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds
    );
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// ================= SIGN UP: SEND OTP =================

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

        const existingPending = await PendingSignup.findOne({
            email: normalizedEmail
        });

        if (existingPending) {
            const remaining = getRemainingCooldown(existingPending);

            if (remaining > 0) {
                return res.status(429).json({
                    message: `An OTP has already been sent. Please wait ${remaining} seconds before requesting another.`,
                    retryAfter: remaining
                });
            }

            return res.status(400).json({
                message: "Signup verification is already pending. Please use the resend OTP option."
            });
        }

        const otp = createOtp();

        const hashedPassword = await bcrypt.hash(password, 10);
        const otpHash = await bcrypt.hash(otp, 10);

        const pendingSignup = new PendingSignup({
            name: trimmedName,
            email: normalizedEmail,
            password: hashedPassword,
            otpHash,
            expiresAt: new Date(
                Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
            ),
            attempts: 0,
            resendCount: 0
        });

        await pendingSignup.save();

        try {
            await sendSignupOtpEmail({
                to: normalizedEmail,
                name: escapeHtml(trimmedName),
                otp
            });
        } catch (emailError) {
            await PendingSignup.deleteOne({
                _id: pendingSignup._id
            });

            console.error("Signup OTP Email Error:", emailError.message);

            return res.status(500).json({
                message: "Unable to send verification email. Please check the email address or try again later."
            });
        }

        return res.status(200).json({
            message: "Verification code sent to your email address.",
            verificationRequired: true,
            email: normalizedEmail
        });

    } catch (error) {
        console.error("Signup Error:", error);

        return res.status(500).json({
            message: "Server error during signup."
        });
    }
});


// ================= VERIFY SIGNUP OTP =================

router.post("/verify-signup-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (
            typeof email !== "string" ||
            typeof otp !== "string" ||
            !email.trim() ||
            !/^\d{6}$/.test(otp)
        ) {
            return res.status(400).json({
                message: "Please enter a valid six-digit OTP."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const pendingSignup = await PendingSignup.findOne({
            email: normalizedEmail
        });

        if (!pendingSignup) {
            return res.status(400).json({
                message: "No pending signup found. Please sign up again."
            });
        }

        if (pendingSignup.expiresAt <= new Date()) {
            await PendingSignup.deleteOne({
                _id: pendingSignup._id
            });

            return res.status(400).json({
                message: "Your OTP has expired. Please sign up again."
            });
        }

        if (pendingSignup.attempts >= OTP_MAX_ATTEMPTS) {
            return res.status(429).json({
                message: "Too many incorrect attempts. Please request a new OTP."
            });
        }

        pendingSignup.attempts += 1;
        await pendingSignup.save();

        const isOtpCorrect = await bcrypt.compare(
            otp,
            pendingSignup.otpHash
        );

        if (!isOtpCorrect) {
            const remainingAttempts =
                OTP_MAX_ATTEMPTS - pendingSignup.attempts;

            return res.status(400).json({
                message: `Incorrect OTP. ${remainingAttempts} attempt(s) remaining.`
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            await PendingSignup.deleteOne({
                _id: pendingSignup._id
            });

            return res.status(400).json({
                message: "Email is already registered."
            });
        }

        const user = new User({
            name: pendingSignup.name,
            email: pendingSignup.email,
            password: pendingSignup.password
        });

        await user.save();

        await PendingSignup.deleteOne({
            _id: pendingSignup._id
        });

        const token = createToken(user);

        return res.status(201).json({
            message: "Email verified and account created successfully!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("OTP Verification Error:", error);

        res.status(500).json({
            message: "Server error during OTP verification."
        });
    }
});


// ================= RESEND SIGNUP OTP =================

router.post("/resend-signup-otp", async (req, res) => {
    try {
        const { email } = req.body;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "Please provide your email address."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const pendingSignup = await PendingSignup.findOne({
            email: normalizedEmail
        });

        if (!pendingSignup) {
            return res.status(404).json({
                message: "No pending signup found. Please sign up again."
            });
        }

        if (pendingSignup.resendCount >= OTP_MAX_RESENDS) {
            return res.status(429).json({
                message: "You have reached the maximum number of OTP resends. Please sign up again later."
            });
        }

        const remaining = getRemainingCooldown(pendingSignup);

        if (remaining > 0) {
            return res.status(429).json({
                message: `Please wait ${remaining} seconds before requesting another OTP.`,
                retryAfter: remaining
            });
        }

        const otp = createOtp();

        pendingSignup.otpHash = await bcrypt.hash(otp, 10);
        pendingSignup.expiresAt = new Date(
            Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
        );
        pendingSignup.attempts = 0;
        pendingSignup.resendCount += 1;

        await pendingSignup.save();

        try {
            await sendSignupOtpEmail({
                to: pendingSignup.email,
                name: escapeHtml(pendingSignup.name),
                otp
            });
        } catch (emailError) {
            console.error("Resend OTP Email Error:", emailError.message);

            return res.status(500).json({
                message: "Unable to resend OTP. Please try again later."
            });
        }

        return res.status(200).json({
            message: "A new verification code has been sent to your email.",
            verificationRequired: true,
            email: normalizedEmail
        });

    } catch (error) {
        console.error("Resend OTP Error:", error);

        return res.status(500).json({
            message: "Server error while resending OTP."
        });
    }
});


// ================= LOGIN =================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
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

        res.status(200).json({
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

        res.status(500).json({
            message: "Server error during login."
        });
    }
});


// ================= UPDATE PROFILE =================

router.put("/profile", authMiddleware, async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                message: "Name and email are required."
            });
        }

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (!trimmedName) {
            return res.status(400).json({
                message: "Name cannot be empty."
            });
        }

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

        res.status(200).json({
            message: "Profile updated successfully!",
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email
            }
        });

    } catch (error) {
        console.error("Profile Update Error:", error);

        res.status(500).json({
            message: "Server error while updating profile."
        });
    }
});


// ================= CHANGE PASSWORD =================

router.put("/change-password", authMiddleware, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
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

        res.status(200).json({
            message: "Password changed successfully!"
        });

    } catch (error) {
        console.error("Change Password Error:", error);

        res.status(500).json({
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

        // Start a MongoDB transaction.
        session = await User.startSession();

        await session.withTransaction(async () => {

            // Delete all transactions belonging to this user.
            await Transaction.deleteMany({
                user: user._id
            }).session(session);

            // Delete all budgets belonging to this user.
            await Budget.deleteMany({
                user: user._id
            }).session(session);

            // Delete all savings goals belonging to this user.
            await SavingsGoal.deleteMany({
                user: user._id
            }).session(session);

            // Delete all notifications belonging to this user.
            await Notification.deleteMany({
                user: user._id
            }).session(session);

            // Delete notification preferences.
            await NotificationPreference.deleteMany({
                user: user._id
            }).session(session);

            // Finally, delete the user account.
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
