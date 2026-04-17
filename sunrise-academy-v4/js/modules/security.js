// ═══════════════════════════════════════════════════════════════════════
//  SECURITY.JS  —  2FA, OTP, Exam Integrity, Anti-Cheat
// ═══════════════════════════════════════════════════════════════════════

const Security = {

  // ── 2FA / OTP ────────────────────────────────────────────────────────
  _otpStore: {},

  generateOTP(userId) {
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiry = Date.now() + 5 * 60 * 1000; // 5 minutes
    this._otpStore[userId] = { otp, expiry };
    return otp;
  },

  verifyOTP(userId, inputOtp) {
    const record = this._otpStore[userId];
    if (!record) return { success: false, error: 'No OTP found. Please request a new one.' };
    if (Date.now() > record.expiry) { delete this._otpStore[userId]; return { success: false, error: 'OTP expired. Please request a new one.' }; }
    if (record.otp !== inputOtp) return { success: false, error: 'Incorrect OTP. Please try again.' };
    delete this._otpStore[userId];
    return { success: true };
  },

  // Simulate SMS OTP (in production, calls Africa's Talking)
  async sendOTP(userId, phone) {
    const otp = this.generateOTP(userId);
    console.log(`[2FA Demo] OTP for ${userId}: ${otp}`); // Show in console for demo
    // In production: await sendSMS(phone, `Sunrise Academy: Your OTP is ${otp}. Valid for 5 minutes. Do not share.`, 'System');
    return { success: true, demo: true, otp }; // Return OTP in demo mode only
  },

  // ── EXAM INTEGRITY ENGINE ────────────────────────────────────────────
  examSession: null,

  startExam(examId, questions, duration) {
    this.examSession = {
      examId,
      startTime: Date.now(),
      duration: duration * 60 * 1000,
      questions: this.randomizeQuestions(questions),
      answers: {},
      tabSwitches: 0,
      warnings: 0,
      violations: [],
    };
    this.attachAntiCheat();
    return this.examSession;
  },

  randomizeQuestions(questions) {
    // Shuffle questions AND shuffle options within each question
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    return shuffled.map((q, i) => {
      const optsCopy = q.opts.map((o, j) => ({ text: o, original: j }));
      optsCopy.sort(() => Math.random() - 0.5);
      const newCorrect = optsCopy.findIndex(o => o.original === q.ans);
      return { ...q, opts: optsCopy.map(o => o.text), ans: newCorrect, displayNum: i + 1 };
    });
  },

  attachAntiCheat() {
    // Tab switch detection
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.examSession) {
        this.examSession.tabSwitches++;
        this.examSession.warnings++;
        this.examSession.violations.push({ time: new Date().toLocaleString(), type: 'Tab switch', count: this.examSession.tabSwitches });
        const el = document.getElementById('exam-warning-banner');
        if (el) {
          el.style.display = 'block';
          el.textContent = `⚠️ Warning ${this.examSession.warnings}/3: Tab switching detected. Next violation will auto-submit your exam.`;
          if (this.examSession.warnings >= 3) {
            setTimeout(() => this.autoSubmitExam('Too many violations'), 2000);
          }
        }
      }
    });
    // Right-click disable during exam
    document.addEventListener('contextmenu', (e) => { if (this.examSession) { e.preventDefault(); toast('Right-click disabled during exam'); } });
  },

  getRemainingTime() {
    if (!this.examSession) return 0;
    const elapsed = Date.now() - this.examSession.startTime;
    return Math.max(0, this.examSession.duration - elapsed);
  },

  submitExam(answers) {
    if (!this.examSession) return null;
    const session = this.examSession;
    const graded = AI.gradeQuiz(answers, session.questions.map(q => ({ question: q.q, correct: q.opts[q.ans], explanation: q.exp || '' })));
    const result = {
      examId: session.examId,
      submittedAt: new Date().toLocaleString(),
      duration: Math.round((Date.now() - session.startTime) / 60000),
      ...graded,
      tabSwitches: session.tabSwitches,
      violations: session.violations,
      flags: session.violations.length > 0 ? ['Tab switching detected'] : [],
    };
    this.examSession = null;
    document.removeEventListener('contextmenu', () => {});
    return result;
  },

  autoSubmitExam(reason) {
    if (!this.examSession) return;
    toast('Exam auto-submitted: ' + reason);
    const result = this.submitExam(this.examSession.answers);
    const el = document.getElementById('exam-container');
    if (el && result) showExamResult(result);
  },

  formatTime(ms) {
    const total = Math.floor(ms / 1000);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  },
};

// ── DOCUMENT MANAGEMENT ──────────────────────────────────────────────
const DocManager = {
  documents: [
    { id:'DOC/001', type:'Certificate',  title:'KCPE Certificate 2023',   student:'SA/001', issued:'Jan 2024', size:'245 KB', secure:true },
    { id:'DOC/002', type:'Transcript',   title:'Form 1–2 Academic Transcript', student:'SA/001', issued:'Dec 2025', size:'189 KB', secure:true },
    { id:'DOC/003', type:'ID',           title:'Student ID Card',          student:'SA/001', issued:'Feb 2026', size:'56 KB',  secure:false },
    { id:'DOC/004', type:'Report',       title:'Term 1 2026 Report Card',  student:'SA/001', issued:'Apr 2026', size:'134 KB', secure:true },
    { id:'DOC/005', type:'Letter',       title:'Bursary Application Letter',student:'SA/001', issued:'Mar 2026', size:'78 KB',  secure:false },
  ],

  getStudentDocs(studentId) {
    return this.documents.filter(d => d.student === studentId);
  },

  // Simulate secure download
  download(docId, studentId) {
    const doc = this.documents.find(d => d.id === docId);
    if (!doc) return false;
    if (doc.student !== studentId && currentRole !== 'admin') { toast('Access denied'); return false; }
    toast(`Downloading ${doc.title}...`);
    return true;
  },
};
