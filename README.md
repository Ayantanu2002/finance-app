# FinanceFlow 💸 — Personal Finance Manager

A full-stack personal finance web app built with React, Node.js, Express, and MongoDB.

---

## 🗂 Project Structure

```
finance-app/
├── backend/
│   ├── config/
│   │   └── db.js                # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Auth logic
│   │   ├── transactionController.js
│   │   ├── budgetController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   └── auth.js              # JWT middleware
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Transaction.js       # Transaction schema
│   │   └── Budget.js            # Budget schema
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   ├── budgets.js
│   │   └── reports.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── index.html           # Tailwind CDN + Google Fonts
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/
│   │   │       └── Layout.js    # Sidebar + routing wrapper
│   │   ├── context/
│   │   │   ├── AuthContext.js   # Auth state
│   │   │   └── ThemeContext.js  # Dark/light mode
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js     # Stats + charts
│   │   │   ├── Transactions.js  # CRUD + filters
│   │   │   ├── Budgets.js       # Per-category budgets
│   │   │   ├── Reports.js       # Monthly/yearly reports + CSV
│   │   │   └── Settings.js      # Profile + theme
│   │   ├── utils/
│   │   │   └── api.js           # Axios instance
│   │   ├── App.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
│
├── package.json                  # Root: run both with concurrently
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js >= 16
- MongoDB (local or MongoDB Atlas)

### 2. Clone & Install

```bash
git clone <repo-url>
cd finance-app

# Install dependencies
npm install          # installs concurrently
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configure Environment Variables

**Backend** — copy and edit:
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/financeapp
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=30d
NODE_ENV=development
```

**Frontend** — copy and edit:
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Run the Application

```bash
# From root directory - runs both frontend + backend
cd ..
npm run dev

# Or separately:
npm run dev:backend   # Backend on :5000
npm run dev:frontend  # Frontend on :3000
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔌 REST API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update name/currency |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | List with filters (type, category, dateRange, page) |
| GET | `/api/transactions/dashboard` | Stats: balance, income, expenses, charts |
| POST | `/api/transactions` | Create transaction |
| PUT | `/api/transactions/:id` | Update |
| DELETE | `/api/transactions/:id` | Delete |

### Budgets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budgets?month=&year=` | List with spending info |
| POST | `/api/budgets` | Create/update budget |
| DELETE | `/api/budgets/:id` | Remove budget |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/monthly?month=&year=` | Monthly report |
| GET | `/api/reports/yearly?year=` | Yearly report with monthly breakdown |
| GET | `/api/reports/export/csv` | Download CSV |

---

## 🗄 Database Schemas

### User
- `name`, `email` (unique), `password` (hashed), `currency`, `darkMode`

### Transaction
- `user` (ref), `type` (income/expense), `amount`, `category`, `note`, `date`
- Indexed by: `(user, date)`, `(user, type)`, `(user, category)`

### Budget
- `user` (ref), `category`, `amount`, `month`, `year`
- Unique index on `(user, category, month, year)` — upsert-safe

---

## ✨ Features

- **Auth** — JWT-based register/login, bcrypt password hashing, protected routes
- **Dashboard** — Total balance, monthly income/expenses/savings, pie chart (category spending), line chart (6-month trend), category progress bars
- **Transactions** — Add/edit/delete, filter by type/category/date range, pagination
- **Budgets** — Per-category monthly budgets, spending progress, over-budget alerts
- **Reports** — Monthly & yearly analytics, bar chart, CSV export
- **Settings** — Profile update, multi-currency support, dark/light mode toggle
- **UI** — Responsive sidebar layout, glass morphism design, Syne + DM Sans fonts, dark-first aesthetic

---

## 🔒 Security
- JWT tokens with expiry
- bcrypt password hashing (10 rounds)
- express-validator input validation
- User ownership checks on all mutations
- Protected API routes via middleware

---

## ☁️ Deployment

### Backend (Railway / Render / Heroku)
1. Set environment variables (MONGO_URI, JWT_SECRET)
2. Set start command: `node server.js`

### Frontend (Vercel / Netlify)
1. Build: `npm run build`
2. Set `REACT_APP_API_URL` to your deployed backend URL

### MongoDB Atlas (Cloud DB)
1. Create cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Get connection string → use as `MONGO_URI`

---

## 📦 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router 6, Chart.js, Tailwind CSS (CDN) |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Validation | express-validator |
| Notifications | react-hot-toast |
