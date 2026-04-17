# Sunrise Academy Portal

A complete school management portal with Student, Teacher, and Admin roles.

## Project Structure

```
sunrise-academy/
├── index.html        ← Open this file to run the app
├── css/
│   └── main.css      ← All styles
├── js/
│   ├── data.js       ← School data (students, grades, fees, etc.)
│   ├── views.js      ← Page content for each section
│   └── app.js        ← Login, navigation, and actions
└── README.md
```

## How to Run

### Option 1 — VS Code Live Server (recommended)
1. Open the `sunrise-academy` folder in VS Code
2. Install the **Live Server** extension (by Ritwick Dey)
3. Right-click `index.html` → **Open with Live Server**
4. The portal opens at `http://127.0.0.1:5500`

### Option 2 — Double-click
Just double-click `index.html` — it opens directly in your browser. No setup needed.

## Demo Login Credentials

| Role    | Username | Password |
|---------|----------|----------|
| Student | SA/001   | pass123  |
| Teacher | staff01  | pass123  |
| Admin   | admin    | pass123  |

## Customising Your School Data

Open `js/data.js` and edit:

- **`DB.users`** — Add/change login accounts
- **`DB.students`** — Your student list
- **`DB.grades`** — Subject grades and percentages
- **`DB.assessments`** — Test and exam results
- **`DB.fees`** — Fee amounts and due dates
- **`DB.timetable`** — Weekly class schedule
- **`DB.announcements`** — School notices (also saved to browser storage)

## Features

- ✅ Login screen with role selection (Student / Teacher / Admin)
- ✅ Student dashboard — GPA, attendance, today's classes, recent results
- ✅ Grades — subject performance with progress bars, assessment history
- ✅ Attendance — calendar view, by-subject breakdown, absence record
- ✅ Timetable — full weekly schedule with colour-coded subjects
- ✅ Fees & Payments — statements, balances, payment form
- ✅ Messages — inbox and compose
- ✅ Announcements — read (students/teachers), post & delete (admin)
- ✅ Admin student directory with live search
- ✅ Persistent announcements via localStorage

## Next Steps

To connect to a real database, replace the `DB` object in `data.js` with
`fetch()` API calls to your backend server.

Example:
```js
// Replace this:
students: [ { id:'SA/001', name:'James Doe', ... } ]

// With this:
students: await fetch('/api/students').then(r => r.json())
```

Recommended backend options:
- **Firebase** (easiest, no server needed)
- **Node.js + Express + MySQL**
- **Supabase** (PostgreSQL with built-in auth)
