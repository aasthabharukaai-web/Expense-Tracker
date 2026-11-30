
const API_URL = "https://expense-tracker-backend-zuuf.onrender.com/api";

// AUTHENTICATION ELEMENTS
const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginForm = document.getElementById("loginFormElement");
const signupForm = document.getElementById("signupFormElement");

const loginContainer = document.getElementById("loginForm");
const signupContainer = document.getElementById("signupForm");
const authMessage = document.getElementById("authMessage");

// DASHBOARD ELEMENTS
const transactionForm = document.getElementById("transactionForm");
const transactionList = document.getElementById("transactionList");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const transactionCount = document.getElementById("transactionCount");

let transactions = [];
let editingTransactionId = null;

// GET SAVED USER DETAILS
function getSavedUser() {
    try {
        return JSON.parse(localStorage.getItem("expenseUser")) || null;
    } catch {
        localStorage.removeItem("expenseUser");
        return null;
    }
}

// GET AUTHENTICATION TOKEN
function getToken() {
    return localStorage.getItem("expenseToken");
}

// COMMON API HEADERS
function getHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + getToken()
    };
}

// SHOW LOGIN FORM
document.getElementById("showLogin").addEventListener("click", () => {
    loginContainer.classList.remove("hidden");
    signupContainer.classList.add("hidden");
    authMessage.textContent = "";
});

// SHOW SIGNUP FORM
document.getElementById("showSignup").addEventListener("click", () => {
    signupContainer.classList.remove("hidden");
    loginContainer.classList.add("hidden");
    authMessage.textContent = "";
});

// SIGN UP
signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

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
            throw new Error(data.message || "Signup failed");
        }

        saveLoginDetails(data);
        signupForm.reset();

        showDashboard();

        alert("Account created successfully!");

    } catch (error) {
        authMessage.textContent = error.message;
    }
});

// LOGIN
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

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
    }
});

// SAVE USER AND TOKEN
function saveLoginDetails(data) {
    localStorage.setItem("expenseToken", data.token);
    localStorage.setItem("expenseUser", JSON.stringify(data.user));
}

// SHOW DASHBOARD
function showDashboard() {
    const user = getSavedUser();

    if (!user || !getToken()) {
        logout();
        return;
    }

    authSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");

    document.getElementById("welcomeUser").textContent =
        "Hello, " + user.name;

    loadTransactions();
}

// LOGOUT
function logout() {
    localStorage.removeItem("expenseToken");
    localStorage.removeItem("expenseUser");

    transactions = [];
    editingTransactionId = null;

    authSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");

    loginContainer.classList.remove("hidden");
    signupContainer.classList.add("hidden");

    authMessage.textContent = "";
    transactionList.innerHTML = "";

    updateSummary();
    transactionForm.reset();

    document.getElementById("submitButton").textContent =
        "Add Transaction";

    document.getElementById("profileSection").classList.add("hidden");
}

// LOGOUT BUTTON
document.getElementById("logoutButton").addEventListener("click", () => {
    logout();
});

// PROFILE BUTTON
document.getElementById("profileButton").addEventListener("click", () => {
    const user = getSavedUser();

    if (!user) return;

    document.getElementById("profileNameInput").value = user.name;
    document.getElementById("profileEmailInput").value = user.email;

    document.getElementById("profileMessage").textContent = "";

    document.getElementById("profileSection").classList.remove("hidden");
});

// UPDATE PROFILE
document.getElementById("profileForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("profileNameInput").value;
    const email = document.getElementById("profileEmailInput").value;

    try {
        const response = await fetch(`${API_URL}/auth/profile`, {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify({
                name,
                email
            })
        });

        const data = await response.json();

        if (response.status === 401) {
            alert("Your session has expired. Please login again.");
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Profile update failed");
        }

        // UPDATE SAVED USER INFORMATION
        localStorage.setItem(
            "expenseUser",
            JSON.stringify(data.user)
        );

        // UPDATE DASHBOARD WELCOME MESSAGE
        document.getElementById("welcomeUser").textContent =
            "Hello, " + data.user.name;

        document.getElementById("profileMessage").textContent =
            "Profile updated successfully!";

        alert("Profile updated successfully!");

    } catch (error) {
        document.getElementById("profileMessage").textContent =
            error.message;
    }
});

// CLOSE PROFILE
document.getElementById("closeProfileButton").addEventListener("click", () => {
    document.getElementById("profileSection").classList.add("hidden");
});

// FETCH TRANSACTIONS
async function loadTransactions() {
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

        transactions = data;

        displayTransactions();

    } catch (error) {
        console.error("Error loading transactions:", error);
    }
}

// DISPLAY TRANSACTIONS
function displayTransactions() {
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
            new Date(transaction.date).toLocaleDateString("en-IN");

        details.appendChild(title);
        details.appendChild(info);

        const amount = document.createElement("span");

        amount.className =
            transaction.type === "income"
                ? "transaction-income"
                : "transaction-expense";

        amount.textContent =
            (transaction.type === "income" ? "+" : "-") +
            " ₹" + Number(transaction.amount).toLocaleString("en-IN");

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

    transactionCount.textContent = transactions.length;

    updateSummary();
}

// UPDATE SUMMARY
function updateSummary() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((transaction) => {
        if (transaction.type === "income") {
            totalIncome += Number(transaction.amount);
        } else {
            totalExpense += Number(transaction.amount);
        }
    });

    const balance = totalIncome - totalExpense;

    incomeElement.textContent =
        "₹" + totalIncome.toLocaleString("en-IN");

    expenseElement.textContent =
        "₹" + totalExpense.toLocaleString("en-IN");

    balanceElement.textContent =
        "₹" + balance.toLocaleString("en-IN");
}

// ADD OR UPDATE TRANSACTION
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

        alert(data.message);

        transactionForm.reset();

        editingTransactionId = null;

        document.getElementById("submitButton").textContent =
            "Add Transaction";

        await loadTransactions();

    } catch (error) {
        alert(error.message);
    }
});

// EDIT TRANSACTION
function editTransaction(id) {
    const transaction = transactions.find(
        (item) => item._id === id
    );

    if (!transaction) return;

    document.getElementById("title").value = transaction.title;
    document.getElementById("amount").value = transaction.amount;
    document.getElementById("type").value = transaction.type;
    document.getElementById("category").value = transaction.category;

    document.getElementById("date").value =
        new Date(transaction.date).toISOString().split("T")[0];

    editingTransactionId = id;

    document.getElementById("submitButton").textContent =
        "Update Transaction";

    transactionForm.scrollIntoView({
        behavior: "smooth"
    });
}

// DELETE TRANSACTION
async function deleteTransaction(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(
            `${API_URL}/transactions/${id}`,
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
            throw new Error(data.message || "Delete failed");
        }

        alert(data.message);

        await loadTransactions();

    } catch (error) {
        alert(error.message);
    }
}

// CHECK SAVED LOGIN WHEN PAGE OPENS
function checkLogin() {
    if (getToken() && getSavedUser()) {
        showDashboard();
    } else {
        authSection.classList.remove("hidden");
        dashboardSection.classList.add("hidden");
    }
}

// START APPLICATION
checkLogin();
