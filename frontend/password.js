
/* ================= CHANGE PASSWORD ================= */

const PASSWORD_API_URL =
    window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
        ? "http://localhost:5000/api"
        : "https://expense-tracker-backend-zuuf.onrender.com/api";

const changePasswordForm =
    document.getElementById("changePasswordForm");

if (changePasswordForm) {

    changePasswordForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const currentPassword =
            document.getElementById("currentPassword").value;

        const newPassword =
            document.getElementById("newPassword").value;

        const confirmNewPassword =
            document.getElementById("confirmNewPassword").value;

        const passwordMessage =
            document.getElementById("passwordMessage");

        const changePasswordButton =
            document.getElementById("changePasswordButton");

        passwordMessage.textContent = "";

        if (newPassword.length < 8) {
            passwordMessage.textContent =
                "New password must contain at least 8 characters.";
            passwordMessage.style.color = "#dc2626";
            return;
        }

        if (newPassword !== confirmNewPassword) {
            passwordMessage.textContent =
                "New password and confirm password do not match.";
            passwordMessage.style.color = "#dc2626";
            return;
        }

        if (currentPassword === newPassword) {
            passwordMessage.textContent =
                "New password must be different from your current password.";
            passwordMessage.style.color = "#dc2626";
            return;
        }

        const token = localStorage.getItem("expenseToken");

        if (!token) {
            passwordMessage.textContent =
                "Session expired. Please log in again.";
            passwordMessage.style.color = "#dc2626";
            return;
        }

        try {

            changePasswordButton.disabled = true;
            changePasswordButton.textContent = "Updating...";

            const response = await fetch(
                `${PASSWORD_API_URL}/auth/change-password`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to change password."
                );
            }

            passwordMessage.textContent =
                data.message || "Password changed successfully!";

            passwordMessage.style.color = "#287a55";

            changePasswordForm.reset();

        } catch (error) {

            passwordMessage.textContent =
                error.message || "Something went wrong.";

            passwordMessage.style.color = "#dc2626";

        } finally {

            changePasswordButton.disabled = false;
            changePasswordButton.textContent = "Update Password";

        }

    });

}
