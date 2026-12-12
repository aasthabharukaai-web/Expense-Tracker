
const { Resend } = require("resend");

const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

const sendEmail = async ({ to, subject, html }) => {
    if (!resend) {
        throw new Error("Resend API key is not configured.");
    }

    if (!process.env.EMAIL_FROM) {
        throw new Error("EMAIL_FROM is not configured.");
    }

    if (!to) {
        throw new Error("Recipient email is required.");
    }

    const result = await resend.emails.send({
        from: process.env.EMAIL_FROM,
        to,
        subject,
        html
    });

    if (result.error) {
        throw new Error(result.error.message);
    }

    return result;
};

module.exports = sendEmail;
