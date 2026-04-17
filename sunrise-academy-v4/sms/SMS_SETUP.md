# SMS Setup Guide — Africa's Talking

## Step 1: Create an Africa's Talking account
1. Go to https://africastalking.com
2. Click **Sign Up** — it's free
3. Verify your email and phone number

## Step 2: Create a Sandbox app (for testing)
1. Log in to your dashboard
2. Go to **Sandbox** (top menu)
3. Create a new app — note your **API Key** and **Username**
4. In sandbox mode, SMS are FREE and go to the simulator, not real phones

## Step 3: Paste your API key into the portal
Open `sms/sms.js` and update lines 18–19:

```js
AT_USERNAME: 'your_username_here',   // your AT username
AT_API_KEY:  'your_api_key_here',    // your AT API key
```

## Step 4: Test in sandbox
1. In AT dashboard → Sandbox → SMS Simulator
2. Send an SMS from the portal — it appears in the simulator
3. Confirm it works before going live

## Step 5: Go live (send to real phones)
1. In AT dashboard, go to **Production**
2. Top up your account (KES 10 minimum via M-Pesa)
3. Register a Sender ID (e.g. SUNRISE) — takes 1–2 days approval
4. In `sms/sms.js`, change:

```js
AT_USERNAME: 'your_production_username',
AT_API_KEY:  'your_production_api_key',
AT_SANDBOX:  false,   // ← change this to false
SENDER_ID:   'SUNRISE', // ← your approved sender name
```

## SMS Pricing (Kenya)
- Outgoing SMS: ~KES 1 per message
- 100 parents = ~KES 100 per bulk send
- Top up via M-Pesa Paybill: 553344

## What each notification does

| Notification | Sent to | Trigger |
|---|---|---|
| Fee reminder | Parent phone | Manual or bulk from Fees page |
| Absence alert | Parent phone | When student marked absent |
| Late arrival | Parent phone | When student marked late |
| Low attendance | Parent phone | When attendance drops below threshold |
| Results ready | Parent phone | When term results published |
| Report card | Parent phone | When report cards are ready |
| Exam timetable | Parents + Teachers | When timetable published |
| Broadcast | All parents / teachers / everyone | Custom message |
| Teacher welcome | Teacher phone | When new teacher added |
| Teacher transfer | Teacher phone | When teacher marked as Transferred |

## Important Note
For production apps, move the API call to a backend server (Node.js/PHP)
to keep your API key secure. The current setup works fine for school demos
and small deployments.
