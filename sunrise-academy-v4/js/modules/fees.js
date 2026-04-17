// ═══════════════════════════════════════════════════════════════════════
//  FEES.JS  —  Fee management, receipts, manual recording, Excel export
// ═══════════════════════════════════════════════════════════════════════

const FeeManager = {
  _key: (studentId) => 'sa_fee_payments_' + studentId,

  // Get all payments for a student
  getPayments(studentId) {
    try { return JSON.parse(localStorage.getItem(this._key(studentId)) || '[]'); } catch { return []; }
  },

  // Get ALL payments school-wide
  getAllPayments() {
    const all = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('sa_fee_payments_')) {
          const payments = JSON.parse(localStorage.getItem(key) || '[]');
          all.push(...payments);
        }
      }
    } catch {}
    return all.sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  // Record a payment (admin manual entry or system)
  recordPayment({ studentId, studentName, form, amount, method, reference, term, recordedBy }) {
    const payments = this.getPayments(studentId);
    const receiptNo = 'RCP/' + new Date().getFullYear() + '/' + String(payments.length + 1).padStart(4, '0') + '/' + studentId.replace('/', '');
    const payment = {
      id: 'PAY_' + Date.now(),
      studentId, studentName, form, amount: parseInt(amount),
      method, reference: reference || receiptNo,
      term: term || 'Term 2 2026',
      date: new Date().toLocaleString('en-GB'),
      receiptNo,
      recordedBy: recordedBy || currentUser?.name || 'System',
      status: 'Confirmed',
    };
    payments.unshift(payment);
    try { localStorage.setItem(this._key(studentId), JSON.stringify(payments.slice(0, 500))); } catch {}
    return payment;
  },

  // Get fee summary for a student
  getSummary(studentId) {
    const payments = this.getPayments(studentId);
    const total    = 135000; // full year
    const paid     = payments.filter(p => p.status === 'Confirmed').reduce((a, p) => a + p.amount, 0);
    const balance  = Math.max(0, total - paid);
    return { total, paid, balance, payments };
  },

  // Generate printable receipt HTML
  generateReceipt(payment) {
    const s = DB.students.find(x => x.id === payment.studentId) || {};
    const win = window.open('', '_blank');
    win.document.write(`<!DOCTYPE html><html><head><title>Receipt — ${payment.receiptNo}</title>
    <style>*{box-sizing:border-box;margin:0;padding:0;}body{font-family:Arial,sans-serif;padding:30px 40px;color:#1a1a1a;max-width:500px;margin:0 auto;}
    .logo{width:50px;height:50px;background:#185FA5;border-radius:8px;display:flex;align-items:center;justify-content:center;margin-bottom:8px;}
    .logo svg{width:28px;height:28px;fill:white;}
    .header{text-align:center;border-bottom:2px solid #185FA5;padding-bottom:14px;margin-bottom:18px;}
    h1{font-size:18px;color:#185FA5;margin-bottom:2px;}
    .receipt-no{font-size:13px;font-weight:700;color:#185FA5;text-align:center;margin:10px 0;}
    .row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #eee;font-size:13px;}
    .row .label{color:#666;}.row .value{font-weight:600;}
    .amount-box{background:#185FA5;color:white;border-radius:8px;padding:14px;text-align:center;margin:16px 0;}
    .amount-box .amt{font-size:28px;font-weight:300;}.amount-box .lbl{font-size:11px;opacity:.8;text-transform:uppercase;letter-spacing:.05em;}
    .footer{text-align:center;font-size:11px;color:#999;margin-top:16px;border-top:1px solid #eee;padding-top:12px;}
    .stamp-area{border:2px dashed #ddd;border-radius:50%;width:90px;height:90px;display:flex;align-items:center;justify-content:center;margin:14px auto;font-size:10px;color:#ccc;text-align:center;}
    @media print{body{padding:14px;}}</style></head><body>
    <div class="header">
      <div class="logo" style="margin:0 auto 8px;"><svg viewBox="0 0 24 24"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg></div>
      <h1>Sunrise Academy</h1>
      <div style="font-size:11px;color:#666;">P.O. Box 1234-00100, Nairobi · Tel: 0700 000 000</div>
      <div style="font-size:12px;font-weight:700;color:#185FA5;margin-top:4px;">OFFICIAL FEE RECEIPT</div>
    </div>
    <div class="receipt-no">Receipt No: ${payment.receiptNo}</div>
    <div class="amount-box">
      <div class="lbl">Amount Paid</div>
      <div class="amt">KES ${Number(payment.amount).toLocaleString()}</div>
    </div>
    ${[['Student Name',payment.studentName||s.name||'—'],['Admission No.',payment.studentId],['Form / Class','Form '+(s.form||'—')],['Payment Method',payment.method],['Reference / Trans. No.',payment.reference||'—'],['Term',payment.term||'—'],['Date & Time',payment.date],['Received by',payment.recordedBy||'—'],['Status',payment.status||'Confirmed']].map(([l,v])=>`<div class="row"><span class="label">${l}</span><span class="value">${v}</span></div>`).join('')}
    <div class="stamp-area">OFFICIAL<br/>STAMP</div>
    <div class="footer">
      This is an official receipt from Sunrise Academy.<br/>
      Keep this receipt for your records.<br/>
      Generated: ${new Date().toLocaleString()}
    </div>
    <script>window.onload=()=>window.print();<\/script></body></html>`);
    win.document.close();
  },

  // Export all payments to Excel-friendly CSV
  exportPaymentsExcel() {
    const payments = this.getAllPayments();
    const rows = [['Receipt No','Student ID','Student Name','Form','Amount (KES)','Method','Reference','Term','Date','Recorded By','Status']];
    payments.forEach(p => rows.push([p.receiptNo||'—',p.studentId||'—',p.studentName||'—',p.form||'—',p.amount||0,p.method||'—',p.reference||'—',p.term||'—',p.date||'—',p.recordedBy||'—',p.status||'—']));
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a'); a.href = url; a.download = 'fee_payments_' + new Date().toISOString().split('T')[0] + '.csv'; a.click();
    URL.revokeObjectURL(url);
    toast('Fee payments exported ✓');
  },
};

// ── EXCEL EXPORT (Analytics) ─────────────────────────────────────────
const ExcelExport = {
  // Export grades to CSV (Excel-compatible)
  gradesCSV(classId) {
    const students = DB.students.filter(s => s.form === classId && s.status !== 'Transferred');
    const headers  = ['Adm. No.','Name','Form','Gender',...CORE_SUBJECTS,'Mean Score','Mean Grade','GPA','Attendance','Status'];
    const rows     = [headers];
    students.forEach(s => {
      const grades = generateGrades(s.id);
      const mean   = Math.round(grades.reduce((a,g) => a+g.pct,0)/grades.length);
      const grade  = mean>=80?'A':mean>=70?'B+':mean>=60?'B':mean>=50?'C':'D';
      rows.push([s.id,s.name,s.form,s.gender==='M'?'Male':'Female',...grades.map(g=>g.pct),mean,grade,s.gpa,s.attend+'%',s.status]);
    });
    this._dl(rows, 'grades_form_'+classId);
  },

  studentsCSV() {
    const rows = [['Adm. No.','Name','Form','Gender','GPA','Attendance','Status','Parent','Phone','Email','DOB']];
    DB.students.forEach(s => rows.push([s.id,s.name,s.form,s.gender==='M'?'Male':'Female',s.gpa,s.attend+'%',s.status,s.parent||'—',s.phone||'—',s.email||'—',s.dob||'—']));
    this._dl(rows, 'students_all');
  },

  teachersCSV() {
    const rows = [['Staff ID','Name','Subject','Department','TSC No.','Qualification','Classes','Phone','Email','Status']];
    DB.teachers.forEach(t => rows.push([t.staffId||t.id,t.name,t.subject||t.dept,t.dept,t.tscNo||'—',t.qual||'—',t.classes||'—',t.phone||'—',t.email||'—',t.status]));
    this._dl(rows, 'teachers_all');
  },

  attendanceCSV(classId) {
    const students = DB.students.filter(s => s.form === classId);
    const records  = DB.classAttendance.filter(a => a.classId === classId);
    const headers  = ['Adm. No.','Name',...records.map(r => r.date+' '+r.period),'Overall%'];
    const rows     = [headers];
    students.forEach(s => {
      const row = [s.id, s.name];
      records.forEach(r => { const rec=r.records.find(x=>x.studentId===s.id); row.push(rec?rec.status[0]:'—'); });
      row.push(s.attend+'%');
      rows.push(row);
    });
    this._dl(rows, 'attendance_form_'+classId);
  },

  customReport(config) {
    const report = Analytics.buildReport(config);
    const rows = [['Adm. No.','Name','Form','Gender','Mean Score','Grade','GPA','Attendance','Status']];
    report.data.forEach(s => rows.push([s.id,s.name,s.form,s.gender==='M'?'Male':'Female',s.meanScore,s.meanGrade,s.gpa,s.attend+'%',s.status]));
    this._dl(rows, 'custom_report_'+new Date().toISOString().split('T')[0]);
  },

  _dl(rows, filename) {
    const BOM = '\uFEFF'; // UTF-8 BOM for Excel
    const csv = BOM + rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a'); a.href=url; a.download=filename+'.csv'; a.click();
    URL.revokeObjectURL(url);
    toast('Exported '+filename+'.csv ✓');
  },
};
