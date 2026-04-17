# Zeraki Analytics Integration — Setup Guide

## What is Zeraki?
Zeraki is a Kenyan EdTech platform providing school analytics, fee management,
and performance tracking for secondary schools.

## Step 1: Create a Zeraki account
1. Go to https://zeraki.co.ke
2. Register your school
3. Get your API key and School Code from the dashboard

## Step 2: Update the config in data.js
Open `js/data.js` and update the ZERAKI_CONFIG block:

```js
const ZERAKI_CONFIG = {
  apiKey:    'YOUR_ACTUAL_ZERAKI_API_KEY',  // from Zeraki dashboard
  schoolCode:'YOUR_SCHOOL_CODE',             // e.g. SUN2026
  baseUrl:   'https://api.zeraki.co.ke/v1',
  enabled:   true,   // ← change to true once key is set
};
```

## Step 3: What Zeraki powers in this portal

| Feature                  | Location                  |
|--------------------------|---------------------------|
| Student mean scores      | Student → My Grades       |
| Class position & rank    | Student → My Grades       |
| Performance improvement  | Student → Report Card     |
| Class analytics          | Admin → Class Analysis    |
| Fee collection analytics | Admin → Fees Management   |
| Payment mode breakdown   | Admin → Fees Management   |

## Demo Mode
When `enabled: false`, all Zeraki data is auto-generated from your
existing student records. No API key needed for demos.

## Payment Methods Supported
- **M-Pesa** — Safaricom STK Push (Daraja API)
- **Airtel Money** — STK Push (demo, needs Airtel API key)
- **Bank Transfer** — Manual confirmation flow
- **Cheque** — Submit details, bursar confirms

## Student Login Credentials
Each student can log in using:
- **Username:** Their admission number (e.g. SA/001)
- **Password:** pass + last 3 digits (e.g. pass001 for SA/001, pass025 for SA/025)

Parent logins:
- **Username:** P/001 through P/080
- **Password:** parent + last 3 digits (e.g. parent001 for P/001)

## All 80 Students by Class

| Class | Students | IDs         |
|-------|----------|-------------|
| 1A    | 10       | SA/001–010  |
| 1B    | 10       | SA/011–020  |
| 2A    | 10       | SA/021–030  |
| 2B    | 10       | SA/031–040  |
| 3A    | 10       | SA/041–050  |
| 3B    | 10       | SA/051–060  |
| 4A    | 10       | SA/061–070  |
| 4C    | 10       | SA/071–080  |
