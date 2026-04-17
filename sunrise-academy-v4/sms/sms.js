// ════════════════════════════════════════════════════════════════════
//  SUNRISE ACADEMY — SMS NOTIFICATION SERVICE
//  Powered by Africa's Talking API
//
//  SETUP:
//  1. Sign up at https://africastalking.com
//  2. Create an app and get your API Key
//  3. Fill in AT_API_KEY and AT_USERNAME below
//  4. For production: set AT_SANDBOX = false
//  5. Top up your Africa's Talking account with airtime credit
// ════════════════════════════════════════════════════════════════════

const SMS_CONFIG = {
  AT_USERNAME: 'sandbox',           // Change to your AT username in production
  AT_API_KEY:  'YOUR_API_KEY_HERE', // Paste your Africa's Talking API key here
  AT_SANDBOX:  true,                // true = test mode (free), false = live
  SENDER_ID:   'SUNRISE',          // Your registered sender name (max 11 chars)
};

// Africa's Talking endpoint
const AT_URL = SMS_CONFIG.AT_SANDBOX
  ? 'https://api.sandbox.africastalking.com/version1/messaging'
  : 'https://api.africastalking.com/version1/messaging';

// ── LOG (persisted) ──────────────────────────────────────────────────
function getSMSLog() {
  try { return JSON.parse(localStorage.getItem('sa_sms_log') || '[]'); } catch { return []; }
}
function addSMSLog(entry) {
  const log = getSMSLog();
  log.unshift({ ...entry, id: Date.now(), sentAt: new Date().toLocaleString() });
  localStorage.setItem('sa_sms_log', JSON.stringify(log.slice(0, 200))); // keep last 200
}

// ── CORE SEND FUNCTION ───────────────────────────────────────────────
// NOTE: In a real production app, SMS should be sent from your backend
// server (Node.js/PHP) to protect your API key.
// This frontend version works for demos and prototypes.
async function sendSMS(to, message, recipientName = '') {
  // Normalise phone number to international format (+254...)
  const phone = normalisePhone(to);
  if (!phone) {
    addSMSLog({ to, recipientName, message, status: 'Failed', error: 'Invalid phone number' });
    return { success: false, error: 'Invalid phone number: ' + to };
  }

  if (SMS_CONFIG.AT_API_KEY === 'YOUR_API_KEY_HERE') {
    // Demo mode — log but don't actually send
    console.log(`[SMS DEMO] To: ${phone} | Msg: ${message}`);
    addSMSLog({ to: phone, recipientName, message, status: 'Demo (not sent)', error: 'API key not configured' });
    return { success: true, demo: true };
  }

  try {
    const body = new URLSearchParams({
      username: SMS_CONFIG.AT_USERNAME,
      to:       phone,
      message:  message,
      from:     SMS_CONFIG.SENDER_ID,
    });

    const res = await fetch(AT_URL, {
      method: 'POST',
      headers: {
        'Accept':       'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'apiKey':        SMS_CONFIG.AT_API_KEY,
      },
      body: body.toString(),
    });

    const data = await res.json();
    const recipient = data?.SMSMessageData?.Recipients?.[0];
    const success   = recipient?.status === 'Success' || recipient?.statusCode === 101;

    addSMSLog({
      to: phone, recipientName, message,
      status: success ? 'Sent' : 'Failed',
      cost:   recipient?.cost || '—',
      msgId:  recipient?.messageId || '—',
      error:  success ? null : (recipient?.status || 'Unknown error'),
    });

    return { success, data };
  } catch (err) {
    addSMSLog({ to: phone, recipientName, message, status: 'Error', error: err.message });
    return { success: false, error: err.message };
  }
}

// ── SEND TO MULTIPLE RECIPIENTS ──────────────────────────────────────
async function sendBulkSMS(recipients, message) {
  // recipients = [{ phone, name }]
  const results = [];
  for (const r of recipients) {
    const res = await sendSMS(r.phone, message, r.name);
    results.push({ ...r, ...res });
    await delay(150); // small delay between sends
  }
  return results;
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── PHONE NORMALISER ─────────────────────────────────────────────────
function normalisePhone(raw) {
  if (!raw) return null;
  let p = String(raw).replace(/[\s\-().+]/g, '');
  if (p.startsWith('0') && p.length === 10)  p = '+254' + p.slice(1);   // 07XX → +254
  if (p.startsWith('254') && p.length === 12) p = '+' + p;              // 254XX → +254
  if (p.startsWith('+254') && p.length === 13) return p;                // already good
  if (p.startsWith('+') && p.length >= 10)    return p;                 // other country
  return null; // unrecognised
}

// ════════════════════════════════════════════════════════════════════
//  PRE-BUILT NOTIFICATION TEMPLATES
// ════════════════════════════════════════════════════════════════════

const SMS = {

  // ── FEE REMINDERS ─────────────────────────────────────────────────
  feeReminder(studentName, balance, dueDate) {
    return `Sunrise Academy: Dear Parent/Guardian of ${studentName}, your fee balance of KES ${balance.toLocaleString()} is due by ${dueDate}. Pay via M-Pesa Paybill 123456 Acc: ${studentName.split(' ')[0].toUpperCase()}. Tel: 0700000000`;
  },

  feeReceived(studentName, amount, balance) {
    return `Sunrise Academy: Payment of KES ${amount.toLocaleString()} received for ${studentName}. Remaining balance: KES ${balance.toLocaleString()}. Thank you. Tel: 0700000000`;
  },

  // ── ATTENDANCE ────────────────────────────────────────────────────
  absenceAlert(studentName, date, period) {
    return `Sunrise Academy: ${studentName} was marked ABSENT on ${date}${period ? ' during ' + period : ''}. Please contact the school if this is in error. Tel: 0700000000`;
  },

  lateAlert(studentName, date, time) {
    return `Sunrise Academy: ${studentName} arrived LATE at ${time} on ${date}. Please ensure punctuality. Tel: 0700000000`;
  },

  lowAttendance(studentName, percentage) {
    return `Sunrise Academy ALERT: ${studentName}'s attendance has dropped to ${percentage}%. This may affect exam eligibility. Please contact the class teacher urgently. Tel: 0700000000`;
  },

  // ── GRADES & RESULTS ──────────────────────────────────────────────
  resultsReady(studentName, term) {
    return `Sunrise Academy: ${term} results for ${studentName} are now available on the student portal. Login at sunrise.ac.ke to view. Tel: 0700000000`;
  },

  reportCard(studentName, term, gpa, rank) {
    return `Sunrise Academy: ${studentName}'s ${term} report card - GPA: ${gpa}, Class Rank: ${rank}. Report card available for collection or view on the portal. Tel: 0700000000`;
  },

  // ── ANNOUNCEMENTS ─────────────────────────────────────────────────
  announcement(title, body) {
    const short = body.length > 100 ? body.slice(0, 97) + '...' : body;
    return `Sunrise Academy: ${title}. ${short} For more info visit the portal or call 0700000000`;
  },

  // ── EXAM REMINDERS ────────────────────────────────────────────────
  examReminder(studentName, examDate, subject, venue) {
    return `Sunrise Academy: Reminder for ${studentName} - ${subject} exam on ${examDate} at ${venue}. Arrive 15 mins early with student ID and stationery. Tel: 0700000000`;
  },

  examTimetableReady(studentName) {
    return `Sunrise Academy: End of Term 2 exam timetable is now available. ${studentName}, please check the portal for your exam schedule. Exams begin 20 Apr 2026. Tel: 0700000000`;
  },

  // ── TEACHER NOTIFICATIONS ─────────────────────────────────────────
  teacherTransfer(teacherName, fromSchool, toSchool, effectiveDate) {
    return `Sunrise Academy HR: Dear ${teacherName}, your transfer from ${fromSchool} to ${toSchool} is confirmed effective ${effectiveDate}. Please report to the new station with your transfer letter. Tel: 0700000000`;
  },

  teacherWelcome(teacherName, dept, reportDate) {
    return `Welcome to Sunrise Academy, ${teacherName}! You are posted to the ${dept} department. Please report on ${reportDate} with your TSC certificate and ID. Tel: 0700000000`;
  },

  // ── GENERAL ───────────────────────────────────────────────────────
  custom(message) { return message; },
};

// ════════════════════════════════════════════════════════════════════
//  HIGH-LEVEL ACTION FUNCTIONS (called from the portal UI)
// ════════════════════════════════════════════════════════════════════

// Send fee reminder to one student's parent
async function smsFeeReminder(studentId) {
  const s = DB.students.find(s => s.id === studentId);
  if (!s || !s.phone) return { success: false, error: 'No phone number for ' + studentId };
  const msg = SMS.feeReminder(s.name, 15000, '30 Mar 2026');
  return sendSMS(s.phone, msg, s.parent || s.name);
}

// Send fee reminders to ALL students with outstanding balances
async function smsFeeRemindersAll() {
  const recipients = DB.students
    .filter(s => s.phone && s.status === 'Active')
    .map(s => ({ phone: s.phone, name: s.parent || s.name }));
  const msg = SMS.feeReminder('your child', 15000, '30 Mar 2026');
  return sendBulkSMS(recipients, msg);
}

// Send absence alert to parent
async function smsAbsenceAlert(studentId, date = 'today') {
  const s = DB.students.find(s => s.id === studentId);
  if (!s || !s.phone) return { success: false, error: 'No phone number' };
  return sendSMS(s.phone, SMS.absenceAlert(s.name, date), s.parent);
}

// Send announcement to all parents
async function smsAnnouncement(title, body, audience = 'All') {
  const recipients = DB.students
    .filter(s => s.phone && s.status === 'Active')
    .map(s => ({ phone: s.phone, name: s.parent || s.name }));
  if (audience === 'Teachers' || audience === 'All') {
    DB.teachers.filter(t => t.phone && t.status === 'Active')
      .forEach(t => recipients.push({ phone: t.phone, name: t.name }));
  }
  return sendBulkSMS(recipients, SMS.announcement(title, body));
}

// Send exam timetable notification to all students' parents
async function smsExamTimetable() {
  const results = [];
  for (const s of DB.students.filter(st => st.phone && st.status === 'Active')) {
    const res = await sendSMS(s.phone, SMS.examTimetableReady(s.name), s.parent);
    results.push({ name: s.name, ...res });
    await delay(150);
  }
  return results;
}

// Send teacher transfer notification
async function smsTeacherTransfer(teacherId, toSchool, effectiveDate) {
  const t = DB.teachers.find(t => t.id === teacherId);
  if (!t || !t.phone) return { success: false, error: 'No phone number' };
  return sendSMS(t.phone, SMS.teacherTransfer(t.name, 'Sunrise Academy', toSchool, effectiveDate), t.name);
}

// Send welcome SMS to new teacher
async function smsTeacherWelcome(teacherId) {
  const t = DB.teachers.find(t => t.id === teacherId);
  if (!t || !t.phone) return { success: false, error: 'No phone number' };
  const today = new Date().toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
  return sendSMS(t.phone, SMS.teacherWelcome(t.name, t.dept, today), t.name);
}

// Send report card notification
async function smsReportCards() {
  const results = [];
  for (const s of DB.students.filter(st => st.phone && st.status === 'Active')) {
    const res = await sendSMS(s.phone, SMS.reportCard(s.name, 'Term 2 2026', '3.7', '4th / 30'), s.parent);
    results.push({ name: s.name, ...res });
    await delay(150);
  }
  return results;
}
