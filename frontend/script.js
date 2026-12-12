/* ================= API CONFIGURATION ================= */

/* ================= API REQUEST HEADERS ================= */

function getToken() {
    return localStorage.getItem("expenseToken");
}

function getHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + getToken()
    };
}
const API_URL =
    window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
        ? `${window.location.protocol}//${window.location.hostname}:5000/api`
        : "https://expense-tracker-backend-zuuf.onrender.com/api";

/* ================= CURRENCY PREFERENCES ================= */

const supportedCurrencies = {
    INR: "en-IN",
    USD: "en-US",
    EUR: "de-DE",
    GBP: "en-GB",
    AED: "en-AE"
};

let selectedCurrency = localStorage.getItem("expenseCurrency") || "INR";

if (!Object.prototype.hasOwnProperty.call(supportedCurrencies, selectedCurrency)) {
    selectedCurrency = "INR";
}

function formatMoney(amount) {
    return new Intl.NumberFormat(
        supportedCurrencies[selectedCurrency],
        {
            style: "currency",
            currency: selectedCurrency,
            maximumFractionDigits: 2
        }
    ).format(Number(amount) || 0);
}

function formatCompactMoney(amount) {
    return new Intl.NumberFormat(
        supportedCurrencies[selectedCurrency],
        {
            style: "currency",
            currency: selectedCurrency,
            notation: "compact",
            maximumFractionDigits: 1
        }
    ).format(Number(amount) || 0);
}

function getCurrencySymbol() {
    const parts = new Intl.NumberFormat(
        supportedCurrencies[selectedCurrency],
        {
            style: "currency",
            currency: selectedCurrency
        }
    ).formatToParts(0);

    return parts.find((part) => part.type === "currency")?.value || selectedCurrency;
}

function updateCurrencyLabels() {
    const currencyCodeElements = document.querySelectorAll("[data-currency-code]");
    const currencySymbolElements = document.querySelectorAll("[data-currency-symbol]");

    currencyCodeElements.forEach((element) => {
        element.textContent = selectedCurrency;
    });

    currencySymbolElements.forEach((element) => {
        element.textContent = getCurrencySymbol();
    });

    const savedAmountLabel = document.querySelector(
        'label[for="goalSavedAmount"]'
    );

    if (savedAmountLabel) {
        savedAmountLabel.textContent =
            `Amount Already Saved (${selectedCurrency})`;
    }
}

function initializeCurrencySettings() {
    const currencySelect = document.getElementById("currencySelect");
    const currencyMessage = document.getElementById("currencyMessage");

    if (!currencySelect) return;

    currencySelect.value = selectedCurrency;
    updateCurrencyLabels();

    currencySelect.addEventListener("change", () => {
        const newCurrency = currencySelect.value;

        if (!Object.prototype.hasOwnProperty.call(supportedCurrencies, newCurrency)) {
            currencySelect.value = selectedCurrency;
            return;
        }

        selectedCurrency = newCurrency;

        localStorage.setItem("expenseCurrency", selectedCurrency);

        updateCurrencyLabels();

        // Refresh all displayed amounts without changing stored data.
        displayTransactions();
        updateSummary();

        displayBudgetSummary(budgets);
        displayBudgets(budgets);

        displayGoalSummary(savingsGoals);
        displaySavingsGoals(savingsGoals);

        const analyticsPage = document.getElementById("analyticsPage");

        if (analyticsPage && !analyticsPage.classList.contains("hidden")) {
            renderAnalytics();
        }

        if (currencyMessage) {
            currencyMessage.textContent =
                `Currency preference saved: ${selectedCurrency}`;
        }
    });
}


/* ================= AUTHENTICATION ELEMENTS ================= */

const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginForm = document.getElementById("loginFormElement");
const signupForm = document.getElementById("signupFormElement");

const loginContainer = document.getElementById("loginForm");
const signupContainer = document.getElementById("signupForm");

const authMessage = document.getElementById("authMessage");
/* ================= SIGNUP OTP ELEMENTS ================= */

const otpVerificationForm = document.getElementById("otpVerificationForm");
const otpForm = document.getElementById("otpForm");
const otpInput = document.getElementById("signupOtp");
const otpMessage = document.getElementById("otpMessage");
const resendOtpButton = document.getElementById("resendOtpButton");

let pendingSignupEmail = "";


/* ================= DASHBOARD ELEMENTS ================= */

const transactionForm = document.getElementById("transactionForm");
const transactionList = document.getElementById("transactionList");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionCount = document.getElementById("transactionCount");

let transactions = [];
let editingTransactionId = null;


/* ================= ANALYTICS CHARTS ================= */

let incomeExpenseChart = null;
let categoryChart = null;
let monthlyTrendChart = null;

const analyticsPeriod = document.getElementById("analyticsPeriod");


/* ================= BUDGET ELEMENTS ================= */

const budgetForm = document.getElementById("budgetForm");
const budgetList = document.getElementById("budgetList");

let budgets = [];
let editingBudgetId = null;


/* ================= SAVINGS GOALS ELEMENTS ================= */

const goalForm = document.getElementById("goalForm");
const goalList = document.getElementById("goalList");

let savingsGoals = [];
let editingGoalId = null;


/* ================= USER INFORMATION ================= */

function getSavedUser() {
    try {
        return JSON.parse(localStorage.getItem("expenseUser")) || null;
    } catch {
        localStorage.removeItem("expenseUser");
        return null;
    }
}

/* ================= NOTIFICATION PREFERENCES ================= */

let notificationPreferences = {
    inAppEnabled: true,
    browserEnabled: false,
    soundEnabled: true,
    budgetAlerts: true,
    savingsMilestones: true,
};

async function loadNotificationPreferences() {
    if (!getToken()) return;

    const message = document.getElementById(
        "notificationPreferencesMessage"
    );

    try {
        const response = await fetch(
            `${API_URL}/notifications/preferences`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );

        if (response.status === 401) {
            alert("Your session has expired. Please login again.");
            logout();
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load notification preferences."
            );
        }

        const preferences = data.preferences || data;

        notificationPreferences = {
            inAppEnabled: preferences.inAppEnabled ?? true,
            browserEnabled: preferences.browserEnabled ?? false,
            soundEnabled: preferences.soundEnabled ?? true,
            budgetAlerts: preferences.budgetAlerts ?? true,
            savingsMilestones: preferences.savingsMilestones ?? true,
        };

        document.getElementById("inAppNotifications").checked =
            notificationPreferences.inAppEnabled;

        document.getElementById("browserNotifications").checked =
            notificationPreferences.browserEnabled;

        document.getElementById("soundNotifications").checked =
            notificationPreferences.soundEnabled;

        document.getElementById("budgetNotifications").checked =
            notificationPreferences.budgetAlerts;

        document.getElementById("savingsNotifications").checked =
            notificationPreferences.savingsMilestones;

        // If browser permission was revoked, turn off the browser preference.
        if (
            notificationPreferences.browserEnabled &&
            (
                !("Notification" in window) ||
                Notification.permission !== "granted"
            )
        ) {
            notificationPreferences.browserEnabled = false;

            document.getElementById("browserNotifications").checked = false;
        }

        if (message) {
            message.textContent = "";
        }

    } catch (error) {
        console.error("Notification preferences error:", error);

        if (message) {
            message.textContent = error.message;
            message.style.color = "#d9534f";
        }
    }
}


/* ================= BROWSER NOTIFICATION PERMISSION ================= */

const browserNotificationsCheckbox = document.getElementById(
    "browserNotifications"
);

if (browserNotificationsCheckbox) {
    browserNotificationsCheckbox.addEventListener("change", async () => {
        const message = document.getElementById(
            "notificationPreferencesMessage"
        );

        if (!browserNotificationsCheckbox.checked) {
            notificationPreferences.browserEnabled = false;
            return;
        }

        if (!("Notification" in window)) {
            browserNotificationsCheckbox.checked = false;

            if (message) {
                message.textContent =
                    "Your browser does not support desktop notifications.";
                message.style.color = "#d9534f";
            }

            return;
        }

        try {
            let permission = Notification.permission;

            if (permission === "default") {
                permission = await Notification.requestPermission();
            }

            if (permission === "granted") {
                notificationPreferences.browserEnabled = true;

                if (message) {
                    message.textContent =
                        "Browser permission granted. Click Save to apply this preference.";
                    message.style.color = "#287a55";
                }
            } else {
                browserNotificationsCheckbox.checked = false;
                notificationPreferences.browserEnabled = false;

                if (message) {
                    message.textContent =
                        "Browser notifications are blocked. Allow them in your browser's site settings.";
                    message.style.color = "#d9534f";
                }
            }

        } catch (error) {
            browserNotificationsCheckbox.checked = false;
            notificationPreferences.browserEnabled = false;

            if (message) {
                message.textContent =
                    "Unable to request browser notification permission.";
                message.style.color = "#d9534f";
            }

            console.error("Browser permission error:", error);
        }
    });
}


/* ================= SAVE NOTIFICATION PREFERENCES ================= */

async function saveNotificationPreferences() {
    const message = document.getElementById(
        "notificationPreferencesMessage"
    );

    const saveButton = document.getElementById(
        "saveNotificationPreferences"
    );

    if (!getToken()) {
        if (message) {
            message.textContent = "Please login to save your preferences.";
            message.style.color = "#d9534f";
        }
        return;
    }

    const browserCheckbox = document.getElementById("browserNotifications");

    // Do not save browser notifications as enabled without permission.
    if (
        browserCheckbox.checked &&
        (
            !("Notification" in window) ||
            Notification.permission !== "granted"
        )
    ) {
        browserCheckbox.checked = false;

        if (message) {
            message.textContent =
                "Please allow browser notifications before enabling this option.";
            message.style.color = "#d9534f";
        }

        return;
    }

    const preferences = {
        inAppEnabled: document.getElementById("inAppNotifications").checked,
        browserEnabled: browserCheckbox.checked,
        soundEnabled: document.getElementById("soundNotifications").checked,
        budgetAlerts: document.getElementById("budgetNotifications").checked,
        savingsMilestones: document.getElementById("savingsNotifications").checked,
    };

    const originalButtonText = saveButton
        ? saveButton.textContent
        : "Save Notification Preferences";

    if (saveButton) {
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";
    }

    if (message) {
        message.textContent = "";
    }

    try {
        const response = await fetch(
            `${API_URL}/notifications/preferences`,
            {
                method: "PUT",
                headers: getHeaders(),
                body: JSON.stringify(preferences)
            }
        );

        if (response.status === 401) {
            alert("Your session has expired. Please login again.");
            logout();
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to save notification preferences."
            );
        }

        notificationPreferences = { ...preferences };

        if (message) {
            message.textContent =
                "Notification preferences saved successfully!";
            message.style.color = "#287a55";
        }

    } catch (error) {
        console.error("Saving notification preferences failed:", error);

        if (message) {
            message.textContent = error.message;
            message.style.color = "#d9534f";
        }

    } finally {
        if (saveButton) {
            saveButton.disabled = false;
            saveButton.textContent = originalButtonText;
        }
    }
}


/* ================= NOTIFICATION SETTINGS EVENTS ================= */

const saveNotificationButton = document.getElementById(
    "saveNotificationPreferences"
);

if (saveNotificationButton) {
    saveNotificationButton.addEventListener(
        "click",
        saveNotificationPreferences
    );
}



/* ================= AUTHENTICATION SWITCHING ================= */
document.getElementById("showLogin").addEventListener("click", () => {
    loginContainer.classList.remove("hidden");
    signupContainer.classList.add("hidden");

    if (otpVerificationForm) {
        otpVerificationForm.classList.add("hidden");
    }

    authMessage.textContent = "";

    if (otpMessage) {
        otpMessage.textContent = "";
    }
});

document.getElementById("showSignup").addEventListener("click", () => {
    signupContainer.classList.remove("hidden");
    loginContainer.classList.add("hidden");

    if (otpVerificationForm) {
        otpVerificationForm.classList.add("hidden");
    }

    authMessage.textContent = "";

    if (otpMessage) {
        otpMessage.textContent = "";
    }
});


/* ================= SIGNUP ================= */

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    authMessage.textContent = "Sending verification code...";
    authMessage.style.color = "";

    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Signup failed.");
        }

        if (!data.verificationRequired) {
            throw new Error("The server did not request email verification.");
        }

        pendingSignupEmail = data.email || email.toLowerCase();

        signupContainer.classList.add("hidden");
        loginContainer.classList.add("hidden");

        if (!otpVerificationForm) {
            throw new Error("OTP verification form was not found in index.html.");
        }

        otpVerificationForm.classList.remove("hidden");

        if (otpInput) {
            otpInput.value = "";
            otpInput.focus();
        }

        authMessage.textContent = "";
        otpMessage.textContent =
            `A six-digit verification code has been sent to ${pendingSignupEmail}.`;

        otpMessage.style.color = "#287a55";

    } catch (error) {
        authMessage.textContent = error.message;
        authMessage.style.color = "#d9534f";

        console.error("Signup error:", error);
    }
});
/* ================= VERIFY SIGNUP OTP ================= */

if (otpForm) {
    otpForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const otp = otpInput.value.trim();

        if (!pendingSignupEmail) {
            otpMessage.textContent =
                "Signup session not found. Please sign up again.";

            otpMessage.style.color = "#d9534f";
            return;
        }

        if (!/^\d{6}$/.test(otp)) {
            otpMessage.textContent =
                "Please enter a valid six-digit verification code.";

            otpMessage.style.color = "#d9534f";
            return;
        }

        const verifyButton = document.getElementById("verifyOtpButton");

        if (verifyButton) {
            verifyButton.disabled = true;
            verifyButton.textContent = "Verifying...";
        }

        otpMessage.textContent = "Verifying your email...";
        otpMessage.style.color = "";

        try {
            const response = await fetch(
                `${API_URL}/auth/verify-signup-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: pendingSignupEmail,
                        otp
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "OTP verification failed."
                );
            }

            saveLoginDetails(data);

            pendingSignupEmail = "";

            otpForm.reset();
            signupForm.reset();

            otpVerificationForm.classList.add("hidden");

            otpMessage.textContent = "";

            showDashboard();

            alert("Email verified! Your ExpenseFlow account has been created successfully.");

        } catch (error) {
            otpMessage.textContent = error.message;
            otpMessage.style.color = "#d9534f";

            console.error("OTP verification error:", error);

        } finally {
            if (verifyButton) {
                verifyButton.disabled = false;
                verifyButton.textContent = "Verify Email";
            }
        }
    });
}
/* ================= RESEND SIGNUP OTP ================= */

if (resendOtpButton) {
    resendOtpButton.addEventListener("click", async () => {

        if (!pendingSignupEmail) {
            otpMessage.textContent =
                "Signup session not found. Please sign up again.";

            otpMessage.style.color = "#d9534f";
            return;
        }

        resendOtpButton.disabled = true;
        resendOtpButton.textContent = "Sending...";

        otpMessage.textContent = "Requesting a new verification code...";
        otpMessage.style.color = "";

        try {
            const response = await fetch(
                `${API_URL}/auth/resend-signup-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: pendingSignupEmail
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to resend OTP.");
            }

            otpMessage.textContent = data.message;
            otpMessage.style.color = "#287a55";

            if (otpInput) {
                otpInput.value = "";
                otpInput.focus();
            }

        } catch (error) {
            otpMessage.textContent = error.message;
            otpMessage.style.color = "#d9534f";

            console.error("Resend OTP error:", error);

        } finally {
            resendOtpButton.disabled = false;
            resendOtpButton.textContent = "Resend OTP";
        }
    });
}


/* ================= LOGIN ================= */

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    authMessage.textContent = "Logging in...";

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        saveLoginDetails(data);
        loginForm.reset();
        showDashboard();

    } catch (error) {
        authMessage.textContent = error.message;
        console.error("Login error:", error);
    }
});


/* ================= SAVE LOGIN DETAILS ================= */

function saveLoginDetails(data) {
    if (!data.token || !data.user) {
        throw new Error("The server did not return valid login details.");
    }

    localStorage.setItem("expenseToken", data.token);

    localStorage.setItem(
        "expenseUser",
        JSON.stringify(data.user)
    );
}


/* ================= SHOW DASHBOARD ================= */

function showDashboard() {
    const user = getSavedUser();

    if (!user || !getToken()) {
        logout();
        return;
    }

    authSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");

    document.getElementById("welcomeUser").textContent = user.name;
    document.getElementById("sidebarUserName").textContent = user.name;

    updateCurrencyLabels();

    showPage("overviewPage");

    loadTransactions();
    loadBudgets();
    loadSavingsGoals();
    loadNotificationPreferences().then(() => loadNotifications());
}



/* ================= SIDEBAR NAVIGATION ================= */

const pageMap = {
    overview: "overviewPage",
    transactions: "transactionsPage",
    analytics: "analyticsPage",
    budgets: "budgetsPage",
    goals: "goalsPage",
    profile: "profileSection",
    settings: "settingsPage"
};

function showPage(pageKey) {

    // Convert sidebar names into actual HTML section IDs.
    const actualPageId = pageMap[pageKey] || pageKey;

    const selectedPage = document.getElementById(actualPageId);

    // Do not hide existing content if the requested page is missing.
    if (!selectedPage) {
        console.error("Page not found:", actualPageId);
        return;
    }

    // Hide all dashboard pages.
    document.querySelectorAll(".dashboard-page").forEach(page => {
        page.classList.add("hidden");
    });

    // Show the selected page.
    selectedPage.classList.remove("hidden");

    // Update active sidebar option.
    const activeKey = Object.keys(pageMap).find(
        key => pageMap[key] === actualPageId
    ) || pageKey;

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");

        if (item.dataset.page === activeKey) {
            item.classList.add("active");
        }
    });

    // Load page-specific data.
    if (actualPageId === "profileSection") {
        loadProfileDetails();
    }

    if (actualPageId === "analyticsPage") {
        renderAnalytics();
    }

    if (actualPageId === "budgetsPage") {
        loadBudgets();
    }

    if (actualPageId === "goalsPage") {
        loadSavingsGoals();
    }

    if (actualPageId === "settingsPage") {
        updateCurrencyLabels();
        loadNotificationPreferences();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

/* SIDEBAR CLICK EVENTS */

document.addEventListener("click", function (event) {

    const button = event.target.closest(".nav-item[data-page]");

    if (!button) return;

    showPage(button.dataset.page);

});



/* ================= PROFILE DETAILS ================= */

function loadProfileDetails() {
    const user = getSavedUser();

    if (!user) return;

    document.getElementById("profileNameInput").value = user.name || "";
    document.getElementById("profileEmailInput").value = user.email || "";

    const profileMessage = document.getElementById("profileMessage");
    profileMessage.textContent = "";
    profileMessage.style.color = "";
}

document.getElementById("profileForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const nameInput = document.getElementById("profileNameInput");
    const emailInput = document.getElementById("profileEmailInput");
    const profileMessage = document.getElementById("profileMessage");
    const saveButton = document.querySelector('#profileForm button[type="submit"]');

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();

    profileMessage.textContent = "";
    profileMessage.style.color = "";

    if (!name) {
        profileMessage.textContent = "Please enter your full name.";
        profileMessage.style.color = "#d9534f";
        nameInput.focus();
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        profileMessage.textContent = "Please enter a valid email address.";
        profileMessage.style.color = "#d9534f";
        emailInput.focus();
        return;
    }

    if (!saveButton) {
        profileMessage.textContent = "Could not find the Save Changes button.";
        profileMessage.style.color = "#d9534f";
        return;
    }

    saveButton.disabled = true;
    const originalButtonText = saveButton.textContent;
    saveButton.textContent = "Saving...";

    try {
        const response = await fetch(`${API_URL}/auth/profile`, {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify({ name, email })
        });

        let data = {};
        try {
            data = await response.json();
        } catch (_) {
            data = {};
        }

        if (response.status === 401) {
            alert("Your session has expired. Please login again.");
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to update profile.");
        }

        // Supports the API response whether it returns { user: {...} }
        // or returns the updated { id, name, email } object directly.
        const updatedUser = data.user || data.profile || data;

        if (!updatedUser || !updatedUser.name || !updatedUser.email) {
            throw new Error("The server response did not contain updated profile details.");
        }

        const currentUser = getSavedUser() || {};
        const savedUser = {
            ...currentUser,
            ...updatedUser,
            name: updatedUser.name,
            email: updatedUser.email
        };

        localStorage.setItem("expenseUser", JSON.stringify(savedUser));

        const welcomeUser = document.getElementById("welcomeUser");
        const sidebarUserName = document.getElementById("sidebarUserName");

        if (welcomeUser) welcomeUser.textContent = savedUser.name;
        if (sidebarUserName) sidebarUserName.textContent = savedUser.name;

        nameInput.value = savedUser.name;
        emailInput.value = savedUser.email;

        profileMessage.textContent = "Profile updated successfully!";
        profileMessage.style.color = "#287a55";

    } catch (error) {
        profileMessage.textContent = error.message || "Something went wrong while updating your profile.";
        profileMessage.style.color = "#d9534f";
        console.error("Profile update error:", error);

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = originalButtonText || "Save Changes";
    }
});

document.getElementById("closeProfileButton").addEventListener("click", () => {
    showPage("overviewPage");
});


/* ================= LOGOUT ================= */


/* ================= DELETE ACCOUNT ================= */

const deleteAccountForm = document.getElementById("deleteAccountForm");

if (deleteAccountForm) {
    deleteAccountForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const passwordInput = document.getElementById(
            "deleteAccountPassword"
        );

        const message = document.getElementById(
            "deleteAccountMessage"
        );

        const deleteButton = document.getElementById(
            "deleteAccountButton"
        );

        const currentPassword = passwordInput.value;

        if (!currentPassword.trim()) {
            message.textContent = "Please enter your current password.";
            message.style.color = "#d9534f";
            passwordInput.focus();
            return;
        }

        const confirmed = confirm(
            "WARNING: Are you absolutely sure you want to permanently delete your ExpenseFlow account and ALL associated data? This action cannot be undone."
        );

        if (!confirmed) {
            return;
        }

        const originalButtonText = deleteButton.textContent;

        deleteButton.disabled = true;
        deleteButton.textContent = "Deleting Account...";

        message.textContent = "";
        message.style.color = "";

        try {
            const response = await fetch(
                `${API_URL}/auth/delete-account`,
                {
                    method: "DELETE",
                    headers: getHeaders(),
                    body: JSON.stringify({
                        currentPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to delete your account."
                );
            }

            message.textContent =
                "Your account has been permanently deleted.";

            message.style.color = "#287a55";

            deleteAccountForm.reset();

            alert(
                "Your ExpenseFlow account and associated data have been deleted successfully."
            );

            logout();

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "#d9534f";

            console.error("Account deletion error:", error);

        } finally {
            deleteButton.disabled = false;
            deleteButton.textContent = originalButtonText;
        }
    });
}


document.getElementById("logoutButton").addEventListener("click", logout);

function logout() {
    localStorage.removeItem("expenseToken");
    localStorage.removeItem("expenseUser");

    transactions = [];
    budgets = [];
    savingsGoals = [];

    editingTransactionId = null;
    editingBudgetId = null;
    editingGoalId = null;

    destroyAnalyticsCharts();

    authSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");

    loginContainer.classList.remove("hidden");
    signupContainer.classList.add("hidden");

    authMessage.textContent = "";

    transactionList.innerHTML = "";
    transactionForm.reset();
    budgetForm.reset();
    goalForm.reset();

    document.getElementById("submitButton").textContent = "Add Transaction";

    resetBudgetForm();
    resetGoalForm();

    displayBudgetSummary([]);
    displayGoalSummary([]);

    updateSummary();
    showPage("overviewPage");

    previousNotificationIds = null;

    notificationPreferences = {
        inAppEnabled: true,
        browserEnabled: false,
        soundEnabled: true,
        budgetAlerts: true,
        savingsMilestones: true,
    };
}


/* ================= FETCH TRANSACTIONS ================= */

async function loadTransactions() {
    if (!getToken()) return;

    try {
        const response = await fetch(`${API_URL}/transactions`, {
            method: "GET",
            headers: getHeaders()
        });

        if (response.status === 401) {
            alert("Your session has expired. Please login again.");
            logout();
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load transactions");
        }

        transactions = Array.isArray(data)
            ? data
            : (data.transactions || []);

        displayTransactions();

        if (budgetList) {
            loadBudgets();
        }

    } catch (error) {
        console.error("Error loading transactions:", error);
    }
}


/* ================= DISPLAY TRANSACTIONS ================= */

function displayTransactions() {
    if (!transactionList) {
        console.error("Transaction list element was not found in index.html.");
        return;
    }

    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML =
            "<p>No transactions found. Add your first transaction!</p>";
    }

    transactions.forEach((transaction) => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("h3");
        title.textContent = transaction.title;

        const info = document.createElement("p");
        info.textContent =
            transaction.category + " | " +
            formatTransactionDate(transaction.date);

        details.appendChild(title);
        details.appendChild(info);

        const amount = document.createElement("span");

        amount.className =
            transaction.type === "income"
                ? "transaction-income"
                : "transaction-expense";

        amount.textContent =
            (transaction.type === "income" ? "+" : "-") +
            formatMoney(transaction.amount);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editTransaction(transaction._id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction._id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        item.appendChild(details);
        item.appendChild(amount);
        item.appendChild(actions);

        transactionList.appendChild(item);
    });

    if (transactionCount) {
        transactionCount.textContent = transactions.length;
    }

    updateSummary();
}


/* ================= DATE HELPERS ================= */

function parseTransactionDate(dateValue) {
    if (!dateValue) return null;

    if (dateValue instanceof Date) {
        return isNaN(dateValue.getTime()) ? null : dateValue;
    }

    const dateString = String(dateValue);
    const dateOnlyMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (dateOnlyMatch) {
        const year = Number(dateOnlyMatch[1]);
        const month = Number(dateOnlyMatch[2]) - 1;
        const day = Number(dateOnlyMatch[3]);

        const date = new Date(year, month, day);

        return isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(dateValue);

    return isNaN(date.getTime()) ? null : date;
}

function formatTransactionDate(dateValue) {
    const date = parseTransactionDate(dateValue);

    if (!date) return "Invalid date";

    return date.toLocaleDateString("en-IN");
}


/* ================= UPDATE SUMMARY ================= */

function updateSummary() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((transaction) => {
        if (transaction.type === "income") {
            totalIncome += Number(transaction.amount);
        } else if (transaction.type === "expense") {
            totalExpense += Number(transaction.amount);
        }
    });

    const balance = totalIncome - totalExpense;

    const formattedIncome = formatMoney(totalIncome);
    const formattedExpense = formatMoney(totalExpense);
    const formattedBalance = formatMoney(balance);

    incomeElement.textContent = formattedIncome;
    expenseElement.textContent = formattedExpense;
    balanceElement.textContent = formattedBalance;

    document.getElementById("overviewIncome").textContent = formattedIncome;
    document.getElementById("overviewExpense").textContent = formattedExpense;
    document.getElementById("overviewBalance").textContent = formattedBalance;
    document.getElementById("overviewCount").textContent = transactions.length;

    const analyticsPage = document.getElementById("analyticsPage");

    if (analyticsPage && !analyticsPage.classList.contains("hidden")) {
        renderAnalytics();
    }
}


/* ================= ADD OR UPDATE TRANSACTION ================= */

transactionForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const transactionData = {
        title: document.getElementById("title").value,
        amount: Number(document.getElementById("amount").value),
        type: document.getElementById("type").value,
        category: document.getElementById("category").value,
        date: document.getElementById("date").value
    };

    try {
        let response;

        if (editingTransactionId) {
            response = await fetch(
                `${API_URL}/transactions/${editingTransactionId}`,
                {
                    method: "PUT",
                    headers: getHeaders(),
                    body: JSON.stringify(transactionData)
                }
            );
        } else {
            response = await fetch(`${API_URL}/transactions`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(transactionData)
            });
        }

        const data = await response.json();

        if (response.status === 401) {
            alert("Please login again.");
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Transaction failed");
        }

        alert(data.message || "Transaction saved successfully!");

        transactionForm.reset();
        editingTransactionId = null;

        document.getElementById("submitButton").textContent =
            "Add Transaction";

        await loadTransactions();
        await loadNotifications();

    } catch (error) {
        alert(error.message);
    }
});


/* ================= EDIT TRANSACTION ================= */

function editTransaction(id) {
    const transaction = transactions.find((item) => item._id === id);

    if (!transaction) return;

    document.getElementById("title").value = transaction.title;
    document.getElementById("amount").value = transaction.amount;
    document.getElementById("type").value = transaction.type;
    document.getElementById("category").value = transaction.category;

    const transactionDate = parseTransactionDate(transaction.date);

    if (transactionDate) {
        const year = transactionDate.getFullYear();
        const month = String(transactionDate.getMonth() + 1).padStart(2, "0");
        const day = String(transactionDate.getDate()).padStart(2, "0");

        document.getElementById("date").value =
            `${year}-${month}-${day}`;
    }

    editingTransactionId = id;

    document.getElementById("submitButton").textContent =
        "Update Transaction";

    showPage("transactionsPage");

    transactionForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


/* ================= DELETE TRANSACTION ================= */

async function deleteTransaction(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/transactions/${id}`, {
            method: "DELETE",
            headers: getHeaders()
        });

        const data = await response.json();

        if (response.status === 401) {
            alert("Please login again.");
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Delete failed");
        }

        alert(data.message || "Transaction deleted successfully!");

        await loadTransactions();

    } catch (error) {
        alert(error.message);
    }
}


/* ================= ANALYTICS DATE FILTER ================= */

function getAnalyticsFilteredTransactions() {
    const selectedPeriod = analyticsPeriod
        ? analyticsPeriod.value
        : "last6Months";

    const now = new Date();

    let startDate = null;

    if (selectedPeriod === "thisMonth") {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (selectedPeriod === "last6Months") {
        startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    } else if (selectedPeriod === "thisYear") {
        startDate = new Date(now.getFullYear(), 0, 1);
    }

    return transactions.filter((transaction) => {
        const date = parseTransactionDate(transaction.date);

        if (!date) return false;
        if (date > now) return false;
        if (startDate && date < startDate) return false;

        return true;
    });
}


/* ================= GET MONTH LABEL ================= */

function getMonthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getMonthLabel(monthKey) {
    const [year, month] = monthKey.split("-").map(Number);

    return new Date(year, month - 1, 1).toLocaleDateString(
        "en-IN",
        {
            month: "short",
            year: "numeric"
        }
    );
}


/* ================= GET MONTHS FOR CHARTS ================= */

function getAnalyticsMonths(filteredTransactions) {
    const now = new Date();

    const selectedPeriod = analyticsPeriod
        ? analyticsPeriod.value
        : "last6Months";

    let startDate;

    if (selectedPeriod === "thisMonth") {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (selectedPeriod === "thisYear") {
        startDate = new Date(now.getFullYear(), 0, 1);
    } else if (selectedPeriod === "last6Months") {
        startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    } else {
        const validDates = filteredTransactions
            .map((transaction) => parseTransactionDate(transaction.date))
            .filter(Boolean);

        if (validDates.length > 0) {
            const earliestDate = new Date(
                Math.min(...validDates.map((date) => date.getTime()))
            );

            startDate = new Date(
                earliestDate.getFullYear(),
                earliestDate.getMonth(),
                1
            );
        } else {
            startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);
        }
    }

    const months = [];

    const currentDate = new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        1
    );

    while (currentDate <= now) {
        months.push(getMonthKey(currentDate));
        currentDate.setMonth(currentDate.getMonth() + 1);
    }

    return months;
}


/* ================= DESTROY OLD CHARTS ================= */

function destroyAnalyticsCharts() {
    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
        incomeExpenseChart = null;
    }

    if (categoryChart) {
        categoryChart.destroy();
        categoryChart = null;
    }

    if (monthlyTrendChart) {
        monthlyTrendChart.destroy();
        monthlyTrendChart = null;
    }
}


/* ================= ANALYTICS EMPTY MESSAGE ================= */

function showAnalyticsMessage(message) {
    const messageElement = document.getElementById("analyticsMessage");

    if (messageElement) {
        messageElement.textContent = message;
    }
}


/* ================= RENDER ANALYTICS ================= */

function renderAnalytics() {
    const messageElement = document.getElementById("analyticsMessage");

    if (!messageElement) return;

    destroyAnalyticsCharts();

    const filteredTransactions = getAnalyticsFilteredTransactions();

    let totalIncome = 0;
    let totalExpense = 0;

    const categoryTotals = {};

    filteredTransactions.forEach((transaction) => {
        const amount = Number(transaction.amount) || 0;

        if (transaction.type === "income") {
            totalIncome += amount;
        } else if (transaction.type === "expense") {
            totalExpense += amount;

            const category = transaction.category || "Other";

            categoryTotals[category] =
                (categoryTotals[category] || 0) + amount;
        }
    });

    const savings = totalIncome - totalExpense;

    const savingsRate = totalIncome > 0
        ? (savings / totalIncome) * 100
        : 0;

    const categories = Object.keys(categoryTotals);

    const topCategory = categories.length > 0
        ? categories.reduce((top, category) => {
            return categoryTotals[category] > categoryTotals[top]
                ? category
                : top;
        })
        : "No data";

    document.getElementById("analyticsIncome").textContent =
        formatMoney(totalIncome);

    document.getElementById("analyticsExpense").textContent =
        formatMoney(totalExpense);

    document.getElementById("analyticsSavings").textContent =
        formatMoney(savings);

    document.getElementById("analyticsSavingsRate").textContent =
        savingsRate.toFixed(1) + "%";

    document.getElementById("analyticsTopCategory").textContent =
        topCategory;

    document.getElementById("analyticsTransactionCount").textContent =
        filteredTransactions.length;

    if (filteredTransactions.length === 0) {
        showAnalyticsMessage(
            "No transactions found for this period. Add transactions to see your financial analytics."
        );
        return;
    }

    if (typeof Chart === "undefined") {
        showAnalyticsMessage(
            "Charts could not be loaded. Please check your internet connection and refresh the page."
        );
        return;
    }

    showAnalyticsMessage("");

    createIncomeExpenseChart(filteredTransactions);
    createCategoryChart(categoryTotals);
    createMonthlyTrendChart(filteredTransactions);
}


/* ================= INCOME VS EXPENSE CHART ================= */

function createIncomeExpenseChart(filteredTransactions) {
    const canvas = document.getElementById("incomeExpenseChart");

    if (!canvas) return;

    const months = getAnalyticsMonths(filteredTransactions);

    const incomeByMonth = {};
    const expenseByMonth = {};

    months.forEach((month) => {
        incomeByMonth[month] = 0;
        expenseByMonth[month] = 0;
    });

    filteredTransactions.forEach((transaction) => {
        const date = parseTransactionDate(transaction.date);

        if (!date) return;

        const month = getMonthKey(date);

        if (incomeByMonth[month] === undefined) return;

        const amount = Number(transaction.amount) || 0;

        if (transaction.type === "income") {
            incomeByMonth[month] += amount;
        } else if (transaction.type === "expense") {
            expenseByMonth[month] += amount;
        }
    });

    incomeExpenseChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: months.map(getMonthLabel),
            datasets: [
                {
                    label: "Income",
                    data: months.map((month) => incomeByMonth[month]),
                    backgroundColor: "#3D8B68",
                    borderRadius: 6
                },
                {
                    label: "Expenses",
                    data: months.map((month) => expenseByMonth[month]),
                    backgroundColor: "#E58A73",
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom"
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return context.dataset.label + ": " +
                                formatMoney(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => formatCompactMoney(value)
                    }
                }
            }
        }
    });
}


/* ================= EXPENSE CATEGORY CHART ================= */

function createCategoryChart(categoryTotals) {
    const canvas = document.getElementById("categoryChart");

    if (!canvas) return;

    const categories = Object.keys(categoryTotals);

    const amounts = categories.map(
        (category) => categoryTotals[category]
    );

    const chartColors = [
        "#3D8B68",
        "#E6A15C",
        "#668BC4",
        "#B47BC1",
        "#E47D76",
        "#70B8B0",
        "#A6A65D",
        "#8C9AA8",
        "#D17C9C"
    ];

    categoryChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: categories,
            datasets: [
                {
                    data: amounts,
                    backgroundColor: categories.map(
                        (_, index) => chartColors[index % chartColors.length]
                    ),
                    borderWidth: 2,
                    borderColor: "#ffffff"
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "65%",
            plugins: {
                legend: {
                    position: "bottom"
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return context.label + ": " +
                                formatMoney(context.raw);
                        }
                    }
                }
            }
        }
    });
}


/* ================= MONTHLY EXPENSE TREND ================= */

function createMonthlyTrendChart(filteredTransactions) {
    const canvas = document.getElementById("monthlyTrendChart");

    if (!canvas) return;

    const months = getAnalyticsMonths(filteredTransactions);

    const expenseByMonth = {};

    months.forEach((month) => {
        expenseByMonth[month] = 0;
    });

    filteredTransactions.forEach((transaction) => {
        if (transaction.type !== "expense") return;

        const date = parseTransactionDate(transaction.date);

        if (!date) return;

        const month = getMonthKey(date);

        if (expenseByMonth[month] === undefined) return;

        expenseByMonth[month] += Number(transaction.amount) || 0;
    });

    monthlyTrendChart = new Chart(canvas, {
        type: "line",
        data: {
            labels: months.map(getMonthLabel),
            datasets: [
                {
                    label: "Monthly Expenses",
                    data: months.map((month) => expenseByMonth[month]),
                    borderColor: "#E58A73",
                    backgroundColor: "rgba(229, 138, 115, 0.15)",
                    fill: true,
                    tension: 0.35,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return "Expenses: " +
                                formatMoney(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => formatCompactMoney(value)
                    }
                }
            }
        }
    });
}


/* ================= ANALYTICS FILTER EVENT ================= */

if (analyticsPeriod) {
    analyticsPeriod.addEventListener("change", () => {
        renderAnalytics();
    });
}


/* ==========================================================
   BUDGET MANAGEMENT
========================================================== */


/* ================= INITIALIZE BUDGET FORM ================= */

function initializeBudgetForm() {
    const now = new Date();

    document.getElementById("budgetMonth").value =
        String(now.getMonth() + 1);

    document.getElementById("budgetYear").value =
        now.getFullYear();
}

initializeBudgetForm();


/* ================= BUDGET MESSAGE ================= */

function showBudgetMessage(message, isError = false) {
    const messageElement = document.getElementById("budgetMessage");

    if (!messageElement) return;

    messageElement.textContent = message;

    messageElement.style.color = isError
        ? "#d9534f"
        : "#3D8B68";
}


/* ================= LOAD BUDGETS ================= */

async function loadBudgets() {
    if (!getToken()) return;

    try {
        const month = Number(
            document.getElementById("budgetMonth").value
        );

        const year = Number(
            document.getElementById("budgetYear").value
        );

        const response = await fetch(
            `${API_URL}/budgets/summary?month=${month}&year=${year}`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );

        if (response.status === 401) {
            alert("Your session has expired. Please login again.");
            logout();
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load budgets");
        }

        budgets = Array.isArray(data) ? data : [];

        displayBudgetSummary(budgets);
        displayBudgets(budgets);

    } catch (error) {
        console.error("Error loading budgets:", error);
        showBudgetMessage(error.message, true);
    }
}


/* ================= DISPLAY BUDGET SUMMARY ================= */

function displayBudgetSummary(budgetData) {
    const totalBudget = budgetData.reduce(
        (total, budget) => total + Number(budget.amount || 0),
        0
    );

    const totalSpent = budgetData.reduce(
        (total, budget) => total + Number(budget.spent || 0),
        0
    );

    const remaining = totalBudget - totalSpent;

    document.getElementById("totalBudgetAmount").textContent =
        formatMoney(totalBudget);

    document.getElementById("totalBudgetSpent").textContent =
        formatMoney(totalSpent);

    document.getElementById("totalBudgetRemaining").textContent =
        formatMoney(remaining);

    const remainingElement =
        document.getElementById("totalBudgetRemaining");

    remainingElement.style.color =
        remaining < 0 ? "#d9534f" : "";
}


/* ================= DISPLAY BUDGETS ================= */

function displayBudgets(budgetData) {
    budgetList.innerHTML = "";

    if (budgetData.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "placeholder-content";

        const icon = document.createElement("span");
        icon.textContent = "🎯";

        const heading = document.createElement("h3");
        heading.textContent = "No Budgets Yet";

        const message = document.createElement("p");
        message.textContent =
            "Create your first monthly budget to start tracking your expenses.";

        emptyState.appendChild(icon);
        emptyState.appendChild(heading);
        emptyState.appendChild(message);

        budgetList.appendChild(emptyState);
        return;
    }

    budgetData.forEach((budget) => {
        const amount = Number(budget.amount) || 0;
        const spent = Number(budget.spent) || 0;
        const remaining = amount - spent;

        const percentage = amount > 0
            ? (spent / amount) * 100
            : 0;

        const safePercentage = Math.min(percentage, 100);

        let statusText = "On Track";
        let statusClass = "budget-status-good";
        let progressColor = "#3D8B68";

        if (percentage >= 100) {
            statusText = "Budget Exceeded";
            statusClass = "budget-status-danger";
            progressColor = "#d9534f";
        } else if (percentage >= 80) {
            statusText = "Almost Reached";
            statusClass = "budget-status-warning";
            progressColor = "#E6A15C";
        }

        const card = document.createElement("div");
        card.className = "budget-card";

        const top = document.createElement("div");
        top.className = "budget-card-top";

        const categoryHeading = document.createElement("h3");
        categoryHeading.textContent = budget.category;

        const status = document.createElement("span");
        status.className = `budget-status ${statusClass}`;
        status.textContent = statusText;

        top.appendChild(categoryHeading);
        top.appendChild(status);

        const amounts = document.createElement("div");
        amounts.className = "budget-amount-details";

        const spentText = document.createElement("span");
        spentText.textContent =
            `${formatMoney(spent)} spent`;

        const limitText = document.createElement("span");
        limitText.textContent =
            `Limit: ${formatMoney(amount)}`;

        amounts.appendChild(spentText);
        amounts.appendChild(limitText);

        const progressTrack = document.createElement("div");
        progressTrack.className = "budget-progress-track";

        const progressBar = document.createElement("div");
        progressBar.className = "budget-progress-bar";
        progressBar.style.width = `${safePercentage}%`;
        progressBar.style.backgroundColor = progressColor;

        progressTrack.appendChild(progressBar);

        const progressInfo = document.createElement("div");
        progressInfo.className = "budget-progress-info";

        const percentageText = document.createElement("span");
        percentageText.textContent = `${percentage.toFixed(1)}% used`;

        const remainingText = document.createElement("span");

        remainingText.textContent = remaining >= 0
            ? `${formatMoney(remaining)} remaining`
            : `${formatMoney(Math.abs(remaining))} over budget`;

        progressInfo.appendChild(percentageText);
        progressInfo.appendChild(remainingText);

        const actions = document.createElement("div");
        actions.className = "budget-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editBudget(budget._id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteBudget(budget._id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        card.appendChild(top);
        card.appendChild(amounts);
        card.appendChild(progressTrack);
        card.appendChild(progressInfo);
        card.appendChild(actions);

        budgetList.appendChild(card);
    });
}


/* ================= CREATE OR UPDATE BUDGET ================= */

budgetForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const category = document.getElementById("budgetCategory").value.trim();

    const amount = Number(
        document.getElementById("budgetAmount").value
    );

    const month = Number(
        document.getElementById("budgetMonth").value
    );

    const year = Number(
        document.getElementById("budgetYear").value
    );

    if (!category || amount <= 0 || !month || !year) {
        showBudgetMessage("Please enter valid budget details.", true);
        return;
    }

    const budgetData = {
        category,
        amount,
        month,
        year
    };

    try {
        const isEditing = Boolean(editingBudgetId);

        const url = isEditing
            ? `${API_URL}/budgets/${editingBudgetId}`
            : `${API_URL}/budgets`;

        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: getHeaders(),
            body: JSON.stringify(budgetData)
        });

        const data = await response.json();

        if (response.status === 401) {
            alert("Please login again.");
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to save budget");
        }

        showBudgetMessage(
            data.message || "Budget saved successfully!"
        );

        resetBudgetForm();
        await loadBudgets();

    } catch (error) {
        showBudgetMessage(error.message, true);
    }
});


/* ================= EDIT BUDGET ================= */

function editBudget(id) {
    const budget = budgets.find((item) => item._id === id);

    if (!budget) return;

    editingBudgetId = id;

    document.getElementById("budgetCategory").value = budget.category;
    document.getElementById("budgetAmount").value = budget.amount;
    document.getElementById("budgetMonth").value = budget.month;
    document.getElementById("budgetYear").value = budget.year;

    document.getElementById("budgetFormHeading").textContent =
        "Edit Monthly Budget";

    document.getElementById("budgetSubmitButton").textContent =
        "Update Budget";

    document.getElementById("cancelBudgetEdit").classList.remove("hidden");

    showBudgetMessage("You are editing an existing budget.");

    budgetForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


/* ================= RESET BUDGET FORM ================= */

function resetBudgetForm() {
    editingBudgetId = null;

    budgetForm.reset();
    initializeBudgetForm();

    document.getElementById("budgetFormHeading").textContent =
        "Create Monthly Budget";

    document.getElementById("budgetSubmitButton").textContent =
        "+ Create Budget";

    document.getElementById("cancelBudgetEdit").classList.add("hidden");
}


/* ================= CANCEL BUDGET EDIT ================= */

document.getElementById("cancelBudgetEdit").addEventListener("click", () => {
    resetBudgetForm();
    showBudgetMessage("");
});


/* ================= DELETE BUDGET ================= */

async function deleteBudget(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this budget?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/budgets/${id}`, {
            method: "DELETE",
            headers: getHeaders()
        });

        const data = await response.json();

        if (response.status === 401) {
            alert("Please login again.");
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete budget");
        }

        if (editingBudgetId === id) {
            resetBudgetForm();
        }

        showBudgetMessage(
            data.message || "Budget deleted successfully!"
        );

        await loadBudgets();

    } catch (error) {
        showBudgetMessage(error.message, true);
    }
}


/* ================= BUDGET MONTH/YEAR FILTER ================= */

document.getElementById("budgetMonth").addEventListener("change", () => {
    loadBudgets();
});

document.getElementById("budgetYear").addEventListener("change", () => {
    loadBudgets();
});


/* ==========================================================
   SAVINGS GOALS MANAGEMENT
========================================================== */


/* ================= GOAL MESSAGE ================= */

function showGoalMessage(message, isError = false) {
    const messageElement = document.getElementById("goalMessage");

    if (!messageElement) return;

    messageElement.textContent = message;

    messageElement.style.color = isError
        ? "#d9534f"
        : "#3D8B68";
}


/* ================= LOAD SAVINGS GOALS ================= */

async function loadSavingsGoals() {
    if (!getToken()) return;

    try {
        const response = await fetch(`${API_URL}/savings-goals`, {
            method: "GET",
            headers: getHeaders()
        });

        if (response.status === 401) {
            alert("Your session has expired. Please login again.");
            logout();
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load savings goals");
        }

        savingsGoals = Array.isArray(data)
            ? data
            : (data.goals || []);

        displayGoalSummary(savingsGoals);
        displaySavingsGoals(savingsGoals);

    } catch (error) {
        console.error("Error loading savings goals:", error);
        showGoalMessage(error.message, true);
    }
}


/* ================= DISPLAY GOAL SUMMARY ================= */

function displayGoalSummary(goalData) {
    const totalTarget = goalData.reduce(
        (total, goal) => total + Number(goal.targetAmount || 0),
        0
    );

    const totalSaved = goalData.reduce(
        (total, goal) => total + Number(goal.savedAmount || 0),
        0
    );

    const remaining = goalData.reduce(
        (total, goal) => {
            const target = Number(goal.targetAmount) || 0;
            const saved = Number(goal.savedAmount) || 0;

            return total + Math.max(target - saved, 0);
        },
        0
    );

    document.getElementById("totalGoalsTarget").textContent =
        formatMoney(totalTarget);

    document.getElementById("totalGoalsSaved").textContent =
        formatMoney(totalSaved);

    document.getElementById("totalGoalsRemaining").textContent =
        formatMoney(remaining);
}


/* ================= FORMAT GOAL DEADLINE ================= */

function formatGoalDeadline(deadline) {
    if (!deadline) return "No target date";

    const date = parseTransactionDate(deadline);

    if (!date) return "No target date";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


/* ================= DISPLAY SAVINGS GOALS ================= */

function displaySavingsGoals(goalData) {
    goalList.innerHTML = "";

    if (goalData.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "placeholder-content";

        const icon = document.createElement("span");
        icon.textContent = "💎";

        const heading = document.createElement("h3");
        heading.textContent = "No Savings Goals Yet";

        const message = document.createElement("p");
        message.textContent =
            "Create your first savings goal and start working towards something special.";

        emptyState.appendChild(icon);
        emptyState.appendChild(heading);
        emptyState.appendChild(message);

        goalList.appendChild(emptyState);
        return;
    }

    goalData.forEach((goal) => {
        const target = Number(goal.targetAmount) || 0;
        const saved = Number(goal.savedAmount) || 0;

        const remaining = Math.max(target - saved, 0);

        const percentage = target > 0
            ? (saved / target) * 100
            : 0;

        const safePercentage = Math.min(percentage, 100);
        const isCompleted = saved >= target;

        const card = document.createElement("div");
        card.className = "savings-goal-card";

        const top = document.createElement("div");
        top.className = "goal-card-top";

        const heading = document.createElement("h3");
        heading.textContent = "💎 " + goal.name;

        const status = document.createElement("span");

        status.className = isCompleted
            ? "goal-status goal-status-completed"
            : "goal-status goal-status-active";

        status.textContent = isCompleted
            ? "Completed"
            : "In Progress";

        top.appendChild(heading);
        top.appendChild(status);

        const deadline = document.createElement("p");
        deadline.className = "goal-deadline";

        deadline.textContent =
            "🎯 Target date: " + formatGoalDeadline(goal.deadline);

        const amountDetails = document.createElement("div");
        amountDetails.className = "goal-amount-details";

        amountDetails.style.display = "flex";
        amountDetails.style.flexWrap = "wrap";
        amountDetails.style.justifyContent = "space-between";
        amountDetails.style.alignItems = "center";
        amountDetails.style.gap = "12px";
        amountDetails.style.margin = "18px 0";

        const savedText = document.createElement("span");
        savedText.textContent =
            "Saved: " + formatMoney(saved);

        const targetText = document.createElement("span");
        targetText.textContent =
            "Target: " + formatMoney(target);

        amountDetails.appendChild(savedText);
        amountDetails.appendChild(targetText);

        const progressTrack = document.createElement("div");
        progressTrack.className = "goal-progress-track";

        const progressBar = document.createElement("div");
        progressBar.className = "goal-progress-bar";
        progressBar.style.width = safePercentage + "%";

        progressTrack.appendChild(progressBar);

        const progressInfo = document.createElement("div");
        progressInfo.className = "goal-progress-info";

        progressInfo.style.display = "flex";
        progressInfo.style.flexWrap = "wrap";
        progressInfo.style.justifyContent = "space-between";
        progressInfo.style.alignItems = "center";
        progressInfo.style.gap = "12px";
        progressInfo.style.marginTop = "12px";

        const percentageText = document.createElement("span");
        percentageText.textContent =
            percentage.toFixed(1) + "% completed";

        const remainingText = document.createElement("span");

        remainingText.textContent = isCompleted
            ? "Target achieved!"
            : formatMoney(remaining) + " remaining";

        progressInfo.appendChild(percentageText);
        progressInfo.appendChild(remainingText);

        const actions = document.createElement("div");
        actions.className = "goal-actions";

        const addSavingsButton = document.createElement("button");
        addSavingsButton.type = "button";
        addSavingsButton.className = "goal-add-button";
        addSavingsButton.textContent = "Add Savings";
        addSavingsButton.disabled = isCompleted;

        addSavingsButton.addEventListener("click", () => {
            addSavingsToGoal(goal._id);
        });

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editSavingsGoal(goal._id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteSavingsGoal(goal._id);
        });

        actions.appendChild(addSavingsButton);
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        card.appendChild(top);
        card.appendChild(deadline);
        card.appendChild(amountDetails);
        card.appendChild(progressTrack);
        card.appendChild(progressInfo);
        card.appendChild(actions);

        goalList.appendChild(card);
    });
}


/* ================= SAVED AMOUNT INPUT ================= */
function getGoalSavedAmountField() {
    let savedAmountInput = document.getElementById("goalSavedAmount");

    if (savedAmountInput) {
        return savedAmountInput;
    }

    const deadlineInput = document.getElementById("goalDeadline");

    const savedAmountGroup = document.createElement("div");
    savedAmountGroup.className = "form-group";
    savedAmountGroup.id = "goalSavedAmountGroup";
    savedAmountGroup.style.display = "none";

    const label = document.createElement("label");
    label.htmlFor = "goalSavedAmount";
    label.textContent = `Amount Already Saved (${selectedCurrency})`;

    savedAmountInput = document.createElement("input");
    savedAmountInput.type = "number";
    savedAmountInput.id = "goalSavedAmount";
    savedAmountInput.placeholder = "Enter amount saved so far";
    savedAmountInput.min = "0";
    savedAmountInput.step = "0.01";
    savedAmountInput.required = false;

    savedAmountGroup.appendChild(label);
    savedAmountGroup.appendChild(savedAmountInput);

    if (deadlineInput && deadlineInput.parentElement) {
        deadlineInput.parentElement.before(savedAmountGroup);
    } else {
        goalForm.appendChild(savedAmountGroup);
    }

    return savedAmountInput;
}


/* ================= CREATE OR UPDATE SAVINGS GOAL ================= */

goalForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("goalName").value.trim();

    const targetAmount = Number(
        document.getElementById("goalTargetAmount").value
    );

    const deadline = document.getElementById("goalDeadline").value || null;

    const savedAmountInput = document.getElementById("goalSavedAmount");

    const savedAmount = editingGoalId && savedAmountInput
        ? Number(savedAmountInput.value)
        : 0;

    if (!name || targetAmount <= 0 || savedAmount < 0) {
        showGoalMessage(
            "Please enter valid savings goal details.",
            true
        );
        return;
    }

    if (savedAmount > targetAmount) {
        showGoalMessage(
            "Saved amount cannot be greater than the target amount.",
            true
        );
        return;
    }

    const goalData = {
        name,
        targetAmount,
        savedAmount,
        deadline
    };

    try {
        const isEditing = Boolean(editingGoalId);

        const url = isEditing
            ? `${API_URL}/savings-goals/${editingGoalId}`
            : `${API_URL}/savings-goals`;

        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: getHeaders(),
            body: JSON.stringify(goalData)
        });

        const data = await response.json();

        if (response.status === 401) {
            alert("Please login again.");
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to save savings goal");
        }

        showGoalMessage(
            data.message || (
                isEditing
                    ? "Savings goal updated successfully!"
                    : "Savings goal created successfully!"
            )
        );

        resetGoalForm();
        await loadSavingsGoals();
        await loadNotifications();

    } catch (error) {
        showGoalMessage(error.message, true);
    }
});


/* ================= EDIT SAVINGS GOAL ================= */

function editSavingsGoal(id) {
    const goal = savingsGoals.find((item) => item._id === id);

    if (!goal) return;

    editingGoalId = id;

    document.getElementById("goalName").value = goal.name;
    document.getElementById("goalTargetAmount").value = goal.targetAmount;

    document.getElementById("goalDeadline").value =
        goal.deadline
            ? String(goal.deadline).slice(0, 10)
            : "";

    const savedAmountInput = getGoalSavedAmountField();

    savedAmountInput.value = Number(goal.savedAmount) || 0;

    document.getElementById("goalSavedAmountGroup").style.display = "block";

    updateCurrencyLabels();

    document.getElementById("goalFormHeading").textContent =
        "Edit Savings Goal";

    document.getElementById("goalSubmitButton").textContent =
        "Update Goal";

    document.getElementById("cancelGoalEdit").classList.remove("hidden");

    showGoalMessage("You are editing an existing savings goal.");

    goalForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


/* ================= ADD SAVINGS TO A GOAL ================= */

async function addSavingsToGoal(id) {
    const goal = savingsGoals.find((item) => item._id === id);

    if (!goal) return;

    const currentSaved = Number(goal.savedAmount) || 0;
    const target = Number(goal.targetAmount) || 0;
    const remaining = target - currentSaved;

    if (remaining <= 0) {
        alert("Congratulations! You have already achieved this goal.");
        return;
    }

    const input = prompt(
        `How much would you like to add to "${goal.name}"?\n\n` +
        `Already saved: ${formatMoney(currentSaved)}\n` +
        `Remaining: ${formatMoney(remaining)}`
    );

    if (input === null) return;

    const amountToAdd = Number(input);

    if (!Number.isFinite(amountToAdd) || amountToAdd <= 0) {
        alert("Please enter a valid amount greater than zero.");
        return;
    }

    if (amountToAdd > remaining) {
        alert(
            "You can add up to " + formatMoney(remaining) +
            " to reach your target."
        );
        return;
    }

    const updatedSavedAmount = currentSaved + amountToAdd;

    try {
        const response = await fetch(
            `${API_URL}/savings-goals/${id}`,
            {
                method: "PUT",
                headers: getHeaders(),
                body: JSON.stringify({
                    name: goal.name,
                    targetAmount: target,
                    savedAmount: updatedSavedAmount,
                    deadline: goal.deadline || null
                })
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            alert("Please login again.");
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to update savings");
        }

        alert(
            updatedSavedAmount >= target
                ? "Congratulations! You achieved your savings goal! 🎉"
                : "Savings added successfully!"
        );

        await loadSavingsGoals();
        await loadNotifications();

    } catch (error) {
        alert(error.message);
    }
}


/* ================= RESET SAVINGS GOAL FORM ================= */

function resetGoalForm() {
    editingGoalId = null;

    goalForm.reset();

    const savedAmountGroup =
        document.getElementById("goalSavedAmountGroup");

    if (savedAmountGroup) {
        savedAmountGroup.style.display = "none";
    }

    document.getElementById("goalFormHeading").textContent =
        "Create a Savings Goal";

    document.getElementById("goalSubmitButton").textContent =
        "+ Create Goal";

    document.getElementById("cancelGoalEdit").classList.add("hidden");
}


/* ================= CANCEL GOAL EDIT ================= */

document.getElementById("cancelGoalEdit").addEventListener("click", () => {
    resetGoalForm();
    showGoalMessage("");
});


/* ================= DELETE SAVINGS GOAL ================= */

async function deleteSavingsGoal(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this savings goal?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(
            `${API_URL}/savings-goals/${id}`,
            {
                method: "DELETE",
                headers: getHeaders()
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            alert("Please login again.");
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete savings goal");
        }

        if (editingGoalId === id) {
            resetGoalForm();
        }

        showGoalMessage(
            data.message || "Savings goal deleted successfully!"
        );

        await loadSavingsGoals();

    } catch (error) {
        showGoalMessage(error.message, true);
    }
}


/* ================= CHECK SAVED LOGIN ================= */
/* ================= IN-APP NOTIFICATION CENTRE ================= */

let previousNotificationIds = null;

/* ================= NOTIFICATION SOUND ================= */

let notificationAudioContext = null;

// Activate audio after the user's first interaction with the app.
function unlockNotificationAudio() {
    try {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!notificationAudioContext) {
            notificationAudioContext = new AudioContextClass();
        }

        if (notificationAudioContext.state === "suspended") {
            notificationAudioContext.resume();
        }

    } catch (error) {
        console.error("Unable to activate notification audio:", error);
    }
}

// Chrome requires a user interaction to unlock audio.
document.addEventListener(
    "pointerdown",
    unlockNotificationAudio,
    { once: true }
);

document.addEventListener(
    "keydown",
    unlockNotificationAudio,
    { once: true }
);


function playNotificationSound() {
    try {
        if (!notificationAudioContext) {
            console.warn(
                "Notification audio is not activated yet. Interact with the app first."
            );
            return;
        }

        const audioContext = notificationAudioContext;

        const playTones = () => {
            const now = audioContext.currentTime;

            const playTone = (frequency, startTime) => {
                const oscillator = audioContext.createOscillator();
                const gain = audioContext.createGain();

                oscillator.type = "sine";
                oscillator.frequency.value = frequency;

                gain.gain.setValueAtTime(0.0001, startTime);
                gain.gain.exponentialRampToValueAtTime(
                    0.15,
                    startTime + 0.03
                );
                gain.gain.exponentialRampToValueAtTime(
                    0.0001,
                    startTime + 0.25
                );

                oscillator.connect(gain);
                gain.connect(audioContext.destination);

                oscillator.start(startTime);
                oscillator.stop(startTime + 0.26);
            };

            playTone(660, now);
            playTone(880, now + 0.18);
        };

        if (audioContext.state === "suspended") {
            audioContext.resume().then(() => {
                if (audioContext.state === "running") {
                    playTones();
                }
            }).catch(error => {
                console.error("Notification sound playback failed:", error);
            });

        } else if (audioContext.state === "running") {
            playTones();
        }

    } catch (error) {
        console.error("Notification sound error:", error);
    }
}

const notificationBell = document.getElementById("notificationBell");
const notificationBadge = document.getElementById("notificationBadge");
const notificationPanel = document.getElementById("notificationPanel");
const notificationCount = document.getElementById("notificationCount");
const notificationList = document.getElementById("notificationList");
const markAllNotificationsReadButton =
    document.getElementById("markAllNotificationsRead");


function formatNotificationDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
    });
}


function updateNotificationBadge(count) {
    if (!notificationBadge) return;

    notificationBadge.textContent = count;

    if (count > 0) {
        notificationBadge.classList.remove("hidden");
    } else {
        notificationBadge.classList.add("hidden");
    }
}


function renderNotifications(notifications, unreadCount) {
    if (!notificationList) return;

    notificationList.innerHTML = "";

    updateNotificationBadge(unreadCount);

    if (notificationCount) {
        notificationCount.textContent =
            unreadCount > 0
                ? `${unreadCount} unread notification(s)`
                : "You're all caught up!";
    }

    if (!notifications || notifications.length === 0) {
        notificationList.innerHTML = `
            <div class="notification-empty">
                <span>🔔</span>
                <p>No notifications yet.</p>
            </div>
        `;
        return;
    }

    notifications.forEach(notification => {
        const item = document.createElement("div");

        item.className = notification.isRead
            ? "notification-item"
            : "notification-item unread";

        const content = document.createElement("div");
        content.className = "notification-content";

        const title = document.createElement("h4");
        title.textContent = notification.title || "Notification";

        const message = document.createElement("p");
        message.textContent = notification.message || "";

        const date = document.createElement("small");
        date.textContent = formatNotificationDate(notification.createdAt);

        content.appendChild(title);
        content.appendChild(message);
        content.appendChild(date);

        item.appendChild(content);

        if (!notification.isRead) {
            const readButton = document.createElement("button");

            readButton.type = "button";
            readButton.textContent = "Mark as read";
            readButton.className = "mark-notification-read";

            readButton.addEventListener("click", () => {
                markNotificationAsRead(notification._id);
            });

            item.appendChild(readButton);
        }

        notificationList.appendChild(item);
    });
}


async function loadNotifications() {
    if (!getToken()) return;

    try {
        const response = await fetch(`${API_URL}/notifications`, {
            method: "GET",
            headers: getHeaders()
        });

        const data = await response.json();

        if (response.status === 401) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load notifications."
            );
        }


        const notifications = data.notifications || [];

        const currentNotificationIds = notifications
            .filter(notification => !notification.isRead)
            .map(notification => notification._id);

        if (previousNotificationIds !== null) {
            const newNotifications = notifications.filter(
                notification =>
                    !notification.isRead &&
                    !previousNotificationIds.includes(notification._id)
            );

            if (newNotifications.length > 0) {

                // Play sound only when both settings are enabled
                if (
                    notificationPreferences.inAppEnabled &&
                    notificationPreferences.soundEnabled
                ) {
                    playNotificationSound();
                }

                // Show browser notifications when enabled
                if (
                    notificationPreferences.browserEnabled &&
                    "Notification" in window &&
                    Notification.permission === "granted"
                ) {
                    newNotifications.forEach(notification => {
                        const browserNotification = new Notification(
                            notification.title || "ExpenseFlow",
                            {
                                body: notification.message ||
                                    "You have a new financial notification."
                            }
                        );

                        browserNotification.onclick = () => window.focus();
                    });
                }
            }
        }

        previousNotificationIds = currentNotificationIds;

        renderNotifications(
            notifications,
            data.unreadCount || 0
        );


    } catch (error) {
        console.error("Loading notifications failed:", error);

        if (notificationList) {
            notificationList.textContent =
                "Unable to load notifications. Please try again.";
        }
    }
}


async function markNotificationAsRead(id) {
    try {
        const response = await fetch(
            `${API_URL}/notifications/${id}/read`,
            {
                method: "PATCH",
                headers: getHeaders()
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to update notification."
            );
        }

        await loadNotifications();

    } catch (error) {
        console.error("Mark notification as read failed:", error);
        alert(error.message);
    }
}


async function markAllNotificationsAsRead() {
    try {
        const response = await fetch(
            `${API_URL}/notifications/read-all`,
            {
                method: "PATCH",
                headers: getHeaders()
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to mark notifications as read."
            );
        }

        await loadNotifications();

    } catch (error) {
        console.error("Mark all notifications as read failed:", error);
        alert(error.message);
    }
}


/* Notification bell click */

if (notificationBell && notificationPanel) {
    notificationBell.addEventListener("click", async () => {
        const isOpening =
            notificationPanel.classList.contains("hidden");

        notificationPanel.classList.toggle("hidden");

        notificationBell.setAttribute(
            "aria-expanded",
            String(isOpening)
        );

        if (isOpening) {
            await loadNotifications();
        }
    });
}


/* Mark all notifications as read */

if (markAllNotificationsReadButton) {
    markAllNotificationsReadButton.addEventListener(
        "click",
        markAllNotificationsAsRead
    );
}


/* Close notification panel when clicking outside */

document.addEventListener("click", (event) => {
    if (
        notificationPanel &&
        notificationBell &&
        !notificationPanel.contains(event.target) &&
        !notificationBell.contains(event.target)
    ) {
        notificationPanel.classList.add("hidden");
        notificationBell.setAttribute("aria-expanded", "false");
    }
});


/* Close notification panel using Escape */

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && notificationPanel) {
        notificationPanel.classList.add("hidden");

        if (notificationBell) {
            notificationBell.setAttribute("aria-expanded", "false");
        }
    }
});

function checkLogin() {
    if (getToken() && getSavedUser()) {
        showDashboard();
    } else {
        authSection.classList.remove("hidden");
        dashboardSection.classList.add("hidden");
    }
}


/* ================= START APPLICATION ================= */

initializeCurrencySettings();
checkLogin();

/* ================= BACKGROUND NOTIFICATION CHECK ================= */

setInterval(() => {
    if (getToken()) {
        loadNotifications();
    }
}, 30000);