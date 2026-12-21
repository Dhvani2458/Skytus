# 💰 SpendWise – Expense Tracker

### Track Income • Manage Expenses • Monitor Your Balance

SpendWise is a full-stack expense tracking web application designed to help users manage their personal finances. It provides a simple and attractive dashboard to record income and expenses, monitor balances, and organize transactions in one place.

🌐 **Live Demo:** https://expense-tracker-sigma-one-13.vercel.app/

## ✨ Features

- 🔐 **User Authentication** – Register and log in securely.
- 💸 **Income Tracking** – Record and manage income.
- 💳 **Expense Tracking** – Add and monitor daily expenses.
- ✏️ **Transaction Management** – Add, edit, and delete transactions.
- 📊 **Financial Dashboard** – View total balance, income, and expenses.
- 🔍 **Search & Filter** – Find transactions easily.
- 🗂️ **Category Management** – Organize transactions by category.
- 📅 **Date Tracking** – Maintain transaction records with dates.
- 👤 **User-Specific Data** – Keep each user's transactions separate.
- 📱 **Responsive UI** – Clean and user-friendly interface.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tool |
| JavaScript | Application logic |
| CSS3 | Styling and responsive design |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Vercel | Frontend deployment |

## 📂 Project Structure

```text
Expense_Tracker/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env
│
├── src/
│   ├── api/
│   ├── components/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── public/
├── index.html
├── package.json
└── vite.config.js
```

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Dhvani2458/Skytus.git
```

### 2. Navigate to the Project

```bash
cd Skytus/React/Expense_Tracker
```

### 3. Install Frontend Dependencies

```bash
npm install
```

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
NODE_ENV=development
```

### 6. Start the Backend

```bash
npm run dev
```

### 7. Start the Frontend

Open another terminal:

```bash
cd Skytus/React/Expense_Tracker
npm run dev
```

Open the local URL provided by Vite.

## 🔒 Security

- Passwords are hashed using bcryptjs.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Protected transaction routes.
- User-specific transaction access.
- Environment variables for sensitive configuration.

## 📌 Future Enhancements

- Monthly expense reports.
- Interactive charts and analytics.
- Budget planning and tracking.
- Export transactions to CSV or PDF.
- Dark mode.
- Recurring transactions.

## 👩‍💻 Developer

**Dhvani Tandel**

B.Tech IT – Cyber Security

**Internship:** Skytus

**GitHub:** https://github.com/Dhvani2458

---

⭐ If you find this project useful, feel free to explore the repository!
