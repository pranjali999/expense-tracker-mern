# 💸 Expense Tracker (MERN)

A small full-stack app to record, categorise and summarise personal expenses.

**Problem solved:** people lose track of where their money goes. This app lets you log expenses quickly, filter them by category and see totals per category.

## Features
- Add, edit and delete expenses (title, amount, category, date, note)
- Filter the list by category
- Summary panel: overall total and per-category totals (MongoDB aggregation)
- Client-side and server-side validation with clear error messages
- Centralised API error handling (400 / 404 / 500)
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js · Jest/Supertest

## Architecture
```
Browser (React, Vite :5173)
   │  fetch /api/*   (Vite dev proxy)
   ▼
Express API (:5000)
   routes → controllers → Mongoose model → MongoDB
                 └── middleware: validateId, notFound, errorHandler
```
```
server/src/  models/  controllers/  routes/  middleware/  app.js  server.js
server/tests/        API tests
client/src/  components/ (ExpenseForm, ExpenseList, Summary)  api.js  App.jsx
```
`app.js` (Express app) is separate from `server.js` (DB connection + listen) so tests can import the app without starting a server.

### API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses?category=&from=&to=` | List (optionally filtered) |
| GET | `/api/expenses/summary` | Total + per-category totals |
| POST | `/api/expenses` | Create |
| PUT | `/api/expenses/:id` | Update |
| DELETE | `/api/expenses/:id` | Delete |

## Setup
Prerequisites: Node 18+, MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone <your-repo-url> && cd expense-tracker

# backend
cd server
npm install
cp .env.example .env      # edit MONGO_URI if needed
npm run dev               # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

## Run tests
```bash
cd server && npm test
```
Tests cover create/list/filter/update/delete, validation failures, malformed JSON, invalid and unknown ids, and the summary aggregation.

## Screenshots
_Add 2–3 screenshots here (main page, validation error, filtered list)._

## Known limitations
- No authentication; all expenses are shared (single-user app)
- No pagination on the expense list
- Amounts use floating-point numbers (rounded in the summary); a production app would store integer paise
- Frontend has no automated tests (only manual testing)

## AI development experience – Code0
_Fill this in truthfully after using the Code0 extension. Suggested format for each of 3–5 entries:_

### 1. <Task, e.g. "Generating Jest tests for the delete endpoint">
- **What I asked Code0:** …
- **How it helped:** …
- **What I verified myself:** (ran the tests, read the generated code, checked edge cases, fixed X)
- **Outcome:** …

### 2. … (repeat)
