
const sendEmail = require("./emailService");

async function sendSignupOtpEmail({ to, name, otp }) {
    const safeName = String(name || "there")
        .replace(/[&<>"']/g, "");

    await sendEmail({
        to,
        subject: "Verify your ExpenseFlow account",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 25px; color: #26352d;">
                <h2 style="color: #287a55;">Welcome to ExpenseFlow!</h2>

                <p>Hello ${safeName},</p>

                <p>Thank you for creating an ExpenseFlow account.</p>

                <p>Your email verification code is:</p>

                <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #287a55; padding: 15px 0;">
                    ${otp}
                </div>

                <p>This code expires in <strong>5 minutes</strong>.</p>

                <p>If you did not request this code, you can ignore this email.</p>

                <hr>

                <p style="font-size: 12px; color: #777;">
                    ExpenseFlow - Personal Finance Management
                </p>
            </div>
        `
    });
}

module.exports = { sendSignupOtpEmail };
