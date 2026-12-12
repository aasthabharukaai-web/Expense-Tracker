# 💰 ExpenseFlow – Personal Finance & Expense Tracker

A full-stack personal finance management web application built to help users track income, monitor expenses, manage budgets, and plan their savings.

ExpenseFlow provides a centralized dashboard where users can manage their financial activities, visualize spending, set savings goals, and customize their account preferences.

🌐 **Live Demo:** [ExpenseFlow](https://expense-tracker-aastha.netlify.app)

🔗 **GitHub Repository:** [Expense-Tracker](https://github.com/aasthabharukaai-web/Expense-Tracker)

---

## ✨ Features

### 🔐 Authentication & Account Management
- User registration and login
- Password hashing using bcryptjs
- JWT-based authentication
- Email OTP verification during signup
- Change password functionality
- Profile management
- Secure account deletion

### 💸 Transaction Management
- Add income and expense transactions
- View transaction history
- Edit and delete transactions
- Automatic balance calculation
- User-specific transaction records

### 📊 Dashboard & Analytics
- Financial overview dashboard
- Income and expense summaries
- Spending analytics
- Visual representation of financial activity

### 🎯 Budget Management
- Create and manage monthly budgets
- Track spending against budget limits
- Budget alerts and notifications

### 💰 Savings Goals
- Create personal savings goals
- Set target amounts and deadlines
- Track savings progress
- Receive savings milestone notifications

### 🔔 Notifications
- In-app notifications
- Browser notifications
- Notification sounds
- Customizable notification preferences
- Budget and savings milestone alerts

### ⚙️ Personalization & Settings
- Currency selection (INR, USD, EUR, GBP, AED)
- Language settings
- Profile settings
- Password management
- Notification preferences

---

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Email Service | Resend |
| API Communication | REST API, Fetch API |
| Deployment – Frontend | Netlify |
| Deployment – Backend | Render |
| Version Control | Git, GitHub |

---

## 📸 Screenshots

Add screenshots of your actual application in the `screenshots/` folder.

### Login & Signup
![Login and Signup](screenshots/login.png)

### Dashboard
![ExpenseFlow Dashboard](screenshots/dashboard.png)

### Transactions
![Transaction Management](screenshots/transactions.png)

### Profile & Settings
![Profile and Settings](screenshots/profile.png)

---

## 📁 Project Structure

```text
Expense-Tracker/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── language.js
│   └── password.js
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── screenshots/
│   ├── login.png
│   ├── dashboard.png
│   ├── transactions.png
│   └── profile.png
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/aasthabharukaai-web/Expense-Tracker.git
```

### 2. Navigate to the Project

```bash
cd Expense-Tracker
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

