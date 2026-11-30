
# 💰 Expense Tracker

A full-stack Expense Tracker web application that helps users manage their personal finances by tracking income and expenses in one place.

Users can create an account, securely log in, manage transactions, and update their profile details. Each user's transactions are stored separately in MongoDB.

## 🚀 Features

- User Registration and Login
- Secure Password Hashing using bcrypt
- JWT-based Authentication
- Add Income and Expense Transactions
- View All Transactions
- Edit Existing Transactions
- Delete Transactions
- Automatic Balance Calculation
- Separate Transaction Records for Each User
- Profile Management
- Input Validation
- MongoDB Atlas Database Integration
- Responsive User Interface

## 🛠️ Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB Atlas
- Mongoose

### Authentication and Security
- JSON Web Token (JWT)
- bcryptjs
- CORS

## 📸 Screenshots

### 1. Login and Signup
![Login Page](screenshots/login.png)

### 2. Expense Tracker Dashboard
![Dashboard](screenshots/dashboard.png)

### 3. Transaction History
![Transactions](screenshots/transactions.png)

### 4. Profile Settings
![Profile Settings](screenshots/profile.png)

## 📁 Project Structure

```text
Expense-Tracker/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Transaction.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── transactionRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .env (created locally)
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

## ⚙️ Installation and Setup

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

Create a `.env` file inside the backend folder.

Add the following variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the placeholder values with your own credentials.

**Important:** Never upload your `.env` file or share your database credentials.

### 5. Start the Backend Server

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 6. Run the Frontend

Open the `frontend` folder using VS Code and launch `index.html` with the Live Server extension.

## 🔗 API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login to an account |
| PUT | `/api/auth/profile` | Update user profile |

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/transactions` | Add a transaction |
| GET | `/api/transactions` | Get user's transactions |
| PUT | `/api/transactions/:id` | Update a transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |

Transaction endpoints require JWT authentication.

## 🔐 Security

- Passwords are hashed before being stored.
- Protected API routes require a valid JWT.
- Each transaction is associated with its owner.
- Users can access and modify only their own transactions.
- Environment variables are used for sensitive configuration.
- `.env` and `node_modules` are excluded using `.gitignore`.

## 🔮 Future Improvements

- Monthly Expense Reports
- Interactive Charts and Visual Analytics
- Budget Planning
- Export Transactions to CSV or PDF
- Improved Mobile Experience

## 👩‍💻 Author

**Aastha Bharuka**

Full-Stack Development Project

---

If you find this project useful, feel free to explore the repository and give it a star!
