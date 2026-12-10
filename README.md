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
- Date-range filter (From/To) with validation.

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
cd server && npm test (23)
```
Tests cover create/list/filter/update/delete, validation failures, malformed JSON, invalid and unknown ids, and the summary aggregation.

## Screenshots
![Main page](screenshots/main.png)
![Validation error](screenshots/validation.png)
![Filters](screenshots/filter.png)
![Passing tests](screenshots/tests.png)

## Known limitations
- No authentication; all expenses are shared (single-user app)
- No pagination on the expense list
- Amounts use floating-point numbers (rounded in the summary); a production app would store integer paise
- Frontend has no automated tests (only manual testing)
- The Summary panel always shows all-time totals, not the filtered view

## AI development experience – Code0
## AI development experience – Code0

I used the **CodeZero (Code0) VS Code extension** with the OpenRouter free model. For each task I read the plan or answer before accepting anything, and then tested the result myself. Below are the tasks, with what I verified independently.

### 1. Understanding the data flow
- **What I asked:** how an expense travels from `ExpenseForm.jsx` to MongoDB.
- **How Code0 helped:** it listed the seven stages correctly: form, `App.jsx`, `api.js`, routes, controller, model, MongoDB.
- **What I verified:** I traced each stage in the code myself. The explanation did not mention the Vite dev proxy, `express.json()` in `app.js`, server-side validation and the error handler, or the response-and-refresh cycle. I added these to my own understanding.
- **Outcome:** I can explain the full request path, including the parts Code0 left out.
- ![Code0 data flow](screenshots/code0-flow.png)

### 2. Planning and building the date-range filter
- **What I asked:** to plan From/To date filters for the expense list. Code0 asked me a design question (apply on change or with an Apply button) and I chose to apply on change, to match the category filter.
- **How Code0 helped:** it found that the backend already supported `from` and `to`, and drafted a two-task plan.
- **What I verified:** I reviewed the plan and asked for changes before approving: one function signature, `getExpenses({ category, from, to })`, query building with `URLSearchParams`, an error when From is later than To, and a Clear dates button. When I tested the result, requests failed with a 404 (`/api/expensesfrom=[object HTMLInputElement]`). I found two bugs from the Network tab: the query string had no `?`, and the date state held the input element instead of `e.target.value`. [Describe here honestly how you fixed them, and whether you used help from another source.]
- **Outcome:** a working From/To filter, which I tested with only From, only To, both, From later than To, Clear, and combined with the category filter.
- ![Code0 plan](screenshots/code0-plan.png)

### 3. Reviewing the API for edge cases
- **What I asked:** to review `expenseController.js` and `errorHandler.js` for missing edge cases.
- **How Code0 helped:** it ran a reviewer agent and then checked the agent's claims against real behavior, correcting several wrong ones. It found: invalid date strings return a vague 400, `from` later than `to` returns an empty 200, and the `to` date was treated as midnight, so an expense later in the day on the To date was excluded. It concluded `errorHandler.js` needed no change.
- **What I verified:** I understood why each case matters and why `$lt` next-midnight makes the To date inclusive. I applied the proposed fix to the controller by hand because my free request quota had run out, and tested it with `curl` and automated tests.
- **Outcome:** the API now returns clear 400 messages for bad or reversed dates, and the To date includes the whole day.
- ![Code0 review](screenshots/code0-review.png)

### 4. Automated tests for the date-range filter
- **What I did:** after the Code0 review (task 3 above) showed that `to` was treated as midnight, I added six tests to `server/tests/expense.test.js` for `GET /api/expenses`: only `from`, only `to`, both, an expense later in the day on the `to` date, an invalid date string, and `from` later than `to`. I wrote these with help from a separate AI assistant, not Code0, and then ran and checked them myself.
- **What I verified:** I ran `npm test` and all 19 tests pass (13 original plus 6 new). The "later in the day on the To date" test is the important one: it uses an expense at 15:00 on the To date, so it fails if the controller uses `$lte` with midnight and passes with the inclusive `$lt` next-midnight fix. I confirmed it by [temporarily switching the controller back and watching the test fail, then restoring it — only write this if you really did it].
- **Outcome:** the date filter is covered by automated tests, and the inclusive-To-date bug cannot return unnoticed.all (23) test passed.
- ![Passing tests](screenshots/tests-passed.png)

Built by Pranjali Pranesh Yeotikar.

