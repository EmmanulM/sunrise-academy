// ════════════════════════════════════════════════════════════════════
//  M-PESA DARAJA API INTEGRATION — Sunrise Academy
//
//  SETUP:
//  1. Go to https://developer.safaricom.co.ke
//  2. Create an app → get Consumer Key & Consumer Secret
//  3. Register your Callback URL (needs HTTPS — use ngrok for testing)
//  4. Register your Shortcode (Paybill or Till)
//  5. Fill in the values below
//
//  NOTE: M-Pesa STK Push requires a server-side backend because:
//    - OAuth tokens must be generated server-side (to hide credentials)
//    - The callback URL must be a public HTTPS endpoint
//  This file provides the client-side UI + a Node.js backend template.
// ════════════════════════════════════════════════════════════════════

const MPESA_CONFIG = {
  // ── Sandbox (testing) ──────────────────────────────────────────────
  SANDBOX_CONSUMER_KEY:    'YOUR_SANDBOX_CONSUMER_KEY',
  SANDBOX_CONSUMER_SECRET: 'YOUR_SANDBOX_CONSUMER_SECRET',
  SANDBOX_SHORTCODE:       '174379',       // Safaricom test shortcode
  SANDBOX_PASSKEY:         'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919',

  // ── Production ─────────────────────────────────────────────────────
  LIVE_CONSUMER_KEY:    'YOUR_LIVE_CONSUMER_KEY',
  LIVE_CONSUMER_SECRET: 'YOUR_LIVE_CONSUMER_SECRET',
  LIVE_SHORTCODE:       'YOUR_PAYBILL_NUMBER',   // e.g. 123456
  LIVE_PASSKEY:         'YOUR_LIVE_PASSKEY',

  // ── Your backend API URL ────────────────────────────────────────────
  // In production, your Node.js server handles the M-Pesa OAuth token.
  // For local testing with Node.js backend: 'http://localhost:3000/mpesa'
  BACKEND_URL: 'http://localhost:3000/mpesa',

  IS_SANDBOX: true,   // ← change to false for production
};

// ── PAYMENT LOG (persisted) ───────────────────────────────────────────
function getPaymentLog() {
  try { return JSON.parse(localStorage.getItem('sa_payments') || '[]'); } catch { return []; }
}
function addPaymentLog(entry) {
  const log = getPaymentLog();
  log.unshift({ ...entry, id: 'PAY' + Date.now(), createdAt: new Date().toLocaleString() });
  localStorage.setItem('sa_payments', JSON.stringify(log.slice(0, 500)));
}

// ── STK PUSH (client calls your backend, backend calls Safaricom) ──────
async function mpesaStkPush({ phone, amount, studentName, studentId, description }) {
  // Normalise phone
  let p = String(phone).replace(/[\s\-().+]/g, '');
  if (p.startsWith('0') && p.length === 10) p = '254' + p.slice(1);
  if (p.startsWith('+')) p = p.slice(1);

  const payload = {
    phone:       p,
    amount:      Math.round(amount),
    studentId,
    studentName,
    description: description || `School fees – ${studentName}`,
    sandbox:     MPESA_CONFIG.IS_SANDBOX,
  };

  // If no backend configured, run in demo mode
  if (MPESA_CONFIG.BACKEND_URL === 'http://localhost:3000/mpesa' &&
      MPESA_CONFIG.SANDBOX_CONSUMER_KEY === 'YOUR_SANDBOX_CONSUMER_KEY') {
    return mpesaDemoMode(payload);
  }

  try {
    const res = await fetch(MPESA_CONFIG.BACKEND_URL + '/stk-push', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();

    if (data.ResponseCode === '0') {
      addPaymentLog({ ...payload, status: 'Pending', checkoutId: data.CheckoutRequestID });
      return { success: true, checkoutId: data.CheckoutRequestID, message: 'STK push sent to ' + phone };
    } else {
      addPaymentLog({ ...payload, status: 'Failed', error: data.errorMessage });
      return { success: false, error: data.errorMessage || 'STK push failed' };
    }
  } catch (e) {
    addPaymentLog({ ...payload, status: 'Error', error: e.message });
    return { success: false, error: 'Could not reach payment server: ' + e.message };
  }
}

// ── DEMO MODE (no backend needed) ─────────────────────────────────────
function mpesaDemoMode(payload) {
  const ref = 'DEMO' + Math.random().toString(36).slice(2,10).toUpperCase();
  addPaymentLog({ ...payload, status: 'Demo', mpesaRef: ref });
  return {
    success:   true,
    demo:      true,
    mpesaRef:  ref,
    message:   `[DEMO] STK push simulated for ${payload.phone}. Ref: ${ref}`,
  };
}

// ── CHECK PAYMENT STATUS ──────────────────────────────────────────────
async function mpesaCheckStatus(checkoutId) {
  if (!checkoutId || checkoutId.startsWith('DEMO')) return { status: 'Demo' };
  try {
    const res = await fetch(MPESA_CONFIG.BACKEND_URL + '/query', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ checkoutId }),
    });
    return await res.json();
  } catch (e) {
    return { status: 'Unknown', error: e.message };
  }
}

// ════════════════════════════════════════════════════════════════════
//  NODE.JS BACKEND TEMPLATE
//  Save as: backend/server.js
//  Run: npm install express axios cors && node server.js
// ════════════════════════════════════════════════════════════════════
const NODE_BACKEND_TEMPLATE = `
const express = require('express');
const axios   = require('axios');
const cors    = require('cors');
const app     = express();

app.use(cors());
app.use(express.json());

const CONSUMER_KEY    = 'YOUR_CONSUMER_KEY';
const CONSUMER_SECRET = 'YOUR_CONSUMER_SECRET';
const SHORTCODE       = 'YOUR_SHORTCODE';
const PASSKEY         = 'YOUR_PASSKEY';
const CALLBACK_URL    = 'https://yourdomain.com/mpesa/callback';
const IS_SANDBOX      = true;

const BASE_URL = IS_SANDBOX
  ? 'https://sandbox.safaricom.co.ke'
  : 'https://api.safaricom.co.ke';

// Generate OAuth token
async function getToken() {
  const creds = Buffer.from(CONSUMER_KEY + ':' + CONSUMER_SECRET).toString('base64');
  const res = await axios.get(BASE_URL + '/oauth/v1/generate?grant_type=client_credentials', {
    headers: { Authorization: 'Basic ' + creds }
  });
  return res.data.access_token;
}

// STK Push endpoint
app.post('/mpesa/stk-push', async (req, res) => {
  try {
    const { phone, amount, studentId, studentName, description } = req.body;
    const token     = await getToken();
    const timestamp = new Date().toISOString().replace(/[^0-9]/g,'').slice(0,14);
    const password  = Buffer.from(SHORTCODE + PASSKEY + timestamp).toString('base64');

    const response = await axios.post(BASE_URL + '/mpesa/stkpush/v1/processrequest', {
      BusinessShortCode: SHORTCODE,
      Password:          password,
      Timestamp:         timestamp,
      TransactionType:   'CustomerPayBillOnline',
      Amount:            amount,
      PartyA:            phone,
      PartyB:            SHORTCODE,
      PhoneNumber:       phone,
      CallBackURL:       CALLBACK_URL,
      AccountReference:  studentId,
      TransactionDesc:   description,
    }, { headers: { Authorization: 'Bearer ' + token } });

    res.json(response.data);
  } catch (e) {
    res.status(500).json({ error: e.response?.data || e.message });
  }
});

// M-Pesa callback (Safaricom posts payment result here)
app.post('/mpesa/callback', (req, res) => {
  const body = req.body.Body?.stkCallback;
  console.log('M-Pesa callback:', JSON.stringify(body, null, 2));
  // Save to your database here
  res.json({ ResultCode: 0, ResultDesc: 'Success' });
});

app.listen(3000, () => console.log('Server running on port 3000'));
`;
