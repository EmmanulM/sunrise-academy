# Sunrise Academy Portal — Full Setup Guide

## Project Structure

```
sunrise-academy/
├── index.html              ← Main app entry point
├── css/main.css            ← All styles
├── js/
│   ├── data.js             ← School data (edit to customise)
│   ├── views.js            ← All page content
│   └── app.js              ← Login, navigation, actions
├── firebase/
│   └── firebase.js         ← Firebase config + DB adapter
├── mpesa/
│   └── mpesa.js            ← M-Pesa Daraja API integration
├── sms/
│   ├── sms.js              ← Africa's Talking SMS service
│   └── SMS_SETUP.md        ← SMS setup instructions
└── SETUP.md                ← This file
```

---

## 1. Run Locally (No Setup Needed)

Just open `index.html` in Chrome or use VS Code Live Server.
All data is stored in your browser's localStorage.

**Demo logins:**
| Role    | ID / Username | Password |
|---------|--------------|----------|
| Student | SA/001       | pass123  |
| Parent  | P/001        | parent1  |
| Teacher | staff01      | pass123  |
| Admin   | admin        | pass123  |

---

## 2. Firebase Setup (Real Database — Shared Across Devices)

### Step 1: Create Firebase project
1. Go to https://console.firebase.google.com
2. Click **Add project** → name it "Sunrise Academy"
3. Disable Google Analytics (optional) → Create project

### Step 2: Add a web app
1. In your project → click **</>** (Web)
2. Name it "Portal" → Register
3. Copy the `firebaseConfig` object shown

### Step 3: Paste config into firebase.js
Open `firebase/firebase.js` and replace:
```js
const FIREBASE_CONFIG = {
  apiKey:            "YOUR_API_KEY",         // ← paste yours
  authDomain:        "YOUR_PROJECT...",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT...",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID",
};
```

### Step 4: Enable services
In Firebase console:
- **Authentication** → Sign-in method → Email/Password → Enable
- **Firestore Database** → Create database → Start in test mode
- **Storage** → Get started → Start in test mode (for photo uploads)

### Step 5: Uncomment Firebase SDKs in index.html
Uncomment the 5 Firebase script lines near the top of `index.html`.

### Step 6: Create user accounts
In Firebase Authentication → Add user:
- Email: `james.doe@sunrise.ac.ke`, Password: `pass123`
- Email: `ochieng@sunrise.ac.ke`, Password: `pass123`
- Email: `admin@sunrise.ac.ke`, Password: `pass123`

Then in Firestore → users collection, add each user's profile:
```json
{
  "role": "student",
  "name": "James Doe",
  "initials": "JD",
  "form": "3B"
}
```

---

## 3. M-Pesa Integration

### Step 1: Safaricom Developer Portal
1. Go to https://developer.safaricom.co.ke
2. Sign up / log in
3. Create an app → note Consumer Key & Consumer Secret

### Step 2: Set up backend server
M-Pesa requires a server (to protect your credentials).
The Node.js template is inside `mpesa/mpesa.js` at the bottom.

Save it as `backend/server.js`, then:
```bash
npm install express axios cors
node backend/server.js
```

For public HTTPS (required by Safaricom), use:
```bash
npx ngrok http 3000
```
Copy the ngrok HTTPS URL → paste into `CALLBACK_URL` in server.js

### Step 3: Update mpesa.js
```js
SANDBOX_CONSUMER_KEY:    'your_key',
SANDBOX_CONSUMER_SECRET: 'your_secret',
BACKEND_URL: 'https://your-ngrok-url.ngrok.io/mpesa',
```

### Step 4: Test in sandbox
Use Safaricom test phone: `254708374149`, PIN: `any 6 digits`

### Step 5: Go live
- Apply for Daraja API production access on the portal
- Replace sandbox keys with production keys
- Set `IS_SANDBOX: false`

---

## 4. SMS Notifications

See `sms/SMS_SETUP.md` for full instructions.

Quick start:
1. Sign up at https://africastalking.com (free)
2. Get API key from dashboard
3. Open `sms/sms.js` → paste key on line 19

---

## 5. Deploy Online (So Anyone Can Access It)

### Option A: Netlify (Free, easiest)
1. Go to https://netlify.com
2. Drag your entire `sunrise-academy` folder onto the deploy area
3. You get a URL like `https://sunrise-abc123.netlify.app`

### Option B: Firebase Hosting (Recommended with Firebase)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### Option C: GitHub Pages
1. Push folder to GitHub
2. Settings → Pages → Deploy from main branch

---

## 6. Custom Domain

Buy a domain (e.g. `sunriseacademy.ac.ke`) from:
- Safaricom Domains
- Cloudflare (cheapest)
- Kenya Network Information Centre (KeNIC) for .ke domains

Point it to your Netlify/Firebase URL in the DNS settings.
SSL certificate is added automatically (free).

---

## Support

Built with:
- **Firebase** — Authentication, Firestore, Storage
- **Africa's Talking** — SMS (Kenya, +254)
- **Safaricom Daraja** — M-Pesa STK Push
- **Vanilla HTML/CSS/JS** — No frameworks needed
