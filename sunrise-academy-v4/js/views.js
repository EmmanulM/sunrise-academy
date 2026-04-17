// ═══════════════════════════════════════════════════════════════════════
//  VIEWS.JS  —  All page content.  Helpers first, then views object.
// ═══════════════════════════════════════════════════════════════════════

// ── HELPERS ─────────────────────────────────────────────────────────────
const gc = g => { if(!g)return'b-gray'; if(g[0]==='A')return'b-green'; if(g[0]==='B')return'b-blue'; if(g[0]==='C')return'b-amber'; return'b-red'; };
const sb = s => { const m={Active:'b-green','At risk':'b-amber',Transferred:'b-blue',Dropped:'b-red',Inactive:'b-gray'}; return `<span class="badge ${m[s]||'b-gray'}">${s}</span>`; };

function annHTML(editable=false) {
  return DB.announcements.map(a=>`
    <div class="ann-item">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div class="ann-title">${a.title}</div>
        <div style="display:flex;gap:6px;align-items:center;">
          <span class="badge b-blue">${a.cat}</span>
          ${editable?`<button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;" onclick="deleteAnn(${a.id})">Delete</button>`:''}
        </div>
      </div>
      <div class="ann-body">${a.body}</div>
      <div class="ann-meta">${a.audience} · ${a.date}</div>
    </div>`).join('');
}

function msgHTML(msgs, onClickFn) {
  if (!msgs || !msgs.length) return '<p style="color:var(--muted);text-align:center;padding:20px;font-size:13px;">No messages yet</p>';
  return msgs.map(m=>`
    <div class="msg-item ${m.unread?'unread':''}" onclick="${onClickFn||''}('${m.id}')" style="cursor:pointer;" id="msgitem-${m.id}">
      <div class="msg-avatar" style="background:${m.unread?'var(--blue-lt)':'var(--gray-lt)'};color:${m.unread?'var(--blue-dk)':'var(--muted)'};font-size:11px;font-weight:600;">${m.init||'?'}</div>
      <div style="flex:1;min-width:0;">
        <div class="msg-name" style="font-weight:${m.unread?'600':'400'};">${m.from||'—'}</div>
        <div class="msg-preview">${m.preview||m.body?.slice(0,60)||'—'}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
        <div class="msg-time">${m.time||m.date||''}</div>
        ${m.unread?'<div style="width:8px;height:8px;background:var(--blue);border-radius:50%;"></div>':''}
      </div>
    </div>`).join('');
}

function attCalHTML() {
  const days=['Su','Mo','Tu','We','Th','Fr','Sa'];
  const data=[null,null,'P','P','P','P','P','P','P','L','P','P','P','P','P','A','P','P','P','P','P','P',null,null,null,null,null,null];
  const cls={P:'att-present',A:'att-absent',L:'att-late',null:'att-na'};
  return `<div class="att-cal">
    ${days.map(d=>`<div class="att-head">${d}</div>`).join('')}
    ${data.map(d=>`<div class="att-dot ${cls[d]}">${d||''}</div>`).join('')}
  </div>
  <div style="display:flex;gap:12px;margin-top:10px;font-size:11px;color:var(--muted);">
    <span><span style="display:inline-block;width:9px;height:9px;background:var(--green-lt);border-radius:2px;"></span> Present</span>
    <span><span style="display:inline-block;width:9px;height:9px;background:var(--amber-lt);border-radius:2px;"></span> Late</span>
    <span><span style="display:inline-block;width:9px;height:9px;background:var(--red-lt);border-radius:2px;"></span> Absent</span>
  </div>`;
}

function ttHTML(timetable) {
  if (!timetable || !timetable.length) return '<p style="color:var(--muted);">No timetable data</p>';
  const days=['Mon','Tue','Wed','Thu','Fri'];
  return `<div class="tt-wrap"><div class="tt-grid">
    <div class="tt-head"></div>
    ${days.map(d=>`<div class="tt-head">${d}</div>`).join('')}
    ${timetable.map(row=>`
      <div class="tt-cell tt-time">${row.time}</div>
      ${days.map(d=>{const c=row[d]||['tt-na','—','—'];return`<div class="tt-cell ${c[0]}"><div class="tt-sub">${c[1]}</div><div class="tt-room">${c[2]}</div></div>`;}).join('')}
    `).join('')}
  </div></div>`;
}

function ttEditorHTML(timetable, target) {
  const days=['Mon','Tue','Wed','Thu','Fri'];
  return `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr><th style="padding:8px;text-align:left;border-bottom:1.5px solid var(--border);font-size:11px;color:var(--hint);">Time</th>
      ${days.map(d=>`<th style="padding:8px;border-bottom:1.5px solid var(--border);font-size:11px;color:var(--hint);">${d}</th>`).join('')}</tr>
    ${timetable.map((row,ri)=>`<tr>
      <td style="padding:6px 8px;font-size:11px;color:var(--hint);white-space:nowrap;border-bottom:1px solid var(--border);">${row.time}</td>
      ${days.map((d,ci)=>{const c=row[d]||['','',''];return`<td style="padding:3px;border-bottom:1px solid var(--border);">
        <input class="fi" id="tt-${target}-${ri}-${ci}-s" value="${c[1]}" placeholder="Subject" style="font-size:11px;padding:3px 6px;margin-bottom:2px;"/>
        <input class="fi" id="tt-${target}-${ri}-${ci}-r" value="${c[2]}" placeholder="Room"    style="font-size:11px;padding:3px 6px;"/>
      </td>`;}).join('')}
    </tr>`).join('')}
  </table></div>
  <button class="btn btn-primary" style="margin-top:10px;" onclick="saveTimetable('${target}')">💾 Save timetable</button>`;
}

function examHTML() {
  return `<table><tr><th>Date</th><th>Day</th><th>Time</th><th>Subject</th><th>Forms</th><th>Room</th></tr>
    ${DB.exams.map(e=>`<tr><td style="font-weight:500;">${e.date}</td><td>${e.day}</td><td>${e.time}</td><td>${e.subject}</td><td><span class="badge b-blue">${e.forms}</span></td><td>${e.room}</td></tr>`).join('')}
  </table>`;
}

function feesHTML() {
  return DB.fees.map(f=>`<div class="fee-row">
    <div><div style="font-size:14px;font-weight:500;">${f.term}</div><div style="font-size:12px;color:var(--muted);">Due: ${f.due} ${f.mode?'· '+f.mode:''}</div></div>
    <div style="text-align:right;"><div style="font-size:13px;">KES ${f.amount.toLocaleString()}</div><div style="font-size:12px;color:var(--muted);">Paid: KES ${f.paid.toLocaleString()}</div></div>
    <span class="badge ${f.status==='Paid'?'b-green':f.status==='Partial'?'b-amber':'b-gray'}">${f.status}</span>
  </div>`).join('');
}

function progRow(label, pct, color='var(--blue)', extra='') {
  return `<div class="prog-row">
    <div class="prog-label">${label}</div>
    <div class="prog-track"><div class="prog-fill" style="width:${typeof pct==='string'?pct:pct+'%'};background:${color};"></div></div>
    <div class="prog-val">${typeof pct==='string'?pct:pct+'%'}</div>
    ${extra}
  </div>`;
}

function mCard(label, value, delta='', up=true) {
  return `<div class="metric-card"><div class="metric-label">${label}</div><div class="metric-value">${value}</div>${delta?`<div class="metric-delta ${up?'up':'dn'}">${delta}</div>`:''}</div>`;
}

function fi(id, ph, type='text', val='', style='') {
  return `<input class="fi" type="${type}" id="${id}" placeholder="${ph}" value="${val}" ${style?`style="${style}"`:''}/>`;
}
function fiG(label, id, ph, type='text', val='') {
  return `<div><label class="fi-label">${label}</label>${fi(id,ph,type,val)}</div>`;
}
function fSel(id, options, selected='') {
  return `<select class="fi" id="${id}">${options.map(o=>`<option value="${o}" ${o===selected?'selected':''}>${o}</option>`).join('')}</select>`;
}

function paymentLogHTML() {
  const log = (()=>{ try{return JSON.parse(localStorage.getItem('sa_payments')||'[]');}catch{return[];} })();
  if (!log.length) return '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No payments recorded yet</p>';
  return `<table><tr><th>Date</th><th>Amount</th><th>Method</th><th>Reference</th><th>Status</th></tr>
    ${log.slice(0,10).map(p=>`<tr>
      <td style="font-size:11px;">${p.date||p.createdAt||'—'}</td>
      <td style="font-weight:500;">KES ${Number(p.amount||0).toLocaleString()}</td>
      <td>${p.method||'—'}</td>
      <td style="font-size:11px;color:var(--hint);">${p.ref||p.mpesaRef||'—'}</td>
      <td><span class="badge ${p.status==='Paid'||p.status==='Success'?'b-green':p.status==='Pending'?'b-amber':'b-blue'}">${p.status||'—'}</span></td>
    </tr>`).join('')}</table>`;
}

function zerPanelStudent(studentId) {
  const z = Zeraki._demo(studentId);
  return `<div class="card" style="margin-bottom:18px;background:linear-gradient(135deg,#EEEDFE,#E6F1FB);">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
      <div style="width:38px;height:38px;background:#3C3489;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;">📊</div>
      <div><div style="font-size:14px;font-weight:600;color:#3C3489;">Zeraki Analytics</div>
      <div style="font-size:11px;color:var(--muted);">AI-powered performance insights · ${z.term}${!ZERAKI_CONFIG.enabled?' · Demo mode':''}</div></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
      ${[['Mean Score',z.meanScore],['Mean Grade',z.meanGrade],['Class Position',z.classPosition],['Improvement',z.improvement]].map(([l,v])=>`
        <div style="background:white;border-radius:8px;padding:10px;text-align:center;">
          <div style="font-size:18px;font-weight:300;color:#3C3489;">${v}</div>
          <div style="font-size:10px;color:var(--hint);text-transform:uppercase;letter-spacing:.05em;">${l}</div>
        </div>`).join('')}
    </div>
  </div>`;
}

function attendMarkTable(students, classId) {
  return `<table><tr><th>Student</th><th>Status</th><th>Note</th></tr>
    ${students.map(s=>`<tr class="att-row" data-id="${s.id}" data-name="${s.name}">
      <td style="font-weight:500;">${s.name}</td>
      <td><select class="fi att-status" style="width:110px;padding:5px 8px;font-size:12px;">
        <option>Present</option><option>Absent</option><option>Late</option><option>Excused</option>
      </select></td>
      <td>${fi('an-'+s.id,'Note...',  'text','','font-size:12px;padding:5px 8px;')}</td>
    </tr>`).join('')}
  </table>
  <button class="btn btn-primary" style="margin-top:12px;" onclick="saveAttendance('${classId}')">Save attendance</button>`;
}

// ── SMS HELPERS ──────────────────────────────────────────────────────────
function smsPreviewP(sid) {
  if(!sid)return; const s=DB.students.find(x=>x.id===sid); if(!s)return;
  const t=document.getElementById('sms-pt').value;
  const msgs={fee:`Sunrise Academy: Dear Parent/Guardian of ${s.name}, fee balance due 30 Mar. Pay via M-Pesa Paybill 123456 Acc:${s.id}. Tel:0700000000`,absent:`Sunrise Academy: ${s.name} was ABSENT on ${new Date().toLocaleDateString('en-GB')}. Contact school if error. Tel:0700000000`,late:`Sunrise Academy: ${s.name} arrived LATE today. Please ensure punctuality. Tel:0700000000`,low:`Sunrise Academy ALERT: ${s.name} attendance ${s.attend}% — may affect exam eligibility. Tel:0700000000`,results:`Sunrise Academy: ${s.name} Term 2 results available on portal. Tel:0700000000`};
  const m=msgs[t]||'';
  document.getElementById('sms-pmsg').value=m;
  document.getElementById('sms-pchars').textContent=m.length+'/160';
}
function smsPreviewT(tid) {
  if(!tid)return; const t=DB.teachers.find(x=>x.id===tid||x.staffId===tid); if(!t)return;
  const type=document.getElementById('sms-tt').value;
  document.getElementById('sms-txfields').style.display=type==='transfer'?'block':'none';
  const msgs={welcome:`Welcome to Sunrise Academy, ${t.name}! Please report to ${t.dept} dept. Tel:0700000000`,transfer:`Sunrise Academy HR: Dear ${t.name}, your transfer is confirmed. Report to new station with transfer letter. Tel:0700000000`,custom:''};
  const m=msgs[type]||'';
  document.getElementById('sms-tmsg').value=m;
  document.getElementById('sms-tchars').textContent=m.length+'/160';
}
async function doSendSMS(phone, message, name) {
  addSMSLog({phone,message,recipientName:name,status:'Demo (no API key)',sentAt:new Date().toLocaleString()});
  toast(`SMS to ${phone} logged ✓ (Demo)`);
  const el=document.getElementById('sms-log-el'); if(el) el.innerHTML=renderSMSLog();
}
function renderSMSLog() {
  const log=(()=>{try{return JSON.parse(localStorage.getItem('sa_sms_log')||'[]');}catch{return[];}})();
  if(!log.length) return '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No messages sent yet</p>';
  return `<table><tr><th>Sent</th><th>To</th><th>Message</th><th>Status</th></tr>
    ${log.slice(0,15).map(l=>`<tr><td style="font-size:11px;white-space:nowrap;">${l.sentAt||''}</td><td style="font-size:12px;">${l.recipientName||l.phone||''}</td><td style="font-size:12px;max-width:240px;">${(l.message||'').slice(0,60)}…</td><td><span class="badge b-amber">${l.status||'—'}</span></td></tr>`).join('')}</table>`;
}
function addSMSLog(e) { try{const l=JSON.parse(localStorage.getItem('sa_sms_log')||'[]');l.unshift(e);localStorage.setItem('sa_sms_log',JSON.stringify(l.slice(0,200)));}catch{} }

// ═══════════════════════════════════════════════════════════════════════
//  VIEWS OBJECT
// ═══════════════════════════════════════════════════════════════════════
const views = {

  // ══ STUDENT ══════════════════════════════════════════════════════════
  's-dash': () => {
    const s        = DB.students.find(x=>x.id===currentUser?.id)||DB.students[0]||{};
    const cls      = DB.classes.find(c=>c.id===s.form)||{};
    const sid      = s.id||'SA/001';
    const grades   = generateGrades(sid);
    const quizRes  = LMS.getStudentResults(sid);
    const subs     = LMS.getSubmissions(sid);
    const allAssign= LMS.assignments.filter(a=>a.form===s.form?.[0]);
    const pending  = allAssign.filter(a=>!subs.find(x=>x.assignmentId===a.id));
    const meanScore= grades.length ? Math.round(grades.reduce((a,g)=>a+g.pct,0)/grades.length) : 0;
    const bestQuiz = quizRes.length ? quizRes.reduce((a,b)=>a.pct>b.pct?a:b) : null;
    const recentQuiz= quizRes[0]||null;

    // Build combined recent activity feed
    const activity = [
      ...quizRes.slice(0,3).map(r=>({ type:'quiz', icon:'🧠', label:r.subject+' Quiz', score:r.pct+'%', grade:r.grade, date:r.date, color:r.pct>=70?'b-green':r.pct>=50?'b-blue':'b-red' })),
      ...subs.slice(0,3).map(r=>({ type:'assignment', icon:'📝', label:r.title||r.subject+' Assignment', score:'Submitted', grade:'✓', date:r.submittedAt, color:'b-green' })),
      ...grades.slice(0,3).map(g=>({ type:'cat', icon:'📊', label:g.subject+' CAT', score:g.pct+'%', grade:g.grade, date:'Term 2 2026', color:gc(g.grade) })),
    ].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,6);

    return `<div class="page-header">
      <div class="page-title">Good morning, ${(s.name||'Student').split(' ')[0]} 👋</div>
      <div class="page-sub">${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · Form ${s.form||'—'} · Term 2, 2026</div>
    </div>

    <!-- KPI row -->
    <div class="metric-grid">
      ${mCard('GPA',s.gpa,'↑ this term',true)}
      ${mCard('Mean Score',meanScore+'%',meanScore>=70?'↑ Above average':'↓ Below average',meanScore>=70)}
      ${mCard('Quizzes taken',quizRes.length,bestQuiz?'Best: '+bestQuiz.pct+'% ('+bestQuiz.subject+')':' ',true)}
      ${mCard('Pending work',pending.length,pending.length>0?pending.map(a=>a.subject).join(', '):'All caught up ✓',pending.length===0)}
    </div>

    <!-- Online assessment summary banner (only shown if results exist) -->
    ${quizRes.length||subs.length ? `
    <div style="background:linear-gradient(135deg,var(--purple-lt),var(--blue-lt));border-radius:var(--radius-lg);padding:16px 20px;margin-bottom:18px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
      <div style="font-size:28px;">🎯</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:14px;font-weight:600;color:#3C3489;">Online Assessment Summary</div>
        <div style="font-size:12px;color:var(--muted);margin-top:2px;">
          ${quizRes.length} quiz${quizRes.length!==1?'zes':''} completed
          ${recentQuiz?` · Latest: <strong>${recentQuiz.subject} ${recentQuiz.pct}% (${recentQuiz.grade})</strong>`:''}
          · ${subs.length} assignment${subs.length!==1?'s':''} submitted
        </div>
      </div>
      <div style="display:flex;gap:8px;">
        ${quizRes.slice(0,3).map(r=>`<div style="background:white;border-radius:8px;padding:8px 12px;text-align:center;min-width:70px;">
          <div style="font-size:16px;font-weight:600;color:${r.pct>=70?'var(--green-dk)':r.pct>=50?'var(--blue-dk)':'var(--red-dk)'};">${r.pct}%</div>
          <div style="font-size:9px;color:var(--hint);text-transform:uppercase;letter-spacing:.04em;">${r.subject.split(' ')[0]}</div>
          <span class="badge ${r.pct>=70?'b-green':r.pct>=50?'b-blue':'b-red'}" style="font-size:9px;margin-top:3px;display:block;">${r.grade}</span>
        </div>`).join('')}
      </div>
      <button class="btn btn-primary btn-sm" onclick="loadView('s-grades')">View all grades →</button>
    </div>` : ''}

    <div class="two-col">
      <!-- Recent activity feed -->
      <div class="card">
        <div class="card-hdr"><div class="card-title">Recent activity</div><span class="badge b-blue">${activity.length} items</span></div>
        ${activity.length ? activity.map(a=>`
          <div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:0.5px solid var(--border);">
            <div style="width:32px;height:32px;border-radius:8px;background:${a.type==='quiz'?'var(--purple-lt)':a.type==='assignment'?'var(--green-lt)':'var(--blue-lt)'};display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;">${a.icon}</div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${a.label}</div>
              <div style="font-size:10px;color:var(--hint);">${a.type==='quiz'?'Quiz':a.type==='assignment'?'Assignment':'CAT'} · ${a.date}</div>
            </div>
            <span class="badge ${a.color}" style="min-width:36px;text-align:center;">${a.score}</span>
          </div>`).join('')
        : '<p style="color:var(--muted);text-align:center;padding:20px;font-size:13px;">No activity yet. Start a quiz or submit an assignment!</p>'}
        <button class="btn" style="width:100%;margin-top:10px;font-size:12px;" onclick="loadView('s-lms')">📚 Go to E-Learning →</button>
      </div>

      <!-- Today's classes -->
      <div class="card">
        <div class="card-hdr"><div class="card-title">Today's classes</div></div>
        ${ttHTML((cls.timetable||[]).slice(0,5))}
      </div>
    </div>

    <!-- Pending assignments alert -->
    ${pending.length ? `
    <div class="card" style="background:var(--amber-lt);border-color:var(--amber);margin-bottom:18px;">
      <div class="card-hdr" style="margin-bottom:10px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:18px;">⏰</span>
          <div class="card-title" style="color:var(--amber-dk);">Pending assignments (${pending.length})</div>
        </div>
        <button class="btn btn-sm btn-primary" onclick="loadView('s-lms')">Go to LMS</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${pending.map(a=>`<div style="background:white;border-radius:8px;padding:8px 12px;font-size:12px;">
          <div style="font-weight:600;">${a.subject}</div>
          <div style="font-size:11px;color:var(--muted);">${a.title}</div>
          <div style="font-size:10px;color:var(--amber-dk);margin-top:2px;">Due: ${a.dueDate}</div>
        </div>`).join('')}
      </div>
    </div>` : ''}

    <div class="card"><div class="card-hdr"><div class="card-title">📢 Announcements</div></div>${annHTML()}</div>`;
  },

  's-grades': () => {
    const s        = DB.students.find(x=>x.id===currentUser?.id)||DB.students[0]||{};
    const sid      = s.id||'SA/001';
    const grades   = generateGrades(sid);
    const quizRes  = LMS.getStudentResults(sid);
    const subs     = LMS.getSubmissions(sid);
    const allAssign= LMS.assignments.filter(a=>a.form===s.form?.[0]);
    const meanScore= grades.length ? Math.round(grades.reduce((a,g)=>a+g.pct,0)/grades.length) : 0;
    const meanGrade= meanScore>=80?'A':meanScore>=75?'A-':meanScore>=70?'B+':meanScore>=65?'B':meanScore>=60?'B-':meanScore>=55?'C+':meanScore>=50?'C':'D+';
    const quizAvg  = quizRes.length ? Math.round(quizRes.reduce((a,r)=>a+r.pct,0)/quizRes.length) : null;

    return `<div class="page-header">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div><div class="page-title">My grades</div>
          <div class="page-sub">Term 2, 2026 · Form ${s.form||'—'} · ${s.name||'—'}</div></div>
        <div style="display:flex;gap:6px;align-items:center;">
          <span class="badge b-purple" style="font-size:11px;padding:5px 10px;">📊 Zeraki</span>
          <button class="btn btn-sm btn-primary" onclick="loadView('s-report')">🖨️ Print report</button>
        </div>
      </div>
    </div>

    <!-- Zeraki analytics panel -->
    ${zerPanelStudent(sid)}

    <!-- Summary row -->
    <div class="metric-grid" style="margin-bottom:20px;">
      ${mCard('CAT Mean Score',meanScore+'%','Grade '+meanGrade,meanScore>=60)}
      ${mCard('Quiz Average',quizAvg!==null?quizAvg+'%':'—',quizRes.length+' quiz'+(quizRes.length!==1?'zes':'')+ ' taken',quizAvg!==null&&quizAvg>=60)}
      ${mCard('Assignments',subs.length+'/'+allAssign.length+' submitted',subs.length===allAssign.length?'All submitted ✓':'Pending: '+(allAssign.length-subs.length),subs.length===allAssign.length)}
      ${mCard('Attendance',s.attend+'%',s.attend>=85?'Good standing':'Needs attention',s.attend>=85)}
    </div>

    <!-- ① CAT / Subject performance -->
    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr"><div class="card-title">📊 CAT & exam performance</div><span class="badge b-blue">${grades.length} subjects</span></div>
      ${grades.map(g=>`<div class="prog-row" style="align-items:center;">
        <div style="width:185px;flex-shrink:0;">
          <div style="font-size:13px;font-weight:500;">${g.subject}</div>
          <div style="font-size:10px;color:var(--hint);">Teacher: ${g.teacher}</div>
        </div>
        <div class="prog-track"><div class="prog-fill" style="width:${g.pct}%;background:${g.color};"></div></div>
        <div class="prog-val">${g.pct}%</div>
        <span class="badge ${gc(g.grade)}" style="min-width:34px;text-align:center;">${g.grade}</span>
      </div>`).join('')}
    </div>

    <!-- ② CAT detailed breakdown table -->
    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr"><div class="card-title">CAT breakdown by subject</div></div>
      <table>
        <tr><th>Subject</th><th>Subject Teacher</th><th>CAT 1 /30</th><th>CAT 2 /30</th><th>CAT 3 /30</th><th>Exam /40</th><th>Total</th><th>Grade</th><th>Remarks</th></tr>
        ${grades.map(g=>`<tr>
          <td style="font-weight:500;">${g.subject}</td>
          <td style="font-size:11px;color:var(--muted);">${g.teacher}</td>
          <td><span class="badge ${g.cat1>=24?'b-green':g.cat1>=18?'b-blue':'b-amber'}">${g.cat1}</span></td>
          <td><span class="badge ${g.cat2>=24?'b-green':g.cat2>=18?'b-blue':'b-amber'}">${g.cat2}</span></td>
          <td><span class="badge ${g.cat3>=24?'b-green':g.cat3>=18?'b-blue':'b-amber'}">${g.cat3}</span></td>
          <td><span class="badge ${g.exam>=32?'b-green':g.exam>=24?'b-blue':'b-amber'}">${g.exam}</span></td>
          <td style="font-weight:600;">${g.pct}%</td>
          <td><span class="badge ${gc(g.grade)}">${g.grade}</span></td>
          <td style="font-size:11px;color:var(--muted);max-width:180px;">${g.remarks}</td>
        </tr>`).join('')}
        <tr style="background:var(--bg);font-weight:600;">
          <td>Overall mean</td><td colspan="5" style="color:var(--muted);font-size:11px;">Term 2, 2026</td>
          <td style="font-size:15px;color:var(--blue-dk);">${meanScore}%</td>
          <td><span class="badge ${gc(meanGrade)}" style="font-size:12px;">${meanGrade}</span></td>
          <td></td>
        </tr>
      </table>
    </div>

    <!-- ③ Online quiz results -->
    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr">
        <div class="card-title">🧠 Online quiz results</div>
        <div style="display:flex;gap:8px;align-items:center;">
          ${quizAvg!==null?`<span class="badge b-purple">Avg: ${quizAvg}%</span>`:''}
          <button class="btn btn-sm btn-primary" onclick="loadView('s-lms')">Take more quizzes</button>
        </div>
      </div>
      ${quizRes.length ? `
      <table>
        <tr><th>Subject</th><th>Score</th><th>Grade</th><th>Correct</th><th>Date taken</th><th>Performance</th></tr>
        ${quizRes.map(r=>`<tr>
          <td style="font-weight:500;">${r.subject}</td>
          <td style="font-size:15px;font-weight:600;color:${r.pct>=70?'var(--green-dk)':r.pct>=50?'var(--blue-dk)':'var(--red-dk)'};">${r.pct}%</td>
          <td><span class="badge ${r.pct>=70?'b-green':r.pct>=50?'b-blue':'b-red'}">${r.grade}</span></td>
          <td style="font-size:12px;">${r.correct}/${r.total} correct</td>
          <td style="font-size:11px;color:var(--hint);">${r.date}</td>
          <td>
            <div style="height:8px;background:var(--gray-lt);border-radius:4px;overflow:hidden;width:80px;">
              <div style="height:100%;width:${r.pct}%;background:${r.pct>=70?'var(--green)':r.pct>=50?'var(--blue)':'var(--red)'};border-radius:4px;"></div>
            </div>
          </td>
        </tr>`).join('')}
        ${quizRes.length>1?`<tr style="background:var(--bg);">
          <td style="font-weight:600;">Average</td>
          <td style="font-weight:600;font-size:15px;">${quizAvg}%</td>
          <td><span class="badge ${quizAvg>=70?'b-green':quizAvg>=50?'b-blue':'b-red'}">${quizAvg>=70?'Good':quizAvg>=50?'Pass':'Needs work'}</span></td>
          <td colspan="3" style="font-size:11px;color:var(--muted);">Across ${quizRes.length} quizzes</td>
        </tr>`:''}
      </table>` :
      `<div style="text-align:center;padding:24px;">
        <div style="font-size:32px;margin-bottom:8px;">🧠</div>
        <div style="font-size:14px;font-weight:500;margin-bottom:4px;">No quiz results yet</div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:14px;">Take online quizzes to see your results here</div>
        <button class="btn btn-primary" onclick="loadView('s-lms')">Go to E-Learning Centre</button>
      </div>`}
    </div>

    <!-- ④ Assignment results -->
    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr">
        <div class="card-title">📝 Assignment submissions</div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="badge ${subs.length===allAssign.length?'b-green':'b-amber'}">${subs.length}/${allAssign.length} submitted</span>
          <button class="btn btn-sm btn-primary" onclick="loadView('s-lms')">View assignments</button>
        </div>
      </div>
      ${allAssign.length ? `
      <table>
        <tr><th>Assignment</th><th>Subject</th><th>Teacher</th><th>Marks</th><th>Due date</th><th>Status</th><th>Submitted</th></tr>
        ${allAssign.map(a=>{
          const sub=subs.find(x=>x.assignmentId===a.id);
          const overdue=new Date(a.dueDate)<new Date()&&!sub;
          return`<tr>
            <td style="font-weight:500;max-width:160px;">${a.title}</td>
            <td><span class="badge b-blue" style="font-size:10px;">${a.subject}</span></td>
            <td style="font-size:11px;color:var(--muted);">${a.teacher}</td>
            <td style="font-size:12px;">${a.marks} marks</td>
            <td style="font-size:11px;${overdue?'color:var(--red-dk);font-weight:500;':''}">${a.dueDate}</td>
            <td>${sub?'<span class="badge b-green">✓ Submitted</span>':overdue?'<span class="badge b-red">Overdue</span>':'<span class="badge b-amber">Pending</span>'}</td>
            <td style="font-size:11px;color:var(--hint);">${sub?sub.submittedAt:'—'}</td>
          </tr>`;}).join('')}
      </table>` :
      `<p style="color:var(--muted);text-align:center;padding:16px;font-size:13px;">No assignments for your class yet</p>`}
    </div>`;
  },

  's-attend': () => {
    const s=DB.students.find(x=>x.id===currentUser?.id)||{attend:94};
    return `<div class="page-header"><div class="page-title">My attendance</div><div class="page-sub">Term 2, 2026</div></div>
    <div class="metric-grid">
      ${mCard('Overall rate',s.attend+'%','')} ${mCard('Days present','47','')} ${mCard('Days absent','3','')} ${mCard('Days late','2','')}
    </div>
    <div class="two-col">
      <div class="card"><div class="card-hdr"><div class="card-title">March 2026 calendar</div></div>${attCalHTML()}</div>
      <div class="card"><div class="card-hdr"><div class="card-title">By subject</div></div>
        ${CORE_SUBJECTS.slice(0,6).map((s,i)=>{const p=[98,96,90,94,88,100][i]||92;return progRow(s,p);}).join('')}
      </div>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Absence record</div></div>
      <table><tr><th>Date</th><th>Reason</th><th>Status</th></tr>
        <tr><td>10 Mar 2026</td><td>Medical</td><td><span class="badge b-green">Excused</span></td></tr>
        <tr><td>03 Mar 2026</td><td>Family matter</td><td><span class="badge b-green">Excused</span></td></tr>
        <tr><td>18 Feb 2026</td><td>—</td><td><span class="badge b-red">Unexcused</span></td></tr>
      </table>
    </div>`;
  },

  's-tt': () => {
    const s=DB.students.find(x=>x.id===currentUser?.id)||{form:'3B'};
    const cls=DB.classes.find(c=>c.id===s.form)||{};
    return `<div class="page-header"><div class="page-title">My timetable</div><div class="page-sub">Form ${s.form||'—'} · Term 2, 2026</div></div>
    <div class="card"><div class="card-hdr"><div class="card-title">Weekly schedule</div><span class="badge b-blue">Form ${s.form||'—'}</span></div>
      ${ttHTML(cls.timetable||DB.classes[0]?.timetable||[])}
    </div>`;
  },

  's-exams': () => `
    <div class="page-header"><div class="page-title">Exam timetable</div><div class="page-sub">End of Term 2 · April 2026</div></div>
    <div class="card" style="background:var(--amber-lt);border-color:var(--amber);margin-bottom:18px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <span style="font-size:20px;">⚠️</span>
        <div><div style="font-size:13px;font-weight:600;color:var(--amber-dk);">Exams begin 20 April 2026</div>
        <div style="font-size:12px;color:var(--amber-dk);">Bring your student ID and stationery. Arrive 15 minutes early.</div></div>
      </div>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Full schedule</div><span class="badge b-blue">${DB.exams.length} sessions</span></div>${examHTML()}</div>`,

  's-fees': () => {
    const s=DB.students.find(x=>x.id===currentUser?.id)||{id:'SA/001',phone:''};
    return `<div class="page-header"><div class="page-title">Fees &amp; payments</div><div class="page-sub">Academic Year 2026</div></div>
    <div class="metric-grid">
      ${mCard('Total (year)','KES 135k','')} ${mCard('Paid','KES 75k','KES 75,000',true)}
      ${mCard('Balance','KES 60k','Due 30 Mar',false)} ${mCard('Next due','30 Mar','')}
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Fee statements</div></div>${feesHTML()}</div>
    <div class="card">
      <div class="card-hdr"><div class="card-title">Make a payment</div></div>
      <div style="display:flex;gap:6px;margin-bottom:18px;flex-wrap:wrap;" id="pay-tabs">
        ${[['mpesa','💚 M-Pesa'],['bank','🏦 Bank'],['airtel','🔴 Airtel'],['cheque','📄 Cheque']].map(([m,l],i)=>`
          <button class="btn pay-tab ${i===0?'btn-primary':''}" id="ptab-${m}" onclick="switchPayTab('${m}')">${l}</button>`).join('')}
      </div>
      <div id="pay-mpesa">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:480px;margin-bottom:12px;">
          ${fiG('M-Pesa Phone','pay-phone','07XX XXX XXX','tel',s.phone||'')}
          ${fiG('Amount (KES)','pay-amount','e.g. 15000','number','')}
        </div>
        <div style="background:var(--green-lt);border-radius:var(--radius);padding:10px 14px;margin-bottom:12px;font-size:12px;color:var(--green-dk);max-width:480px;">
          📱 You will receive an M-Pesa prompt. Enter your PIN to complete.<br/>
          <strong>Paybill: 123456 &nbsp;|&nbsp; Account: ${s.id}</strong>
        </div>
        <button class="btn btn-primary" id="pay-btn" onclick="initiatePayment()">💚 Pay with M-Pesa</button>
      </div>
      <div id="pay-bank" style="display:none;">
        <div style="background:var(--blue-lt);border-radius:var(--radius);padding:12px 16px;margin-bottom:12px;max-width:500px;">
          <div style="font-size:13px;font-weight:600;color:var(--blue-dk);margin-bottom:8px;">🏦 Equity Bank Kenya — Transfer Details</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;">
            ${[['Account Name','Sunrise Academy'],['Account No.','0100123456789'],['Bank','Equity Bank'],['Branch','Nairobi CBD'],['Swift','EQBLKENA'],['Reference',s.id]].map(([l,v])=>`<div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div><div style="font-weight:500;">${v}</div></div>`).join('')}
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:480px;margin-bottom:12px;">
          ${fiG('Amount (KES)','bank-amount','e.g. 15000','number','')}
          ${fiG('Transaction / Slip No.','bank-ref','e.g. TXN123456','')}
        </div>
        <button class="btn btn-primary" onclick="submitAltPayment('bank')">🏦 Submit bank payment</button>
      </div>
      <div id="pay-airtel" style="display:none;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:480px;margin-bottom:12px;">
          ${fiG('Airtel Phone','airtel-phone','07XX XXX XXX','tel',s.phone||'')}
          ${fiG('Amount (KES)','airtel-amount','e.g. 15000','number','')}
        </div>
        <div style="background:var(--red-lt);border-radius:var(--radius);padding:10px 14px;margin-bottom:12px;font-size:12px;color:var(--red-dk);max-width:480px;">
          📲 You will receive an Airtel Money prompt. Enter PIN to complete.<br/>
          <strong>Paybill: 654321 &nbsp;|&nbsp; Account: ${s.id}</strong>
        </div>
        <button class="btn" style="background:#E00000;color:white;border-color:#E00000;" onclick="submitAltPayment('airtel')">🔴 Pay with Airtel Money</button>
      </div>
      <div id="pay-cheque" style="display:none;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:480px;margin-bottom:12px;">
          ${fiG('Cheque No.','cheque-no','e.g. 000123','')}
          ${fiG('Amount (KES)','cheque-amount','e.g. 15000','number','')}
          ${fiG('Bank Name','cheque-bank','e.g. KCB Bank','')}
          ${fiG('Date on Cheque','cheque-date','','date','')}
        </div>
        <div style="background:var(--gray-lt);border-radius:var(--radius);padding:10px 14px;margin-bottom:12px;font-size:12px;color:var(--gray-dk);max-width:480px;">
          📄 Make payable to <strong>Sunrise Academy</strong>. Deliver to bursar with reference: <strong>${s.id}</strong>
        </div>
        <button class="btn btn-primary" onclick="submitAltPayment('cheque')">📄 Submit cheque details</button>
      </div>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Payment history</div></div><div id="pay-log">${paymentLogHTML()}</div></div>`;
  },

  's-library': () => {
    const sid     = currentUser?.id||'SA/001';
    const myLoans = Library.getStudentLoans(sid).filter(l=>!l.returned);
    const canBorrow = Library.canBorrow(sid);
    return `<div class="page-header"><div class="page-title">Library</div><div class="page-sub">${DB.books.length} titles · ${myLoans.length} borrowed by you${!canBorrow?' · <span style="color:var(--amber-dk);">Max 3 books reached</span>':''}</div></div>
    ${myLoans.length?`<div class="card" style="margin-bottom:16px;background:var(--blue-lt);border-color:var(--blue);">
      <div class="card-hdr"><div class="card-title" style="color:var(--blue-dk);">📚 My borrowed books (${myLoans.length})</div></div>
      <table><tr><th>Book</th><th>Borrowed</th><th>Due date</th><th>Status</th><th>Fine</th><th></th></tr>
        ${myLoans.map(l=>{
          const overdue=l.dueTimestamp && l.dueTimestamp<Date.now();
          const daysOver=overdue?Math.floor((Date.now()-l.dueTimestamp)/86400000):0;
          return`<tr>
            <td style="font-weight:500;">${l.bookTitle}</td>
            <td style="font-size:11px;">${l.borrowed}</td>
            <td style="color:${overdue?'var(--red-dk)':'inherit'};font-size:11px;">${l.due}${overdue?' ⚠️':''}</td>
            <td><span class="badge ${overdue?'b-red':'b-amber'}">${overdue?'Overdue':'On loan'}</span></td>
            <td style="font-size:11px;color:var(--red-dk);">${overdue?'KES '+(daysOver*5):'—'}</td>
            <td><button class="btn btn-sm" onclick="Library.returnBook('${l.id}');loadView('s-library')">Return</button></td>
          </tr>`;}).join('')}
      </table>
    </div>`:''}
    <div class="card" style="padding:12px 16px;margin-bottom:14px;">
      <input class="fi" placeholder="Search books by title, author or category..." oninput="filterBooks(this.value)"/>
    </div>
    <div class="card">
      <div class="card-hdr"><div class="card-title">Available books</div><span class="badge b-blue">${DB.books.length} titles</span></div>
      <table id="books-table">
        <tr><th>Title</th><th>Author</th><th>Category</th><th>Available</th><th></th></tr>
        ${DB.books.map(b=>`<tr>
          <td style="font-weight:500;">${b.title}</td>
          <td style="font-size:12px;color:var(--muted);">${b.author}</td>
          <td><span class="badge b-purple">${b.category}</span></td>
          <td>${b.available>0?`<span class="badge b-green">${b.available}/${b.copies} available</span>`:`<span class="badge b-red">Out of stock</span>`}</td>
          <td>${b.available>0&&canBorrow?`<button class="btn btn-sm btn-primary" onclick="Library.borrowBook('${b.id}','${sid}');loadView('s-library')">📚 Borrow</button>`:b.available===0?`<button class="btn btn-sm" onclick="Library.reserveBook('${b.id}','${sid}')">🔔 Reserve</button>`:'<span style="font-size:11px;color:var(--amber-dk);">Max reached</span>'}</td>
        </tr>`).join('')}
      </table>
    </div>`;
  },

  's-msgs': () => {
    const uid    = currentUser?.id||'SA/001';
    const inbox  = DB.getInbox(uid);
    const unread = inbox.filter(m=>m.unread).length;
    // Build recipient list based on role
    const recipients = currentRole==='student'
      ? [...DB.teachers.filter(t=>t.status==='Active'), {name:'Admin Office',id:'admin',staffId:'admin',subject:'Admin',init:'AO'}]
      : currentRole==='teacher'
      ? [...DB.students.map(s=>({...s,staffId:s.id})), {name:'Admin Office',id:'admin',staffId:'admin',subject:'Admin',init:'AO'}]
      : [...DB.students.map(s=>({...s,staffId:s.id})), ...DB.teachers.filter(t=>t.status==='Active')];
    return `<div class="page-header">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div><div class="page-title">Messages</div>
          <div class="page-sub">Inbox · ${unread} unread · ${inbox.length} total</div></div>
        <button class="btn btn-primary" onclick="showComposeModal()">✉️ Compose</button>
      </div>
    </div>
    <div class="two-col" style="align-items:start;">
      <!-- Inbox -->
      <div class="card" style="padding:0;">
        <div style="padding:10px 14px;border-bottom:1px solid var(--border);display:flex;gap:6px;">
          <button class="btn btn-sm btn-primary" id="tab-inbox" onclick="switchMsgTab('inbox')">📥 Inbox (${unread})</button>
          <button class="btn btn-sm" id="tab-sent" onclick="switchMsgTab('sent')">📤 Sent</button>
        </div>
        <div id="msg-inbox-list" style="max-height:520px;overflow-y:auto;">
          ${msgHTML(inbox,'openMessage')}
        </div>
      </div>
      <!-- Message body -->
      <div class="card" id="msg-body-panel" style="min-height:300px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:13px;">
        👈 Select a message to read
      </div>
    </div>`;
  },

  't-msgs': () => views['s-msgs'](),
  'a-msgs': () => views['s-msgs'](),
  'p-msgs': () => views['s-msgs'](),

  's-ann': () => `<div class="page-header"><div class="page-title">Announcements</div><div class="page-sub">School notices · Term 2</div></div>${annHTML()}`,

  's-report': () => {
    const s      = DB.students.find(x=>x.id===currentUser?.id)||DB.students[0]||{};
    const sid    = s.id||'SA/001';
    const grades = generateGrades(sid);
    const cls    = DB.classes.find(c=>c.id===s.form)||{classTeacherName:'—'};
    const classmates = DB.students.filter(x=>x.form===s.form);
    const classmateAvgs = classmates.map(x=>{const g=generateGrades(x.id);return{id:x.id,avg:g.length?Math.round(g.reduce((a,b)=>a+b.pct,0)/g.length):0};}).sort((a,b)=>b.avg-a.avg);
    const position = classmateAvgs.findIndex(x=>x.id===sid)+1;
    const myAvg   = classmateAvgs.find(x=>x.id===sid)?.avg||0;
    const gradePoints={'A':12,'A-':11,'B+':10,'B':9,'B-':8,'C+':7,'C':6,'C-':5,'D+':4,'D':3,'D-':2,'E':1};
    const totalPoints=grades.reduce((a,g)=>a+(gradePoints[g.grade]||0),0);
    const gpAvg=totalPoints/Math.max(grades.length,1);
    const meanGrade=gpAvg>=11?'A':gpAvg>=10?'A-':gpAvg>=9?'B+':gpAvg>=8?'B':gpAvg>=7?'B-':gpAvg>=6?'C+':gpAvg>=5?'C':gpAvg>=4?'C-':'D+';
    const quizRes  = LMS.getStudentResults(sid);
    const subs     = LMS.getSubmissions(sid);
    const allAssign= LMS.assignments.filter(a=>a.form===s.form?.[0]);
    const quizAvg  = quizRes.length?Math.round(quizRes.reduce((a,r)=>a+r.pct,0)/quizRes.length):null;
    const year     = new Date().getFullYear();
    return `<div class="page-header"><div class="page-title">My report card</div><div class="page-sub">Term 2, ${year} · Form ${s.form||'—'}</div></div>
    <div class="card" style="max-width:800px;" id="report-card-printable">
      <div style="text-align:center;border-bottom:2px solid var(--border);padding-bottom:14px;margin-bottom:14px;">
        <div style="width:48px;height:48px;background:#185FA5;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 8px;font-size:20px;font-weight:800;color:white;">S</div>
        <div style="font-size:18px;font-weight:700;letter-spacing:.04em;">SUNRISE ACADEMY</div>
        <div style="font-size:11px;color:var(--muted);margin-top:2px;">P.O. Box 1234-00100, Nairobi · Tel: 0700 000 000</div>
        <div style="font-size:13px;font-weight:700;margin-top:8px;color:#185FA5;text-transform:uppercase;letter-spacing:.06em;">Academic Progress Report — Term 2, ${year}</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;background:var(--bg);border-radius:8px;padding:12px;">
        ${[['Student Name',s.name||'—'],['Admission No.',sid],['Form / Class','Form '+(s.form||'—')],['Gender',s.gender==='F'?'Female':'Male'],
           ['Class Teacher',cls.classTeacherName||'—'],['Term','Term 2, '+year],['Attendance',s.attend+'%'],['Status',s.status||'Active']
          ].map(([l,v])=>`<div><div style="font-size:9px;color:var(--hint);text-transform:uppercase;letter-spacing:.06em;">${l}</div><div style="font-size:13px;font-weight:500;margin-top:2px;">${v}</div></div>`).join('')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px;">
        ${[['Mean Score',myAvg+'%','var(--blue)'],['Mean Grade',meanGrade,'var(--green-dk)'],['Class Position',position+' / '+classmates.length,'var(--amber-dk)'],['Total Points',totalPoints,'var(--purple)']].map(([l,v,c])=>`
        <div style="background:var(--bg);border-radius:8px;padding:12px;text-align:center;border-top:3px solid ${c};">
          <div style="font-size:22px;font-weight:300;color:${c};">${v}</div>
          <div style="font-size:10px;color:var(--hint);text-transform:uppercase;letter-spacing:.05em;margin-top:2px;">${l}</div>
        </div>`).join('')}
      </div>
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--hint);margin-bottom:8px;">📊 Subject Results</div>
      <div style="overflow-x:auto;margin-bottom:18px;">
      <table style="font-size:12px;width:100%;">
        <tr style="background:var(--bg);">
          <th style="text-align:left;">Subject</th><th style="text-align:left;font-size:11px;">Teacher</th>
          <th style="text-align:center;">CAT 1<br/><span style="font-weight:400;font-size:10px;">/30</span></th>
          <th style="text-align:center;">CAT 2<br/><span style="font-weight:400;font-size:10px;">/30</span></th>
          <th style="text-align:center;">CAT 3<br/><span style="font-weight:400;font-size:10px;">/30</span></th>
          <th style="text-align:center;">Exam<br/><span style="font-weight:400;font-size:10px;">/40</span></th>
          <th style="text-align:center;">Total<br/><span style="font-weight:400;font-size:10px;">/100</span></th>
          <th style="text-align:center;">Grade</th><th style="text-align:center;">Pts</th>
          <th style="text-align:left;">Remarks</th>
        </tr>
        ${grades.map(g=>`<tr style="border-bottom:0.5px solid var(--border);">
          <td style="font-weight:600;padding:6px 8px;">${g.subject}</td>
          <td style="font-size:11px;color:var(--muted);padding:6px 8px;">${g.teacher}</td>
          <td style="text-align:center;padding:6px 4px;">${g.cat1}</td><td style="text-align:center;padding:6px 4px;">${g.cat2}</td>
          <td style="text-align:center;padding:6px 4px;">${g.cat3}</td><td style="text-align:center;padding:6px 4px;">${g.exam}</td>
          <td style="text-align:center;font-weight:700;padding:6px 4px;color:${g.pct>=70?'var(--green-dk)':g.pct>=50?'var(--blue-dk)':'var(--red-dk)'};">${g.pct}</td>
          <td style="text-align:center;padding:6px 4px;"><span class="badge ${gc(g.grade)}">${g.grade}</span></td>
          <td style="text-align:center;font-weight:600;padding:6px 4px;">${gradePoints[g.grade]||'—'}</td>
          <td style="font-size:11px;color:var(--muted);padding:6px 8px;">${g.remarks}</td>
        </tr>`).join('')}
        <tr style="background:var(--bg);font-weight:700;border-top:2px solid var(--border);">
          <td colspan="6" style="padding:8px;">Mean / Totals</td>
          <td style="text-align:center;padding:8px;font-size:14px;color:var(--blue-dk);">${myAvg}%</td>
          <td style="text-align:center;padding:8px;"><span class="badge b-blue">${meanGrade}</span></td>
          <td style="text-align:center;padding:8px;">${totalPoints}</td>
          <td style="font-size:11px;color:var(--muted);padding:8px;">Pos: ${position}/${classmates.length}</td>
        </tr>
      </table>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px;">
        <div style="background:var(--bg);border-radius:8px;padding:12px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--hint);margin-bottom:8px;">Conduct & Character</div>
          ${[['Discipline','Good'],['Participation','Active'],['Leadership','Average'],['Punctuality','Excellent']].map(([k,v])=>`
          <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:0.5px solid var(--border);font-size:12px;">
            <span style="color:var(--muted);">${k}</span><span style="font-weight:600;">${v}</span>
          </div>`).join('')}
        </div>
        <div style="background:var(--bg);border-radius:8px;padding:12px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--hint);margin-bottom:8px;">Class teacher's remarks</div>
          <div style="font-size:13px;line-height:1.6;color:var(--text);">${myAvg>=75?`Excellent performance. Keep it up!`:myAvg>=60?`Good performance. More effort will yield even better results.`:`Needs more effort and dedication this coming term.`}</div>
          <div style="margin-top:12px;font-size:11px;color:var(--hint);">Signed: _____________________ &nbsp; Date: _______</div>
        </div>
      </div>
      ${quizRes.length?`<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--hint);margin-bottom:8px;">🧠 Online Quiz Results</div>
      <table style="font-size:12px;margin-bottom:18px;">
        <tr><th>Subject</th><th>Score</th><th>Grade</th><th>Correct</th><th>Date</th></tr>
        ${quizRes.map(r=>`<tr><td style="font-weight:500;">${r.subject}</td><td style="font-weight:600;color:${r.pct>=70?'var(--green-dk)':r.pct>=50?'var(--blue-dk)':'var(--red-dk)'};">${r.pct}%</td><td><span class="badge ${r.pct>=70?'b-green':r.pct>=50?'b-blue':'b-red'}">${r.grade}</span></td><td>${r.correct}/${r.total}</td><td style="font-size:11px;color:var(--hint);">${r.date}</td></tr>`).join('')}
      </table>`:''}
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;border-top:0.5px solid var(--border);padding-top:14px;">
        ${[['Class Teacher'],['Head Teacher'],['Parent / Guardian']].map(([r])=>`
        <div style="text-align:center;font-size:11px;"><div style="border-bottom:1px solid var(--border);margin-bottom:4px;height:30px;"></div><div style="color:var(--hint);">${r}</div></div>`).join('')}
      </div>
    </div>
    <div style="margin-top:12px;"><button class="btn btn-primary" onclick="printReportCard('${sid}')">🖨️ Print / Save PDF</button></div>`;
  },

  'p-grades':  () => views['s-grades'](),
  'p-attend':  () => views['s-attend'](),
  'p-fees':    () => views['s-fees'](),
  'p-exams':   () => views['s-exams'](),
  'p-ann':     () => views['s-ann'](),
  'p-msgs':    () => views['s-msgs'](),
  'p-report':  () => views['s-report'](),

  // ══ TEACHER ══════════════════════════════════════════════════════════
  't-dash': () => {
    const t=DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
    const myClasses=(t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
    const isClassTeacher=DB.classes.some(c=>c.classTeacherId===t.id);
    return `<div class="page-header">
      <div class="page-title">Welcome, ${currentUser?.name||t.name||'Teacher'}</div>
      <div class="page-sub">${t.subject||'—'} Department · ${t.qual||''}</div>
    </div>
    <div style="background:var(--blue-lt);border-radius:var(--radius);padding:12px 16px;margin-bottom:18px;display:flex;gap:14px;flex-wrap:wrap;">
      ${[['Staff ID',t.staffId||'—'],['TSC Number',t.tscNo||'—'],['Subject',t.subject||'—'],['Classes',t.classes||'—'],['Qualification',t.qual||'—']].map(([l,v])=>`
        <div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div><div style="font-size:13px;font-weight:500;">${v}</div></div>`).join('')}
      ${isClassTeacher?`<div style="margin-left:auto;"><span class="badge b-purple" style="font-size:12px;">⭐ Class Teacher</span></div>`:''}
    </div>
    <div class="metric-grid">
      ${mCard('Classes',myClasses.length||0,'')} ${mCard('Students',myClasses.reduce((a,c)=>a+DB.students.filter(s=>s.form===c&&s.status!=='Transferred').length,0),'')}
      ${mCard('Subject',t.subject||'—','')} ${mCard('Pending marking','12','',false)}
    </div>
    <div class="two-col">
      <div class="card"><div class="card-hdr"><div class="card-title">My classes — ${t.subject||'Subject'}</div></div>
        <table><tr><th>Class</th><th>Students</th><th>Avg. Performance</th><th>Class Teacher?</th></tr>
          ${myClasses.map(cid=>{const cls=DB.classes.find(c=>c.id===cid);const sp=cls?.subjectPerformance?.find(s=>s.subject===t.subject);return`<tr><td style="font-weight:500;">Form ${cid}</td><td>${DB.students.filter(s=>s.form===cid&&s.status!=='Transferred').length}</td><td>${sp?`<span class="badge ${sp.avg>=80?'b-green':sp.avg>=70?'b-blue':'b-amber'}">${sp.avg}%</span>`:'—'}</td><td>${cls?.classTeacherId===t.id?'<span class="badge b-purple">Yes ⭐</span>':'—'}</td></tr>`;}).join('')||'<tr><td colspan="4" style="color:var(--muted);">No classes assigned</td></tr>'}
        </table>
      </div>
      <div class="card"><div class="card-hdr"><div class="card-title">${t.subject||'Subject'} teachers</div></div>
        ${DB.teachers.filter(x=>x.subject===t.subject).map(x=>`
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:0.5px solid var(--border);">
            <div style="width:32px;height:32px;border-radius:50%;background:var(--blue-lt);color:var(--blue-dk);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;flex-shrink:0;">${x.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
            <div><div style="font-size:13px;font-weight:500;">${x.name}${(x.staffId||x.id)===currentUser?.id?' (You)':''}</div><div style="font-size:11px;color:var(--hint);">${x.qual||'—'}</div></div>
          </div>`).join('')||'<p style="color:var(--muted);">—</p>'}
      </div>
    </div>`;
  },

  't-class': () => {
    const t=DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
    const myClasses=(t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
    const classTeacherOf=DB.classes.filter(c=>c.classTeacherId===t.id);
    const firstId=classTeacherOf[0]?.id||myClasses[0]||'3B';
    return `<div class="page-header">
      <div class="page-title">My class${classTeacherOf.length?` — Form ${classTeacherOf.map(c=>c.id).join(', ')} ⭐`:''}</div>
      <div class="page-sub">${t.name||'—'} · ${t.subject||'—'} · TSC: ${t.tscNo||'—'}</div>
    </div>
    ${myClasses.length>1?`<div style="display:flex;gap:6px;margin-bottom:18px;flex-wrap:wrap;" id="cls-tabs">
      ${myClasses.map((cid,i)=>`<button class="btn class-tab${i===0?' btn-primary':''}" id="ctab-${cid}" onclick="switchClassView('${cid}')"
        style="${classTeacherOf.some(c=>c.id===cid)?'border-color:var(--purple-dk);':''}">
        Form ${cid}${classTeacherOf.some(c=>c.id===cid)?' ⭐':''}
      </button>`).join('')}
    </div>`:''}
    <div id="class-content">${buildClassContent(firstId)}</div>`;
  },

  't-grades': () => {
    const t=DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
    const myClasses=(t.classes||'3B').split(',').map(s=>s.trim()).filter(Boolean);
    const subj=t.subject||'Mathematics';
    return `<div class="page-header">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div><div class="page-title">Grade entry — ${subj}</div>
          <div class="page-sub">Enter CAT scores for your classes · Term 2, 2026</div></div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-sm" onclick="downloadAllGradesCSV('${subj}')">📥 Export CSV</button>
        </div>
      </div>
    </div>
    <!-- Class tabs -->
    <div style="display:flex;gap:6px;margin-bottom:18px;flex-wrap:wrap;">
      ${myClasses.map((cid,i)=>`<button class="btn grade-tab${i===0?' btn-primary':''}" id="gtab-${cid}" onclick="switchGradeClass('${cid}','${subj}')"
        style="${i>0?'background:var(--bg);':''}">Form ${cid}</button>`).join('')}
    </div>
    <div id="grade-class-content">${buildGradeEntry(myClasses[0]||'3B', subj)}</div>`;
  },

  't-attend': () => {
    const t=DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
    const ctClass=DB.classes.find(c=>c.classTeacherId===t.id);
    const cid=ctClass?.id||(t.classes||'3B').split(',')[0].trim();
    const students=DB.students.filter(s=>s.form===cid&&s.status!=='Transferred');
    return `<div class="page-header"><div class="page-title">Mark attendance</div><div class="page-sub">Form ${cid} · ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</div></div>
    <div class="card">
      <div style="display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
        <div style="flex:1;min-width:150px;"><label class="fi-label">Date</label>${fi('att-date','','date',new Date().toISOString().split('T')[0])}</div>
        <div style="flex:2;min-width:200px;"><label class="fi-label">Subject / Period (from timetable)</label>
          <select class="fi" id="att-period">
            ${(()=>{const cls=DB.classes.find(c=>c.id===cid);if(!cls||!cls.timetable)return'<option>No timetable</option>';const slots=[];cls.timetable.forEach(row=>['Mon','Tue','Wed','Thu','Fri'].forEach(d=>{const c=row[d];if(c&&c[1]&&c[1]!=='—')slots.push(`${row.time} ${c[1]} (${d})`); }));return[...new Set(slots)].map(s=>`<option value="${s}">${s}</option>`).join('');})()}
          </select>
        </div>
      </div>
      ${attendMarkTable(students, cid)}
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Attendance history</div></div>
      ${DB.classAttendance.filter(a=>a.classId===cid).slice(0,5).map(a=>`
        <div style="padding:10px 0;border-bottom:1px solid var(--border);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <div style="font-size:13px;font-weight:500;">${a.date} · ${a.period}</div>
            <div style="display:flex;gap:6px;">
              <span class="badge b-green">${a.records.filter(r=>r.status==='Present').length} P</span>
              <span class="badge b-red">${a.records.filter(r=>r.status==='Absent').length} A</span>
              <span class="badge b-amber">${a.records.filter(r=>r.status==='Late').length} L</span>
            </div>
          </div>
        </div>`).join('')||'<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No records yet</p>'}
    </div>`;
  },

  't-tt': () => {
    const t=DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
    const cid=(t.classes||'3B').split(',')[0].trim();
    const cls=DB.classes.find(c=>c.id===cid)||{};
    return `<div class="page-header"><div class="page-title">My timetable</div><div class="page-sub">Form ${cid} · Term 2, 2026</div></div>
    <div class="card"><div class="card-hdr"><div class="card-title">Weekly schedule — ${t.subject||'—'}</div></div>${ttHTML(cls.timetable||[])}</div>`;
  },

  't-exams': () => views['s-exams'](),
  't-msgs':  () => views['s-msgs'](),
  't-ann':   () => views['s-ann'](),

  // ══ ADMIN ════════════════════════════════════════════════════════════
  'a-dash': () => {
    const classes=DB.classes;
    const students=DB.students;
    const teachers=DB.teachers;
    return `<div class="page-header"><div class="page-title">School overview</div><div class="page-sub">${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · Term 2, 2026</div></div>
    <div class="metric-grid">
      ${mCard('Total students',students.length,'80 enrolled',true)}
      ${mCard('Teaching staff',teachers.length,SUBJECTS.length+' subjects',true)}
      ${mCard('Classes',classes.length,'8 streams',true)}
      ${mCard('Avg. attendance',Math.round(students.reduce((a,s)=>a+s.attend,0)/students.length)+'%','School-wide',true)}
    </div>
    <div class="two-col">
      <div class="card"><div class="card-hdr"><div class="card-title">Classes & class teachers</div></div>
        <table><tr><th>Class</th><th>Class Teacher</th><th>Students</th><th>Avg. GPA</th><th>Attendance</th></tr>
          ${classes.map(c=>`<tr><td style="font-weight:600;font-size:15px;">Form ${c.id}</td>
            <td><div style="font-weight:500;">${c.classTeacherName||'Unassigned'}</div></td>
            <td>${c.enrolled}</td>
            <td><span class="badge ${c.avgGpa>=3.5?'b-green':c.avgGpa>=3.0?'b-blue':'b-amber'}">${c.avgGpa}</span></td>
            <td><span class="badge ${c.avgAttend>=90?'b-green':c.avgAttend>=80?'b-blue':'b-amber'}">${c.avgAttend}%</span></td>
          </tr>`).join('')}
        </table>
      </div>
      <div class="card"><div class="card-hdr"><div class="card-title">Students by status</div></div>
        ${['Active','At risk','Transferred','Dropped'].map(s=>{const n=students.filter(x=>x.status===s).length;return`<div class="fee-row">${sb(s)}<div style="font-size:20px;font-weight:300;">${n}</div></div>`;}).join('')}
        <div style="margin-top:14px;">
          ${[['Form 1 (1A+1B)',classes.filter(c=>c.form==='1').reduce((a,c)=>a+c.enrolled,0)],['Form 2 (2A+2B)',classes.filter(c=>c.form==='2').reduce((a,c)=>a+c.enrolled,0)],['Form 3 (3A+3B)',classes.filter(c=>c.form==='3').reduce((a,c)=>a+c.enrolled,0)],['Form 4 (4A+4C)',classes.filter(c=>c.form==='4').reduce((a,c)=>a+c.enrolled,0)]].map(([l,v])=>progRow(l,v*10,'var(--blue)')).join('')}
        </div>
      </div>
    </div>`;
  },

  'a-students': () => `
    <div class="page-header"><div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">Students</div><div class="page-sub">${DB.students.filter(s=>s.status!=='Transferred').length} enrolled · Term 2, 2026</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="loadView('a-enrol')">➕ Enrol student</button>
        <button class="btn" onclick="loadView('a-transfer')">🔄 Transfers</button>
        <button class="btn" onclick="Analytics.exportStudentsCSV()">📥 Export CSV</button>
      </div>
    </div></div>
    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr"><div class="card-title">Add new student</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        ${fiG('Admission No.','ns-id','e.g. SA/081')} ${fiG('Full Name','ns-name','Surname, Firstname')}
        <div><label class="fi-label">Form / Class</label>${fSel('ns-form',DB.classes.map(c=>'Form '+c.id),'Form 3B')}</div>
        <div><label class="fi-label">Gender</label>${fSel('ns-gender',['Male','Female'],'Male')}</div>
        ${fiG('Date of Birth','ns-dob','','date','')} ${fiG('Parent / Guardian','ns-parent','Parent name')}
        ${fiG('Phone','ns-phone','07XX XXX XXX')} ${fiG('Email','ns-email','student@email.com','email')}
      </div>
      <div style="display:flex;gap:8px;margin-top:14px;">
        <button class="btn btn-primary" onclick="addStudent()">Add student</button>
      </div>
    </div>
    <div class="card" style="padding:12px 16px;margin-bottom:14px;"><input class="fi" placeholder="Search by name, ID, form or status..." oninput="filterStudents(this.value)"/></div>
    <div class="card"><table id="student-table">
      <tr><th>Adm. No.</th><th>Name</th><th>Form</th><th>GPA</th><th>Attend.</th><th>Status</th><th></th></tr>
      ${DB.students.map(s=>`<tr>
        <td style="font-size:11px;color:var(--hint);">${s.id}</td>
        <td style="font-weight:500;">${s.name}</td>
        <td>${s.form}</td><td>${s.gpa}</td><td>${s.attend}%</td>
        <td>${sb(s.status)}</td>
        <td style="display:flex;gap:4px;">
          <button class="btn btn-sm" onclick="openStudentModal('${s.id}')">Manage</button>
          <button class="btn btn-sm" style="background:var(--purple-lt);color:var(--purple-dk);border:none;" onclick="generateRemedialTimetable('${s.id}')" title="Remedial timetable">🎯</button>
        </td>
      </tr>`).join('')}
    </table></div>`,

  'a-teachers': () => `
    <div class="page-header"><div><div class="page-title">Teachers & subjects</div><div class="page-sub">${DB.teachers.length} staff · ${SUBJECTS.length} subjects · 2 teachers per subject</div></div></div>
    <!-- Subject-teacher mapping by department -->
    ${[
      {icon:'🗣️', dept:'Languages',      subjects:['English','Kiswahili','French']},
      {icon:'🔢', dept:'Mathematics',     subjects:['Mathematics']},
      {icon:'🧪', dept:'Sciences',        subjects:['Biology','Chemistry','Physics']},
      {icon:'🌍', dept:'Humanities',      subjects:['History & Government','Geography','Christian Religious Edu']},
      {icon:'💼', dept:'Business & ICT',  subjects:['Business Studies','Computer Studies']},
      {icon:'🌱', dept:'Practical',       subjects:['Agriculture','Home Science']},
      {icon:'🎨', dept:'Creative Arts & PE', subjects:['Art & Design','Music','Physical Education']},
    ].map(group=>`
      <div class="card" style="margin-bottom:14px;">
        <div class="card-hdr"><div class="card-title">${group.icon} ${group.dept}</div></div>
        <table><tr><th>Subject</th><th>Teacher 1</th><th>Qualification</th><th>Classes</th><th>Teacher 2</th><th>Qualification</th><th>Classes</th></tr>
          ${group.subjects.map(subj=>{
            const ts=DB.teachers.filter(t=>t.subject===subj);
            const t1=ts[0],t2=ts[1];
            return`<tr>
              <td style="font-weight:600;">${subj}</td>
              <td>${t1?`<div style="font-weight:500;">${t1.name}</div><div style="font-size:11px;color:var(--hint);">${t1.staffId} · ${t1.tscNo||'—'}</div>`:'<span class="badge b-red">Unassigned</span>'}</td>
              <td style="font-size:11px;color:var(--muted);">${t1?.qual||'—'}</td>
              <td style="font-size:11px;color:var(--hint);">${t1?.classes||'—'}</td>
              <td>${t2?`<div style="font-weight:500;">${t2.name}</div><div style="font-size:11px;color:var(--hint);">${t2.staffId} · ${t2.tscNo||'—'}</div>`:'<span class="badge b-gray">—</span>'}</td>
              <td style="font-size:11px;color:var(--muted);">${t2?.qual||'—'}</td>
              <td style="font-size:11px;color:var(--hint);">${t2?.classes||'—'}</td>
            </tr>`;}).join('')}
        </table>
      </div>`).join('')}
    <!-- Add new teacher -->
    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr"><div class="card-title">Add new teacher</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        ${fiG('Staff ID','nt-id','e.g. staff36')} ${fiG('Full Name','nt-name','Title. Surname')}
        ${fiG('TSC Number','nt-tsc','e.g. TSC/0234536')} ${fiG('Qualification','nt-qual','e.g. B.Ed. Mathematics')}
        <div><label class="fi-label">Subject</label>${fSel('nt-subj',SUBJECT_NAMES,'Mathematics')}</div>
        ${fiG('Phone','nt-phone','07XX XXX XXX')}
        ${fiG('Email','nt-email','name@sunrise.ac.ke','email')} ${fiG('Classes','nt-classes','e.g. 3A,3B,4A')}
      </div>
      <button class="btn btn-primary" style="margin-top:14px;" onclick="addTeacher()">Add teacher</button>
    </div>
    <!-- Full staff list -->
    <div class="card"><div class="card-hdr"><div class="card-title">All staff (${DB.teachers.length})</div></div>
      <table><tr><th>Staff ID</th><th>Name</th><th>Subject</th><th>TSC No.</th><th>Classes</th><th>Status</th><th></th></tr>
        ${DB.teachers.map(t=>`<tr>
          <td style="font-size:12px;color:var(--hint);">${t.staffId||t.id}</td>
          <td style="font-weight:500;">${t.name}</td>
          <td><span class="badge b-blue" style="font-size:10px;">${t.subject||t.dept||'—'}</span></td>
          <td style="font-size:12px;">${t.tscNo||'—'}</td>
          <td style="font-size:11px;color:var(--muted);">${t.classes||'—'}</td>
          <td><span class="badge ${t.status==='Active'?'b-green':'b-blue'}">${t.status}</span></td>
          <td><button class="btn btn-sm" onclick="openTeacherModal('${t.id}')">Manage</button></td>
        </tr>`).join('')}
      </table>
    </div>`,

  'a-classes': () => {
    const classes=DB.classes;
    const teachers=DB.teachers.filter(t=>t.status==='Active'&&t.subject==='');  // admin only
    const allTeachers=DB.teachers.filter(t=>t.status==='Active');
    return `<div class="page-header"><div><div class="page-title">All classes</div><div class="page-sub">${classes.length} streams · Term 2, 2026</div></div></div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:18px;margin-bottom:18px;">
      ${classes.map(cls=>{
        const students=DB.students.filter(s=>s.form===cls.id&&s.status!=='Transferred');
        const atRisk=students.filter(s=>s.status==='At risk').length;
        return`<div class="card">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:12px;">
            <div><div style="font-size:20px;font-weight:600;">Form ${cls.id}</div>
              <div style="font-size:12px;color:var(--muted);">Class Teacher: <strong>${cls.classTeacherName||'Unassigned'}</strong></div>
            </div><span class="badge b-blue">${cls.enrolled} students</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">
            ${[['Avg. GPA',cls.avgGpa],['Attendance',cls.avgAttend+'%'],['At Risk',atRisk]].map(([l,v])=>`
              <div style="background:var(--bg);border-radius:8px;padding:8px;text-align:center;">
                <div style="font-size:17px;font-weight:300;color:${l==='At Risk'&&atRisk>0?'var(--amber-dk)':'var(--text)'};">${v}</div>
                <div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div>
              </div>`).join('')}
          </div>
          ${cls.subjectPerformance.slice(0,4).map(sp=>`
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
              <div style="font-size:11px;color:var(--muted);width:140px;flex-shrink:0;">${sp.subject}</div>
              <div style="flex:1;height:4px;background:var(--gray-lt);border-radius:2px;overflow:hidden;"><div style="width:${sp.avg}%;height:100%;background:${sp.avg>=80?'var(--green)':sp.avg>=70?'var(--blue)':'var(--amber)'};border-radius:2px;"></div></div>
              <div style="font-size:11px;width:28px;">${sp.avg}%</div>
            </div>`).join('')}
          <div style="border-top:0.5px solid var(--border);margin-top:12px;padding-top:12px;display:flex;gap:8px;align-items:center;">
            <select class="fi" id="ct-${cls.id}" style="flex:1;font-size:12px;padding:5px 8px;">
              <option value="">— Assign class teacher —</option>
              ${allTeachers.map(t=>`<option value="${t.id}" ${t.id===cls.classTeacherId?'selected':''}>${t.name} (${t.subject||t.dept})</option>`).join('')}
            </select>
            <button class="btn btn-sm btn-primary" onclick="assignClassTeacher('${cls.id}')">Assign</button>
            <button class="btn btn-sm" onclick="openClassModal('${cls.id}')">View</button>
            <button class="btn btn-sm" onclick="window._classResultsId='${cls.id}';loadView('a-class-results')">📋 Results</button>
          </div>
        </div>`;}).join('')}
    </div>`;
  },

  'a-analysis': () => {
    const classes=DB.classes;
    const z=Zeraki._demoClass('3B');
    return `<div class="page-header">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div><div class="page-title">Class analysis</div><div class="page-sub">Performance comparison · Term 2, 2026</div></div>
        <span class="badge b-purple" style="font-size:12px;padding:6px 12px;">📊 Zeraki Analytics</span>
      </div>
    </div>
    <div class="card" style="margin-bottom:18px;background:linear-gradient(135deg,#EEEDFE,#E6F1FB);">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
        <div style="width:38px;height:38px;background:#3C3489;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;">📊</div>
        <div><div style="font-size:14px;font-weight:600;color:#3C3489;">Zeraki School Analytics</div>
        <div style="font-size:11px;color:var(--muted);">Term 2 2026 · ${ZERAKI_CONFIG.enabled?'Live data':'Demo mode — configure API key to go live'}</div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
        ${[['School Mean',z.meanScore],['Mean Grade',z.meanGrade],['Term Improvement',z.improvement],['Active Classes',classes.length]].map(([l,v])=>`
          <div style="background:white;border-radius:8px;padding:10px;text-align:center;">
            <div style="font-size:18px;font-weight:300;color:#3C3489;">${v}</div>
            <div style="font-size:10px;color:var(--hint);text-transform:uppercase;letter-spacing:.05em;">${l}</div>
          </div>`).join('')}
      </div>
    </div>
    <div class="metric-grid">
      ${mCard('Total students',DB.students.length,'')}
      ${mCard('School avg. GPA',(classes.reduce((a,c)=>a+c.avgGpa,0)/classes.length).toFixed(1),'')}
      ${mCard('School avg. attend.',Math.round(classes.reduce((a,c)=>a+c.avgAttend,0)/classes.length)+'%','')}
      ${mCard('At-risk students',DB.students.filter(s=>s.status==='At risk').length,'Need follow-up',false)}
    </div>
    <div class="two-col">
      <div class="card"><div class="card-hdr"><div class="card-title">GPA by class</div></div>
        ${classes.map(c=>progRow('Form '+c.id,(c.avgGpa/4*100).toFixed(0)+'%',c.avgGpa>=3.5?'var(--green)':c.avgGpa>=3.0?'var(--blue)':'var(--amber)',`<span class="badge ${c.avgGpa>=3.5?'b-green':c.avgGpa>=3.0?'b-blue':'b-amber'}">${c.avgGpa}</span>`)).join('')}
      </div>
      <div class="card"><div class="card-hdr"><div class="card-title">Attendance by class</div></div>
        ${classes.map(c=>progRow('Form '+c.id,c.avgAttend,c.avgAttend>=90?'var(--green)':c.avgAttend>=80?'var(--blue)':'var(--amber)',`<span class="badge ${c.avgAttend>=90?'b-green':c.avgAttend>=80?'b-blue':'b-amber'}">${c.avgAttend}%</span>`)).join('')}
      </div>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Subject performance across all classes</div></div>
      <table><tr><th>Subject</th>${classes.map(c=>`<th style="text-align:center;">Form ${c.id}</th>`).join('')}<th style="text-align:center;">School Avg.</th></tr>
        ${CORE_SUBJECTS.map(subj=>{
          const scores=classes.map(c=>(c.subjectPerformance.find(s=>s.subject===subj)||{avg:0}).avg);
          const avg=Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);
          return`<tr><td style="font-weight:500;">${subj}</td>${scores.map(sc=>`<td style="text-align:center;"><span class="badge ${sc>=80?'b-green':sc>=70?'b-blue':'b-amber'}" style="font-size:10px;">${sc}%</span></td>`).join('')}<td style="text-align:center;font-weight:600;">${avg}%</td></tr>`;
        }).join('')}
      </table>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">At-risk students</div><span class="badge b-red">${DB.students.filter(s=>s.status==='At risk').length}</span></div>
      <table><tr><th>Student</th><th>Class</th><th>Class Teacher</th><th>GPA</th><th>Attendance</th><th></th></tr>
        ${DB.students.filter(s=>s.status==='At risk').map(s=>{const cls=DB.classes.find(c=>c.id===s.form);return`<tr>
          <td style="font-weight:500;">${s.name}</td><td>Form ${s.form}</td>
          <td style="font-size:12px;">${cls?.classTeacherName||'—'}</td>
          <td><span class="badge b-amber">${s.gpa}</span></td>
          <td><span class="badge ${s.attend<75?'b-red':'b-amber'}">${s.attend}%</span></td>
          <td><button class="btn btn-sm" onclick="openStudentModal('${s.id}')">Manage</button></td>
        </tr>`}).join('')||'<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:16px;">No at-risk students</td></tr>'}
      </table>
    </div>`;
  },

  'a-attend': () => `
    <div class="page-header"><div class="page-title">Attendance management</div><div class="page-sub">School-wide · Term 2, 2026</div></div>
    <div class="metric-grid">
      ${mCard('Present today','766','',true)} ${mCard('Absent today','76','',false)}
      ${mCard('School avg.','91%','Term 2',true)} ${mCard('Chronic absentees','12','Need follow-up',false)}
    </div>
      <div class="card">
      <div class="card-hdr"><div class="card-title">Mark attendance for a class</div></div>
      <div style="display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
        <div style="flex:1;min-width:130px;"><label class="fi-label">Class</label>
          <select class="fi" id="admin-att-class" onchange="updateAttPeriods('admin-att-class','admin-att-period')">
            ${DB.classes.map(c=>`<option value="${c.id}">Form ${c.id}</option>`).join('')}
          </select>
        </div>
        <div style="flex:1;min-width:150px;"><label class="fi-label">Date</label>${fi('att-date','','date',new Date().toISOString().split('T')[0])}</div>
        <div style="flex:2;min-width:200px;"><label class="fi-label">Subject / Period (from timetable)</label>
          <select class="fi" id="admin-att-period">
            ${(()=>{const cls=DB.classes[0];if(!cls||!cls.timetable)return'<option>— Select class first —</option>';const slots=[];cls.timetable.forEach(row=>['Mon','Tue','Wed','Thu','Fri'].forEach(d=>{const c=row[d];if(c&&c[1]&&c[1]!=='—')slots.push(`${row.time} ${c[1]} (${d})`);  }));return[...new Set(slots)].map(s=>`<option value="${s}">${s}</option>`).join('');})()}
          </select>
        </div>
        <div style="align-self:flex-end;"><button class="btn btn-primary" onclick="loadAdminAttClass()">Load students</button></div>
      </div>
      <div id="admin-att-area"><p style="color:var(--muted);text-align:center;padding:18px;font-size:13px;">Select a class and click Load students</p></div>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Absent today</div></div>
      <table><tr><th>Student</th><th>Form</th><th>Class Teacher</th><th>Days absent</th><th>Status</th><th></th></tr>
        ${DB.students.filter(s=>s.attend<80&&s.status!=='Transferred').slice(0,6).map(s=>{const cls=DB.classes.find(c=>c.id===s.form);return`<tr>
          <td style="font-weight:500;">${s.name}</td><td>${s.form}</td>
          <td style="font-size:12px;">${cls?.classTeacherName||'—'}</td>
          <td><span class="badge b-amber">${Math.round((100-s.attend)/5)}</span></td>
          <td>${sb(s.status)}</td>
          <td><button class="btn btn-sm" onclick="toast('Follow-up sent to ${s.name} family ✓')">Follow up</button></td>
        </tr>`;}).join('')}
      </table>
    </div>`,

  'a-timetable': () => `
    <div class="page-header"><div class="page-title">Edit timetables</div><div class="page-sub">Per-class timetable editor</div></div>
    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr"><div class="card-title">Select class to edit</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${DB.classes.map(c=>`<button class="btn" onclick="showTTEditor('${c.id}')">Form ${c.id}</button>`).join('')}
      </div>
    </div>
    <div id="tt-editor-area"><p style="color:var(--muted);text-align:center;padding:20px;font-size:13px;">Select a class above to edit its timetable</p></div>`,

  'a-exams': () => {
    const exams = ls.get('exams', DB.exams);
    return `<div class="page-header">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div><div class="page-title">Exam timetable</div><div class="page-sub">End of Term 2 · April 2026 · ${exams.length} sessions</div></div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-primary" onclick="publishExams()">📢 Publish to all</button>
          <button class="btn" onclick="addExamRow()">+ Add session</button>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-hdr"><div class="card-title">Edit exam schedule</div><div style="font-size:12px;color:var(--muted);">Click any field to edit · Changes auto-save</div></div>
      <div style="overflow-x:auto;">
        <table id="exam-edit-table" style="font-size:13px;">
          <tr>
            <th>Date</th><th>Day</th><th>Time</th><th>Subject</th><th>Forms</th><th>Room</th><th style="width:60px;"></th>
          </tr>
          ${exams.map((e,i)=>`<tr id="exam-row-${i}">
            <td><input class="fi exam-field" value="${e.date}"   onchange="updateExamField(${i},'date',this.value)"   style="font-size:12px;padding:5px 8px;width:90px;"/></td>
            <td><select class="fi exam-field" onchange="updateExamField(${i},'day',this.value)" style="font-size:12px;padding:5px 8px;width:64px;">
              ${['Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<option ${d===e.day?'selected':''}>${d}</option>`).join('')}
            </select></td>
            <td><select class="fi exam-field" onchange="updateExamField(${i},'time',this.value)" style="font-size:12px;padding:5px 8px;width:145px;">
              ${['08:00–10:00','10:30–12:30','14:00–16:00','14:30–16:30'].map(t=>`<option ${t===e.time?'selected':''}>${t}</option>`).join('')}
            </select></td>
            <td><select class="fi exam-field" onchange="updateExamField(${i},'subject',this.value)" style="font-size:12px;padding:5px 8px;width:180px;">
              ${SUBJECT_NAMES.map(s=>`<option ${s===e.subject?'selected':''}>${s}</option>`).join('')}
            </select></td>
            <td><select class="fi exam-field" onchange="updateExamField(${i},'forms',this.value)" style="font-size:12px;padding:5px 8px;width:70px;">
              ${['All','1,2','3,4','1','2','3','4'].map(f=>`<option ${f===e.forms?'selected':''}>${f}</option>`).join('')}
            </select></td>
            <td><input class="fi exam-field" value="${e.room}"   onchange="updateExamField(${i},'room',this.value)"   style="font-size:12px;padding:5px 8px;width:120px;"/></td>
            <td><button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;padding:4px 8px;" onclick="deleteExamRow(${i})">✕</button></td>
          </tr>`).join('')}
        </table>
      </div>
    </div>`;
  },

}; // end of views object — admin online exams view added below

views['a-online-exams'] = () => {
  const all = OnlineExams.getAll();
  const active = all.filter(e => !e.closed && (Date.now()-e.createdAt)<7*24*60*60*1000);
  const closed = all.filter(e => e.closed || (Date.now()-e.createdAt)>=7*24*60*60*1000);
  const subjectOpts = Object.keys(LMS.quizBanks).map(s=>`<option value="${s}">${s}</option>`).join('');
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">Online Exams</div><div class="page-sub">Create & manage exams · Auto-close after 1 week</div></div>
    </div>
  </div>
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Create new online exam</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
      <div><label class="fi-label">Exam title</label><input class="fi" id="oe-title" placeholder="e.g. Form 3 Mathematics CAT 2"/></div>
      <div><label class="fi-label">Subject</label><select class="fi" id="oe-subject">${subjectOpts}</select></div>
      <div><label class="fi-label">Form / Target</label><select class="fi" id="oe-form">
        <option value="All forms">All forms</option>
        <option value="Form 1">Form 1</option><option value="Form 2">Form 2</option>
        <option value="Form 3">Form 3</option><option value="Form 4">Form 4</option>
      </select></div>
      <div><label class="fi-label">Duration (minutes)</label><input class="fi" id="oe-duration" type="number" value="30" min="5" max="180"/></div>
    </div>
    <div style="margin-bottom:12px;"><label class="fi-label">Instructions to students</label>
      <textarea class="fi" id="oe-instructions" rows="2" placeholder="e.g. Answer all questions. No switching tabs. This exam closes in 1 week."></textarea>
    </div>
    <div style="background:var(--amber-lt);border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:12px;color:var(--amber-dk);">
      ⏰ Exams automatically close and disappear from student view exactly 1 week after creation. You can also close them manually at any time.
    </div>
    <button class="btn btn-primary" onclick="adminCreateOnlineExam()">📤 Publish exam</button>
  </div>
  <div class="card" style="margin-bottom:16px;">
    <div class="card-hdr"><div class="card-title">Active exams</div><span class="badge b-green">${active.length}</span></div>
    ${active.length ? `<table><tr><th>Title</th><th>Subject</th><th>Form</th><th>Duration</th><th>Time left</th><th>Created</th><th></th></tr>
      ${active.map(e=>{
        const tl=OnlineExams.timeLeft(e);
        const urgent=tl.includes('h left')&&!tl.includes('d');
        return `<tr>
          <td style="font-weight:500;">${e.title}</td>
          <td><span class="badge b-blue">${e.subject}</span></td>
          <td style="font-size:12px;">${e.form||'All'}</td>
          <td style="font-size:12px;">${e.duration} min</td>
          <td><span class="badge ${urgent?'b-red':'b-amber'}">${tl}</span></td>
          <td style="font-size:11px;color:var(--hint);">${new Date(e.createdAt).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</td>
          <td><button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);" onclick="adminCloseOnlineExam('${e.id}')">Close now</button></td>
        </tr>`;
      }).join('')}
    </table>` : '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No active exams. Create one above.</p>'}
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">Closed / expired exams</div><span class="badge b-gray">${closed.length}</span></div>
    ${closed.length ? `<table><tr><th>Title</th><th>Subject</th><th>Reason</th><th>Created</th></tr>
      ${closed.map(e=>`<tr>
        <td style="font-weight:500;">${e.title}</td>
        <td><span class="badge b-purple">${e.subject}</span></td>
        <td style="font-size:12px;color:var(--muted);">${e.closedReason||'Closed'}</td>
        <td style="font-size:11px;color:var(--hint);">${new Date(e.createdAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</td>
      </tr>`).join('')}
    </table>` : '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No closed exams yet</p>'}
  </div>`;
};

// Bring back a-fees inside the main views object won't work — so we attach it here too
views['a-fees'] = () => {
    const z=Zeraki._demoFee();
    return `<div class="page-header">
      <div style="display:flex;justify-content:space-between;">
        <div><div class="page-title">Fees management</div><div class="page-sub">Term 2, 2026</div></div>
        <span class="badge b-purple" style="font-size:12px;padding:6px 12px;">📊 Zeraki Finance</span>
      </div>
    </div>
    <div class="card" style="margin-bottom:18px;background:linear-gradient(135deg,#EEEDFE,#E6F1FB);">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
        <div style="width:38px;height:38px;background:#3C3489;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;">📊</div>
        <div><div style="font-size:14px;font-weight:600;color:#3C3489;">Zeraki Finance Analytics</div>
        <div style="font-size:11px;color:var(--muted);">Real-time fee collection${!ZERAKI_CONFIG.enabled?' · Demo mode':''}</div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;">
        ${[['Expected','KES '+Math.round(z.totalExpected/1e6*10)/10+'M'],['Collected','KES '+Math.round(z.totalCollected/1e6*10)/10+'M'],['Outstanding','KES '+Math.round(z.outstanding/1e6*10)/10+'M'],['Collection Rate',z.collectionRate+'%']].map(([l,v])=>`
          <div style="background:white;border-radius:8px;padding:10px;text-align:center;">
            <div style="font-size:16px;font-weight:300;color:#3C3489;">${v}</div>
            <div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div>
          </div>`).join('')}
      </div>
      <div style="background:white;border-radius:8px;padding:12px;">
        <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--hint);margin-bottom:8px;">Payment mode breakdown</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${[['💚 M-Pesa',z.byMode.mpesa,'var(--green-lt)','var(--green-dk)'],['🏦 Bank',z.byMode.bank,'var(--blue-lt)','var(--blue-dk)'],['🔴 Airtel',z.byMode.airtel,'var(--red-lt)','var(--red-dk)'],['📄 Cheque',z.byMode.cheque,'var(--gray-lt)','var(--gray-dk)']].map(([l,v,bg,tc])=>`
            <div style="flex:1;min-width:80px;text-align:center;padding:8px;border-radius:6px;background:${bg};"><div style="font-size:16px;font-weight:500;color:${tc};">${v}%</div><div style="font-size:11px;color:var(--muted);">${l}</div></div>`).join('')}
        </div>
      </div>
    </div>
    <div class="metric-grid">
      ${mCard('Expected','KES 37.9M','')} ${mCard('Collected','KES 28.1M','74% collected',true)}
      ${mCard('Outstanding','KES 9.8M','26% remaining',false)} ${mCard('Defaulters',z.defaulters,'Students',false)}
    </div>
    <!-- Manual fee recording by bursar/admin -->
    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr"><div class="card-title">💰 Record a payment (Bursar)</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;margin-bottom:12px;">
        <div><label class="fi-label">Student</label>
          <select class="fi" id="fee-student">
            <option value="">— Select student —</option>
            ${DB.students.map(s=>`<option value="${s.id}">${s.name} (${s.form})</option>`).join('')}
          </select>
        </div>
        <div><label class="fi-label">Amount (KES)</label>${fi('fee-amount','e.g. 15000','number')}</div>
        <div><label class="fi-label">Payment method</label>
          <select class="fi" id="fee-mode">
            <option value="M-Pesa">M-Pesa</option>
            <option value="Bank">Bank Transfer</option>
            <option value="Airtel Money">Airtel Money</option>
            <option value="Cheque">Cheque</option>
            <option value="Cash">Cash</option>
          </select>
        </div>
        <div><label class="fi-label">Reference / Receipt No.</label>${fi('fee-ref','e.g. QJK2ABC','text')}</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button class="btn btn-primary" onclick="recordFeePayment()">💰 Record payment &amp; generate receipt</button>
        <span style="font-size:11px;color:var(--muted);">Receipt will open automatically for printing</span>
      </div>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Collection by class</div></div>
      <table><tr><th>Class</th><th>Students</th><th>Expected</th><th>Collected</th><th>Rate</th></tr>
        ${z.byClass.map(r=>`<tr><td style="font-weight:500;">${r.class}</td><td>10</td><td>KES ${r.expected.toLocaleString()}</td><td>KES ${r.collected.toLocaleString()}</td><td><span class="badge ${r.rate>=80?'b-green':'b-amber'}">${r.rate}%</span></td></tr>`).join('')}
      </table>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Top defaulters</div>
      <button class="btn btn-sm btn-primary" onclick="toast('SMS reminders sent to all defaulters ✓')">📱 Send SMS reminders</button></div>
      <table><tr><th>Student</th><th>Form</th><th>Balance</th><th>Overdue</th><th>Last Method</th><th></th></tr>
        ${[['Kamau David','3B','45,000',14,'—'],['Wanjiku James','4C','38,500',21,'Bank'],['Opiyo Fredrick','4C','45,000',7,'M-Pesa'],['Njuguna Wesley','4C','30,000',18,'Airtel']].map(([n,f,b,d,lp])=>`
          <tr><td style="font-weight:500;">${n}</td><td>${f}</td><td style="color:var(--red);font-weight:500;">KES ${b}</td>
          <td><span class="badge b-amber">${d} days</span></td><td style="font-size:12px;color:var(--muted);">${lp}</td>
          <td><button class="btn btn-sm" onclick="toast('Reminder sent to ${n} ✓')">Remind</button></td></tr>`).join('')}
      </table>
    </div>
    <!-- Recent payments log -->
    <div class="card"><div class="card-hdr"><div class="card-title">Recent payments</div></div>
      <div id="admin-pay-log">${paymentLogHTML()}</div>
    </div>`;
  },

Object.assign(views, { 'a-library': () => {
  const books = DB.books;
  const loans = Library.getLoans();
  return `
    <div class="page-header"><div class="page-title">Library management</div><div class="page-sub">${books.length} titles · ${loans.filter(l=>!l.returned).length} active loans</div></div>
    <div class="metric-grid" style="margin-bottom:18px;">
      ${mCard('Total titles',books.length,'')}
      ${mCard('Total copies',books.reduce((a,b)=>a+b.copies,0),'')}
      ${mCard('Currently borrowed',loans.filter(l=>!l.returned).length,'')}
      ${mCard('Overdue',loans.filter(l=>!l.returned&&l.dueTimestamp<Date.now()).length,'Need follow-up',false)}
    </div>

    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr"><div class="card-title">📗 Add new book</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
        <div><label class="fi-label">Title</label><input class="fi" id="lb-title" placeholder="e.g. Mathematics Form 4"/></div>
        <div><label class="fi-label">Author / Publisher</label><input class="fi" id="lb-author" placeholder="e.g. KLB Publishers"/></div>
        <div><label class="fi-label">Category</label>
          <select class="fi" id="lb-cat">
            <option>Textbook</option><option>Novel</option><option>Reference</option>
            <option>Science</option><option>Fiction</option><option>Non-Fiction</option><option>Other</option>
          </select>
        </div>
        <div><label class="fi-label">Number of copies</label><input class="fi" id="lb-copies" type="number" value="10" min="1" max="500"/></div>
        <div style="grid-column:1/-1;"><label class="fi-label">ISBN / Notes (optional)</label><input class="fi" id="lb-isbn" placeholder="ISBN or any notes"/></div>
      </div>
      <button class="btn btn-primary" onclick="adminAddBook()">➕ Add to catalogue</button>
    </div>

    <div class="card" style="padding:12px 16px;margin-bottom:14px;display:flex;gap:10px;align-items:center;">
      <input class="fi" style="flex:1;" placeholder="Search books by title, author or category..." oninput="filterBooks(this.value)"/>
    </div>
    <div class="card" style="margin-bottom:16px;">
      <div class="card-hdr"><div class="card-title">Book catalogue</div><span class="badge b-blue">${books.length} titles</span></div>
      <table id="books-table"><tr><th>ID</th><th>Title</th><th>Author</th><th>Category</th><th>Copies</th><th>Available</th><th></th></tr>
        ${books.map(b=>`<tr>
          <td style="font-size:11px;color:var(--hint);">${b.id}</td>
          <td style="font-weight:500;">${b.title}</td>
          <td style="font-size:12px;">${b.author}</td>
          <td><span class="badge b-purple">${b.category}</span></td>
          <td>${b.copies}</td>
          <td>${b.available>0?`<span class="badge b-green">${b.available}</span>`:`<span class="badge b-red">0</span>`}</td>
          <td style="display:flex;gap:4px;">
            <button class="btn btn-sm" onclick="adminBorrowBook('${b.id}','${b.title.replace(/'/g,"\\'")}')">Issue</button>
            <button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);" onclick="adminDeleteBook('${b.id}')">✕</button>
          </td>
        </tr>`).join('')}
      </table>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">All loans</div></div>
      ${loans.length ? `<table><tr><th>Book</th><th>Student</th><th>Borrowed</th><th>Due</th><th>Status</th><th></th></tr>
        ${loans.map(l=>{const overdue=!l.returned&&l.dueTimestamp<Date.now();return`<tr>
          <td style="font-weight:500;">${l.bookTitle}</td><td>${l.studentName}</td>
          <td style="font-size:11px;">${l.borrowed}</td>
          <td style="font-size:11px;color:${overdue?'var(--red-dk)':'inherit'};">${l.due}${overdue?' ⚠️':''}</td>
          <td>${l.returned?'<span class="badge b-green">Returned</span>':overdue?'<span class="badge b-red">Overdue</span>':'<span class="badge b-amber">On loan</span>'}</td>
          <td>${l.returned?'—':`<button class="btn btn-sm" onclick="returnBook('${l.id}')">Return</button>`}</td>
        </tr>`;}).join('')}
      </table>` : '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No loans recorded yet</p>'}
    </div>`; },

  'a-msgs': () => views['s-msgs'](),

  'a-ann': () => `
    <div class="page-header"><div class="page-title">Announcements</div><div class="page-sub">Manage school notices</div></div>
    <div class="card" style="margin-bottom:18px;">
      <div class="card-hdr"><div class="card-title">Post new announcement</div></div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        <input class="fi" placeholder="Announcement title" id="new-ann-title"/>
        <textarea class="fi" rows="4" placeholder="Announcement body..." id="new-ann-body"></textarea>
        <div style="display:flex;gap:10px;">
          ${fSel('new-ann-cat',['Academic','Events','Finance','Facilities','Sports','General'],'Academic')}
          ${fSel('new-ann-aud',['All','Students','Teachers','Parents'],'All')}
          <button class="btn btn-primary" onclick="postAnn()">Post</button>
        </div>
      </div>
    </div>
    <div id="ann-list">${annHTML(true)}</div>`,

  'a-sms': () => `
    <div class="page-header"><div class="page-title">SMS Notifications</div><div class="page-sub">Africa's Talking · Kenya (+254)</div></div>
    <div class="card" style="margin-bottom:18px;background:var(--amber-lt);border-color:var(--amber);">
      <div style="display:flex;align-items:center;gap:10px;">
        <span style="font-size:20px;">⚙️</span>
        <div><div style="font-size:13px;font-weight:600;color:var(--amber-dk);">Running in Demo mode — SMS logged but not sent</div>
        <div style="font-size:12px;color:var(--amber-dk);">Open <code style="background:rgba(0,0,0,0.08);padding:1px 5px;border-radius:4px;">sms/sms.js</code> and paste your Africa's Talking API key to enable live sending. <a href="https://africastalking.com" target="_blank" style="color:var(--blue-dk);">Sign up free →</a></div></div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px;">
      ${[['💰','Fee Reminders','All parents with outstanding balances'],['📅','Exam Timetable','All students & parents'],['🖨️','Report Cards','Tell parents results are ready']].map(([icon,title,desc])=>`
        <div class="card" style="text-align:center;"><div style="font-size:28px;margin-bottom:8px;">${icon}</div>
          <div style="font-size:13px;font-weight:600;margin-bottom:4px;">${title}</div>
          <div style="font-size:11px;color:var(--muted);margin-bottom:14px;">${desc}</div>
          <button class="btn btn-primary btn-sm" style="width:100%;" onclick="toast('${title} SMS logged in demo mode ✓')">Send now</button>
        </div>`).join('')}
    </div>
    <div class="two-col" style="align-items:start;">
      <div class="card"><div class="card-hdr"><div class="card-title">Send to parent</div></div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div><label class="fi-label">Student</label>
            <select class="fi" id="sms-ps" onchange="smsPreviewP(this.value)">
              <option value="">— Select student —</option>
              ${DB.students.map(s=>`<option value="${s.id}">${s.name} (${s.form}) — ${s.phone||'No phone'}</option>`).join('')}
            </select></div>
          <div><label class="fi-label">Message type</label>
            <select class="fi" id="sms-pt" onchange="smsPreviewP(document.getElementById('sms-ps').value)">
              <option value="fee">Fee reminder</option><option value="absent">Absence alert</option>
              <option value="late">Late arrival</option><option value="low">Low attendance</option><option value="results">Results ready</option>
            </select></div>
          <div><label class="fi-label">Preview</label><textarea class="fi" id="sms-pmsg" rows="3" placeholder="Select a student..."></textarea></div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span id="sms-pchars" style="font-size:11px;color:var(--hint);">0/160</span>
            <button class="btn btn-primary" onclick="(async()=>{const s=DB.students.find(x=>x.id===document.getElementById('sms-ps').value);if(!s||!s.phone){toast('No phone number');return;}await doSendSMS(s.phone,document.getElementById('sms-pmsg').value,s.parent||s.name);})()">Send SMS</button>
          </div>
        </div>
      </div>
      <div class="card"><div class="card-hdr"><div class="card-title">Send to teacher</div></div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div><label class="fi-label">Teacher</label>
            <select class="fi" id="sms-ts" onchange="smsPreviewT(this.value)">
              <option value="">— Select teacher —</option>
              ${DB.teachers.map(t=>`<option value="${t.staffId||t.id}">${t.name} (${t.subject||t.dept}) — ${t.phone||'No phone'}</option>`).join('')}
            </select></div>
          <div><label class="fi-label">Message type</label>
            <select class="fi" id="sms-tt" onchange="smsPreviewT(document.getElementById('sms-ts').value)">
              <option value="welcome">Welcome to school</option><option value="transfer">Transfer notification</option><option value="custom">Custom</option>
            </select></div>
          <div id="sms-txfields" style="display:none;gap:8px;flex-direction:column;">
            ${fiG('Transfer to school','sms-tx-school','New school name')}
          </div>
          <div><label class="fi-label">Preview</label><textarea class="fi" id="sms-tmsg" rows="3" placeholder="Select a teacher..."></textarea></div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span id="sms-tchars" style="font-size:11px;color:var(--hint);">0/160</span>
            <button class="btn btn-primary" onclick="(async()=>{const t=DB.teachers.find(x=>(x.staffId||x.id)===document.getElementById('sms-ts').value);if(!t||!t.phone){toast('No phone number');return;}await doSendSMS(t.phone,document.getElementById('sms-tmsg').value,t.name);})()">Send SMS</button>
          </div>
        </div>
      </div>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">SMS log</div><button class="btn btn-sm" onclick="localStorage.removeItem('sa_sms_log');document.getElementById('sms-log-el').innerHTML=renderSMSLog();toast('Log cleared');">Clear</button></div>
      <div id="sms-log-el">${renderSMSLog()}</div>
    </div>`,

  // ══ PROFILE ══════════════════════════════════════════════════════════
  'profile': () => {
    const u=currentUser||{};
    const isT=currentRole==='teacher';
    const t=isT?DB.teachers.find(x=>x.staffId===u.id||x.id===u.id):null;
    const s=currentRole==='student'?DB.students.find(x=>x.id===u.id):null;
    const ini=(u.name||'?').split(' ').filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase();
    return `<div class="page-header"><div class="page-title">My profile</div><div class="page-sub">${u.email||u.id||''}</div></div>
    <div class="two-col" style="align-items:start;">
      <div class="card" style="text-align:center;padding:28px;">
        <div style="width:100px;height:100px;border-radius:50%;overflow:hidden;background:var(--blue-lt);display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:600;color:var(--blue-dk);margin:0 auto 14px;">
          ${u.photo?`<img src="${u.photo}" style="width:100%;height:100%;object-fit:cover;"/>`:`<span>${ini}</span>`}
        </div>
        <div style="font-size:18px;font-weight:600;margin-bottom:4px;">${u.name||'—'}</div>
        <div style="font-size:13px;color:var(--muted);margin-bottom:16px;">${(currentRole||'').charAt(0).toUpperCase()+(currentRole||'').slice(1)} · ${u.form||u.subject||u.dept||u.title||''}</div>
        <input type="file" id="photo-input" accept="image/*" style="display:none;" onchange="handlePhotoUpload(this)"/>
        <button class="btn btn-primary" style="width:100%;margin-bottom:8px;" onclick="document.getElementById('photo-input').click()">📷 Change photo</button>
        <div style="font-size:11px;color:var(--hint);">Max 2MB · JPG or PNG</div>
      </div>
      <div class="card">
        <div class="card-hdr"><div class="card-title">Edit profile</div></div>
        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:20px;">
          ${fiG('Full name','p-name','','text',u.name||'')}
          ${fiG('Email','p-email','your@email.com','email',u.email||'')}
          ${s?fiG('Phone','p-phone','07XX XXX XXX','tel',s.phone||''):''}
          ${t?[fiG('Phone','p-phone','07XX XXX XXX','tel',t.phone||''),fiG('TSC Number','p-tsc','TSC/XXXXXXX','',t.tscNo||'')].join(''):''}
          <button class="btn btn-primary" style="align-self:flex-start;" onclick="saveProfile()">Save changes</button>
        </div>
        <div style="border-top:0.5px solid var(--border);padding-top:16px;">
          <div class="card-title" style="margin-bottom:12px;">Change password</div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${fiG('Current password','pw-cur','','password','')}
            ${fiG('New password','pw-new','Min 6 characters','password','')}
            ${fiG('Confirm new password','pw-cf','Repeat new password','password','')}
            <button class="btn btn-primary" style="align-self:flex-start;" onclick="changePassword()">Update password</button>
          </div>
        </div>
      </div>
    </div>`;
  },

}); // ← END OF VIEWS OBJECT

// ═══════════════════════════════════════════════════════════════════════
//  ADVANCED FEATURE VIEWS
// ═══════════════════════════════════════════════════════════════════════

// ── CLASS & STREAM RESULTS ANALYSIS ─────────────────────────────────────
views['a-class-results'] = () => {
  const classId = window._classResultsId || '3B';
  const classes = DB.classes;
  const cls = classes.find(c => c.id === classId) || classes[0];
  const students = DB.students.filter(s => s.form === cls.id);
  const examTypes = ['CAT 1','CAT 2','CAT 3','End Term'];

  // Build per-student subject grades
  const studentRows = students.map(s => {
    const grades = generateGrades(s.id);
    const total  = grades.reduce((a,g) => a + g.pct, 0);
    const avg    = grades.length ? Math.round(total / grades.length) : 0;
    const grade  = avg>=80?'A':avg>=75?'A-':avg>=70?'B+':avg>=65?'B':avg>=60?'B-':avg>=55?'C+':avg>=50?'C':avg>=45?'C-':'D+';
    return { ...s, grades, avg, grade };
  }).sort((a,b) => b.avg - a.avg);

  // Subject averages across class
  const subjectNames = studentRows[0]?.grades.map(g => g.subject) || [];
  const subjectStats = subjectNames.map(subj => {
    const scores = studentRows.map(s => (s.grades.find(g => g.subject === subj) || {}).pct || 0);
    const avg = Math.round(scores.reduce((a,b) => a+b,0) / scores.length);
    const highest = Math.max(...scores), lowest = Math.min(...scores);
    const pass = scores.filter(s => s >= 50).length;
    return { subj, avg, highest, lowest, pass, total: scores.length,
      grade: avg>=80?'A':avg>=75?'A-':avg>=70?'B+':avg>=65?'B':avg>=60?'B-':avg>=55?'C+':avg>=50?'C':'D+' };
  });

  // Grade distribution
  const gradeDist = {'A':0,'A-':0,'B+':0,'B':0,'B-':0,'C+':0,'C':0,'C-':0,'D+':0};
  studentRows.forEach(s => { if(gradeDist[s.grade]!==undefined) gradeDist[s.grade]++; });

  return `
  <div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
      <div><div class="page-title">Class Results & Analysis</div>
        <div class="page-sub">Exam & CAT performance · Term 2, 2026</div></div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <select class="fi" style="font-size:13px;padding:6px 10px;" onchange="window._classResultsId=this.value;loadView('a-class-results')">
          ${classes.map(c=>`<option value="${c.id}" ${c.id===cls.id?'selected':''}>Form ${c.id}</option>`).join('')}
        </select>
        <button class="btn btn-primary" onclick="printClassResults('${cls.id}')">🖨 Print report</button>
      </div>
    </div>
  </div>

  <div class="metric-grid" style="margin-bottom:18px;">
    ${mCard('Students', students.length, '')}
    ${mCard('Class avg.', Math.round(studentRows.reduce((a,s)=>a+s.avg,0)/studentRows.length)+'%', '')}
    ${mCard('Pass rate', Math.round(studentRows.filter(s=>s.avg>=50).length/studentRows.length*100)+'%', 'Above 50%', true)}
    ${mCard('Top score', Math.max(...studentRows.map(s=>s.avg))+'%', studentRows[0]?.name||'')}
  </div>

  <div class="two-col" style="margin-bottom:18px;">
    <div class="card">
      <div class="card-hdr"><div class="card-title">Grade distribution</div></div>
      ${Object.entries(gradeDist).map(([g,n])=>{
        const pct = studentRows.length ? Math.round(n/studentRows.length*100) : 0;
        const col = g.startsWith('A')?'var(--green)':g.startsWith('B')?'var(--blue)':g.startsWith('C')?'var(--amber)':'var(--red)';
        return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
          <div style="width:28px;font-size:12px;font-weight:600;color:${col};">${g}</div>
          <div style="flex:1;height:16px;background:var(--bg);border-radius:4px;overflow:hidden;">
            <div style="width:${pct}%;height:100%;background:${col};border-radius:4px;transition:width .3s;"></div></div>
          <div style="font-size:12px;width:40px;text-align:right;">${n} (${pct}%)</div>
        </div>`;
      }).join('')}
    </div>
    <div class="card">
      <div class="card-hdr"><div class="card-title">Subject performance</div></div>
      ${subjectStats.map(s=>`<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;">
        <div style="font-size:11px;width:120px;flex-shrink:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.subj}</div>
        <div style="flex:1;height:8px;background:var(--bg);border-radius:4px;overflow:hidden;">
          <div style="width:${s.avg}%;height:100%;background:${s.avg>=70?'var(--green)':s.avg>=55?'var(--blue)':'var(--amber)'};border-radius:4px;"></div></div>
        <span class="badge ${s.avg>=70?'b-green':s.avg>=55?'b-blue':'b-amber'}" style="font-size:10px;width:28px;text-align:center;">${s.avg}%</span>
        <span class="badge b-purple" style="font-size:10px;">${s.grade}</span>
      </div>`).join('')}
    </div>
  </div>

  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Subject analysis — highs, lows & pass rates</div></div>
    <div style="overflow-x:auto;">
    <table style="font-size:12px;">
      <tr><th>Subject</th><th style="text-align:center;">Avg %</th><th style="text-align:center;">Grade</th><th style="text-align:center;">Highest</th><th style="text-align:center;">Lowest</th><th style="text-align:center;">Pass rate</th></tr>
      ${subjectStats.map(s=>`<tr>
        <td style="font-weight:500;">${s.subj}</td>
        <td style="text-align:center;"><span class="badge ${s.avg>=70?'b-green':s.avg>=55?'b-blue':'b-amber'}">${s.avg}%</span></td>
        <td style="text-align:center;font-weight:600;">${s.grade}</td>
        <td style="text-align:center;color:var(--green-dk);">${s.highest}%</td>
        <td style="text-align:center;color:${s.lowest<50?'var(--red-dk)':'var(--muted)'};">${s.lowest}%</td>
        <td style="text-align:center;">${s.pass}/${s.total} <span style="color:var(--muted);">(${Math.round(s.pass/s.total*100)}%)</span></td>
      </tr>`).join('')}
    </table>
    </div>
  </div>

  <div class="card">
    <div class="card-hdr">
      <div class="card-title">Student ranking — Form ${cls.id}</div>
      <span class="badge b-blue">${studentRows.length} students</span>
    </div>
    <div style="overflow-x:auto;">
    <table style="font-size:12px;">
      <tr><th>#</th><th>Name</th><th>Avg %</th><th>Grade</th>
        ${subjectStats.slice(0,5).map(s=>`<th style="text-align:center;max-width:70px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.subj.split(' ')[0]}</th>`).join('')}
        <th>Status</th>
      </tr>
      ${studentRows.map((s,i)=>`<tr style="${i<3?'background:var(--green-lt);':''}">
        <td style="font-weight:700;color:${i===0?'var(--green-dk)':i===1?'var(--blue-dk)':i===2?'var(--amber-dk)':'var(--hint)'};">${i+1}</td>
        <td style="font-weight:500;">${s.name}</td>
        <td><span class="badge ${s.avg>=70?'b-green':s.avg>=55?'b-blue':'b-amber'}">${s.avg}%</span></td>
        <td style="font-weight:600;">${s.grade}</td>
        ${s.grades.slice(0,5).map(g=>`<td style="text-align:center;font-size:11px;">${g.pct}%</td>`).join('')}
        <td><span class="badge ${s.avg>=50?'b-green':'b-red'}" style="font-size:10px;">${s.avg>=50?'Pass':'Fail'}</span></td>
      </tr>`).join('')}
    </table>
    </div>
  </div>`;
};

// ── STUDENT ID CARD ───────────────────────────────────────────────────────
views['a-id-cards'] = () => {
  const students = DB.students;
  const classes  = ['All',...[...new Set(students.map(s=>s.form))].sort()];
  const filterClass = window._idCardClass || 'All';
  const filtered = filterClass === 'All' ? students : students.filter(s => s.form === filterClass);
  const year = new Date().getFullYear();

  return `
  <div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
      <div><div class="page-title">🪪 Student ID Cards</div>
        <div class="page-sub">Generate & print identification cards</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <select class="fi" style="font-size:13px;padding:6px 10px;" onchange="window._idCardClass=this.value;loadView('a-id-cards')">
          ${classes.map(c=>`<option value="${c}" ${c===filterClass?'selected':''}>${c==='All'?'All classes':'Form '+c}</option>`).join('')}
        </select>
        <button class="btn btn-primary" onclick="printAllIDCards()">🖨 Print all (${filtered.length})</button>
      </div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px;" id="id-cards-grid">
    ${filtered.map(s => {
      const cls = DB.classes.find(c => c.id === s.form);
      const teacher = cls?.classTeacherName || '—';
      const bloodGroup = ['A+','B+','O+','AB+','A-','O-'][parseInt(s.id.replace(/\D/g,''))%6];
      return `
      <div class="id-card-wrap" style="background:var(--bg);border-radius:12px;padding:12px;">
        <div class="id-card" id="card-${s.id}" style="background:linear-gradient(135deg,#0C447C 0%,#185FA5 60%,#378ADD 100%);border-radius:10px;padding:0;overflow:hidden;width:100%;font-family:sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.18);">
          <!-- Header bar -->
          <div style="background:rgba(255,255,255,0.12);padding:10px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.2);">
            <div style="display:flex;align-items:center;gap:8px;">
              <div style="width:32px;height:32px;background:#FFD700;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#0C447C;">S</div>
              <div>
                <div style="color:white;font-size:11px;font-weight:700;letter-spacing:.05em;">SUNRISE ACADEMY</div>
                <div style="color:rgba(255,255,255,0.7);font-size:9px;">P.O. Box 1234, Nairobi · Tel: 0700 000 000</div>
              </div>
            </div>
            <div style="color:#FFD700;font-size:10px;font-weight:700;text-align:right;">STUDENT<br>ID CARD</div>
          </div>
          <!-- Body -->
          <div style="padding:12px 14px;display:flex;gap:12px;align-items:flex-start;">
            <!-- Photo placeholder -->
            <div style="width:64px;height:80px;background:rgba(255,255,255,0.15);border-radius:6px;flex-shrink:0;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1.5px solid rgba(255,255,255,0.3);">
              <div style="font-size:26px;color:white;opacity:0.7;">${s.gender==='F'?'👧':'👦'}</div>
              <div style="font-size:9px;color:rgba(255,255,255,0.5);margin-top:2px;">PHOTO</div>
            </div>
            <!-- Details -->
            <div style="flex:1;">
              <div style="color:white;font-size:14px;font-weight:700;margin-bottom:2px;line-height:1.2;">${s.name}</div>
              <div style="color:#FFD700;font-size:10px;font-weight:600;margin-bottom:8px;">ADM: ${s.id}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;">
                ${[['Class',`Form ${s.form}`],['Year',year],['Gender',s.gender==='F'?'Female':'Male'],['DOB',s.dob||'—']].map(([l,v])=>`
                  <div style="color:rgba(255,255,255,0.65);font-size:9px;">${l}</div>
                  <div style="color:white;font-size:10px;font-weight:600;">${v}</div>`).join('')}
              </div>
            </div>
          </div>
          <!-- Footer -->
          <div style="background:rgba(0,0,0,0.25);padding:7px 14px;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="color:rgba(255,255,255,0.6);font-size:8px;">CLASS TEACHER</div>
              <div style="color:white;font-size:9px;font-weight:600;">${teacher}</div>
            </div>
            <div style="text-align:right;">
              <div style="color:rgba(255,255,255,0.6);font-size:8px;">VALID UNTIL</div>
              <div style="color:#FFD700;font-size:9px;font-weight:700;">Dec ${year}</div>
            </div>
          </div>
        </div>
        <!-- Action buttons under each card -->
        <div style="display:flex;gap:6px;margin-top:8px;">
          <button class="btn btn-sm btn-primary" style="flex:1;" onclick="printOneIDCard('${s.id}','${s.name.replace(/'/g,"\\'")}')">🖨 Print</button>
          <button class="btn btn-sm" onclick="openStudentModal('${s.id}')">View student</button>
        </div>
      </div>`;
    }).join('')}
  </div>`;
};

// Also add ID Cards to student's own view
views['s-id-card'] = () => {
  const s = DB.students.find(x => x.id === (currentUser?.id||'SA/001')) || DB.students[0];
  const cls = DB.classes.find(c => c.id === s.form);
  const teacher = cls?.classTeacherName || '—';
  const year = new Date().getFullYear();
  return `
  <div class="page-header"><div class="page-title">🪪 My ID Card</div><div class="page-sub">Official student identification</div></div>
  <div style="max-width:380px;margin:0 auto;">
    <div id="card-${s.id}" style="background:linear-gradient(135deg,#0C447C 0%,#185FA5 60%,#378ADD 100%);border-radius:12px;overflow:hidden;font-family:sans-serif;box-shadow:0 4px 16px rgba(0,0,0,0.22);margin-bottom:16px;">
      <div style="background:rgba(255,255,255,0.12);padding:12px 16px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.2);">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:38px;height:38px;background:#FFD700;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:800;color:#0C447C;">S</div>
          <div>
            <div style="color:white;font-size:13px;font-weight:700;letter-spacing:.05em;">SUNRISE ACADEMY</div>
            <div style="color:rgba(255,255,255,0.7);font-size:10px;">P.O. Box 1234, Nairobi · Tel: 0700 000 000</div>
          </div>
        </div>
        <div style="color:#FFD700;font-size:11px;font-weight:700;text-align:right;">STUDENT<br>ID CARD</div>
      </div>
      <div style="padding:16px;display:flex;gap:14px;align-items:flex-start;">
        <div style="width:80px;height:100px;background:rgba(255,255,255,0.15);border-radius:8px;flex-shrink:0;display:flex;flex-direction:column;align-items:center;justify-content:center;border:2px solid rgba(255,255,255,0.3);">
          <div style="font-size:36px;color:white;opacity:0.8;">${s.gender==='F'?'👧':'👦'}</div>
          <div style="font-size:9px;color:rgba(255,255,255,0.5);margin-top:4px;">PHOTO</div>
        </div>
        <div style="flex:1;">
          <div style="color:white;font-size:18px;font-weight:700;margin-bottom:2px;">${s.name}</div>
          <div style="color:#FFD700;font-size:12px;font-weight:600;margin-bottom:12px;">ADM NO: ${s.id}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;">
            ${[['Class',`Form ${s.form}`],['Year',year],['Gender',s.gender==='F'?'Female':'Male'],['Email',s.email],['DOB',s.dob||'—'],['Phone',s.phone||'—']].map(([l,v])=>`
              <div style="color:rgba(255,255,255,0.6);font-size:10px;">${l}</div>
              <div style="color:white;font-size:11px;font-weight:500;">${v}</div>`).join('')}
          </div>
        </div>
      </div>
      <div style="background:rgba(0,0,0,0.25);padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="color:rgba(255,255,255,0.6);font-size:9px;">CLASS TEACHER</div>
          <div style="color:white;font-size:11px;font-weight:600;">${teacher}</div>
        </div>
        <div style="text-align:center;">
          <div style="color:rgba(255,255,255,0.6);font-size:9px;">SIGNATURE</div>
          <div style="color:rgba(255,255,255,0.4);font-size:18px;font-style:italic;border-bottom:1px solid rgba(255,255,255,0.3);width:80px;margin-top:2px;"></div>
        </div>
        <div style="text-align:right;">
          <div style="color:rgba(255,255,255,0.6);font-size:9px;">VALID UNTIL</div>
          <div style="color:#FFD700;font-size:12px;font-weight:700;">Dec ${year}</div>
        </div>
      </div>
    </div>
    <button class="btn btn-primary" style="width:100%;" onclick="printOneIDCard('${s.id}','${s.name.replace(/'/g,"\\'")}')">🖨 Print / Save as PDF</button>
  </div>`;
};

// ── STUDENT ENROLMENT ─────────────────────────────────────────────────
views['a-enrol'] = () => `
  <div class="page-header"><div class="page-title">➕ Enrol New Student</div><div class="page-sub">Add a new student to the school register</div></div>
  <div class="card" style="max-width:700px;">
    <div class="card-hdr"><div class="card-title">Student admission form</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
      <div><label class="fi-label">Full name *</label><input class="fi" id="enrol-name" placeholder="e.g. James Otieno Mwangi"/></div>
      <div><label class="fi-label">Date of birth *</label><input class="fi" id="enrol-dob" type="date"/></div>
      <div><label class="fi-label">Gender *</label>
        <select class="fi" id="enrol-gender"><option value="M">Male</option><option value="F">Female</option></select></div>
      <div><label class="fi-label">Form / Class *</label>
        <select class="fi" id="enrol-form">
          ${['1A','1B','2A','2B','3A','3B','4A','4C'].map(c=>`<option value="${c}">Form ${c}</option>`).join('')}
        </select></div>
      <div><label class="fi-label">Parent / Guardian name *</label><input class="fi" id="enrol-parent" placeholder="e.g. Mr. John Otieno"/></div>
      <div><label class="fi-label">Parent phone *</label><input class="fi" id="enrol-phone" placeholder="e.g. 0712345678"/></div>
      <div><label class="fi-label">Parent email</label><input class="fi" id="enrol-email" placeholder="parent@email.com"/></div>
      <div><label class="fi-label">Previous school</label><input class="fi" id="enrol-prevschool" placeholder="Previous school name (optional)"/></div>
      <div style="grid-column:1/-1;"><label class="fi-label">KCPE index no. / Previous results</label><input class="fi" id="enrol-kcpe" placeholder="e.g. 12345678 · 380 marks (optional)"/></div>
    </div>
    <div style="display:flex;gap:10px;">
      <button class="btn btn-primary" onclick="enrolStudent()">✅ Enrol student</button>
      <button class="btn" onclick="loadView('a-students')">Cancel</button>
    </div>
  </div>`;

// ── STUDENT TRANSFER / LEAVING ─────────────────────────────────────────
views['a-transfer'] = () => {
  const transferred = DB.students.filter(s => s.status === 'Transferred');
  return `
  <div class="page-header"><div class="page-title">🔄 Transfer & Leaving</div><div class="page-sub">Manage student transfers and withdrawals</div></div>
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Record transfer / withdrawal</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
      <div><label class="fi-label">Student</label>
        <select class="fi" id="tx-student">
          <option value="">— Select student —</option>
          ${DB.students.filter(s=>s.status!=='Transferred').map(s=>`<option value="${s.id}">${s.name} (Form ${s.form})</option>`).join('')}
        </select></div>
      <div><label class="fi-label">Reason</label>
        <select class="fi" id="tx-reason">
          <option>Transfer to another school</option><option>Completed studies</option>
          <option>Withdrawn by parent</option><option>Disciplinary</option><option>Other</option>
        </select></div>
      <div><label class="fi-label">Destination school (if transfer)</label><input class="fi" id="tx-dest" placeholder="Name of school (optional)"/></div>
      <div><label class="fi-label">Effective date</label><input class="fi" id="tx-date" type="date" value="${new Date().toISOString().split('T')[0]}"/></div>
      <div style="grid-column:1/-1;"><label class="fi-label">Notes</label><textarea class="fi" id="tx-notes" rows="2" placeholder="Any additional notes..."></textarea></div>
    </div>
    <button class="btn btn-primary" onclick="recordTransfer()">Record transfer</button>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">Transfer / leaving register</div><span class="badge b-gray">${transferred.length}</span></div>
    ${transferred.length ? `<table><tr><th>Name</th><th>Was in</th><th>Reason</th><th>Date</th><th>Destination</th></tr>
      ${transferred.map(s=>`<tr>
        <td style="font-weight:500;">${s.name}</td>
        <td>Form ${s.form}</td>
        <td style="font-size:12px;">${s.transferReason||'—'}</td>
        <td style="font-size:11px;color:var(--muted);">${s.transferDate||'—'}</td>
        <td style="font-size:12px;">${s.transferDest||'—'}</td>
      </tr>`).join('')}
    </table>` : '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No transfer records yet</p>'}
  </div>`;
};

// ── FEE STRUCTURE SETUP ────────────────────────────────────────────────
views['a-fee-structure'] = () => {
  const structure = ls.get('fee_structure', {
    '1':{ tuition:42000, boarding:0, activity:2000, caution:500, exam:1500 },
    '2':{ tuition:42000, boarding:0, activity:2000, caution:500, exam:1500 },
    '3':{ tuition:44000, boarding:0, activity:2000, caution:500, exam:2000 },
    '4':{ tuition:44000, boarding:0, activity:2000, caution:500, exam:3500 },
  });
  const terms = ['Term 1 2026','Term 2 2026','Term 3 2026'];
  return `
  <div class="page-header"><div class="page-title">⚙️ Fee Structure</div><div class="page-sub">Define term fee amounts per class</div></div>
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Annual fee breakdown by form</div>
      <button class="btn btn-primary btn-sm" onclick="saveFeeStructure()">💾 Save structure</button>
    </div>
    <div style="overflow-x:auto;">
    <table style="font-size:13px;">
      <tr><th>Form</th><th>Tuition (KES)</th><th>Boarding (KES)</th><th>Activity (KES)</th><th>Caution (KES)</th><th>Exam (KES)</th><th style="text-align:center;">Total/Term</th></tr>
      ${[1,2,3,4].map(f=>{
        const s = structure[f]||{tuition:42000,boarding:0,activity:2000,caution:500,exam:1500};
        const total = (s.tuition+s.boarding+s.activity+s.caution+s.exam);
        return `<tr>
          <td style="font-weight:600;">Form ${f}</td>
          ${['tuition','boarding','activity','caution','exam'].map(k=>`<td><input class="fi" id="fs-${f}-${k}" type="number" value="${s[k]}" style="width:100px;font-size:12px;padding:5px 8px;"/></td>`).join('')}
          <td style="text-align:center;font-weight:700;" id="fs-${f}-total">KES ${total.toLocaleString()}</td>
        </tr>`;
      }).join('')}
    </table>
    </div>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">Payment deadlines</div></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
      ${terms.map((t,i)=>`<div style="background:var(--bg);border-radius:8px;padding:12px;">
        <div style="font-size:12px;font-weight:600;margin-bottom:8px;">${t}</div>
        <label class="fi-label">Due date</label>
        <input class="fi" id="term-due-${i}" type="date" value="${['2026-01-15','2026-03-30','2026-07-15'][i]}"/>
      </div>`).join('')}
    </div>
    <div style="margin-top:12px;"><button class="btn btn-primary" onclick="saveTermDates()">💾 Save deadlines</button></div>
  </div>`;
};

// ── MOCK / KCSE TRACKER ────────────────────────────────────────────────
views['a-mock-tracker'] = () => {
  const mocks = ls.get('mock_exams', [
    { id:'M001', name:'Form 4 Trial 1', form:'4', date:'Feb 2026', subjects: ['Mathematics','English','Kiswahili','Biology','Chemistry','Physics'], completed:true,
      classAvgs:{ '4A':{mean:52.4,grade:'C+'}, '4C':{mean:48.1,grade:'C'} } },
    { id:'M002', name:'Form 4 Trial 2', form:'4', date:'Jun 2026', subjects: ['Mathematics','English','Kiswahili','Biology','Chemistry','Physics'], completed:false, classAvgs:{} },
  ]);
  const f4students = DB.students.filter(s=>s.form==='4A'||s.form==='4C');
  return `
  <div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
      <div><div class="page-title">🎯 Mock / KCSE Tracker</div>
        <div class="page-sub">Track Form 4 mock performance and predict KCSE grades</div></div>
      <button class="btn btn-primary" onclick="addMockExam()">➕ Add mock exam</button>
    </div>
  </div>

  <div class="metric-grid" style="margin-bottom:18px;">
    ${mCard('Form 4 students', f4students.length, '')}
    ${mCard('Mocks run', mocks.filter(m=>m.completed).length, '')}
    ${mCard('School mean (Trial 1)', mocks[0]?.classAvgs?.['4A']?.mean||'—', 'Form 4A')}
    ${mCard('Target grade', 'B+', 'KCSE 2026')}
  </div>

  <div style="display:flex;flex-direction:column;gap:16px;margin-bottom:20px;">
    ${mocks.map(m=>`<div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
        <div>
          <div style="font-size:16px;font-weight:600;">${m.name}</div>
          <div style="font-size:12px;color:var(--muted);">Form ${m.form} · ${m.date} · ${m.subjects.length} subjects</div>
        </div>
        <span class="badge ${m.completed?'b-green':'b-amber'}">${m.completed?'Completed':'Upcoming'}</span>
      </div>
      ${m.completed && Object.keys(m.classAvgs).length ? `
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        ${Object.entries(m.classAvgs).map(([cls,r])=>`<div style="background:var(--bg);border-radius:8px;padding:10px 16px;text-align:center;">
          <div style="font-size:18px;font-weight:300;">${r.mean}</div>
          <div style="font-size:11px;font-weight:600;">${r.grade}</div>
          <div style="font-size:10px;color:var(--hint);">Form ${cls}</div>
        </div>`).join('')}
      </div>
      <div style="margin-bottom:10px;">
        <div style="font-size:12px;font-weight:600;margin-bottom:6px;">Subject performance</div>
        ${m.subjects.map((subj,i)=>{
          const avg = 45+Math.round(Math.sin(i*1.3)*15+15);
          return `<div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
            <div style="font-size:11px;width:130px;flex-shrink:0;">${subj}</div>
            <div style="flex:1;height:6px;background:var(--bg);border-radius:3px;overflow:hidden;">
              <div style="width:${avg}%;height:100%;background:${avg>=70?'var(--green)':avg>=50?'var(--blue)':'var(--amber)'};border-radius:3px;"></div></div>
            <span style="font-size:11px;width:30px;">${avg}%</span>
          </div>`;
        }).join('')}
      </div>` : m.completed ? '<p style="color:var(--muted);font-size:12px;">Results not yet entered</p>' : ''}
      <div style="display:flex;gap:8px;">
        ${m.completed ? `<button class="btn btn-sm" onclick="viewMockResults('${m.id}')">View full results</button>` :
          `<button class="btn btn-sm btn-primary" onclick="enterMockResults('${m.id}')">Enter results</button>`}
        <button class="btn btn-sm" onclick="exportMockCSV('${m.id}')">📥 Export</button>
      </div>
    </div>`).join('')}
  </div>

  <div class="card">
    <div class="card-hdr"><div class="card-title">KCSE prediction — Form 4</div></div>
    <table style="font-size:12px;">
      <tr><th>Student</th><th>Class</th><th>Current GPA</th><th>Mock mean</th><th>Predicted grade</th><th>Action needed</th></tr>
      ${f4students.map(s=>{
        const mockMean = Math.round(s.gpa*20);
        const pred = mockMean>=80?'A':mockMean>=70?'B+':mockMean>=60?'B':mockMean>=50?'C+':'C';
        const action = mockMean<50?'Urgent intervention':mockMean<60?'Extra coaching':'On track';
        return `<tr>
          <td style="font-weight:500;">${s.name}</td>
          <td>Form ${s.form}</td>
          <td><span class="badge b-blue">${s.gpa}</span></td>
          <td>${mockMean}%</td>
          <td style="font-weight:700;">${pred}</td>
          <td><span class="badge ${action==='On track'?'b-green':action.includes('Extra')?'b-amber':'b-red'}" style="font-size:10px;">${action}</span></td>
        </tr>`;
      }).join('')}
    </table>
  </div>`;
};

// ── TEACHER ONLINE EXAMS (create for their class) ──────────────────────
views['t-online-exams'] = () => {
  const mySubject = currentUser?.subject || 'Mathematics';
  const myClasses = (currentUser?.classes||'').split(',').map(c=>c.trim()).filter(Boolean);
  const active = OnlineExams.getActive().filter(e => e.createdBy === currentUser?.id || e.createdByName === currentUser?.name);
  const subjectOpts = Object.keys(LMS.quizBanks).map(s=>`<option value="${s}" ${s===mySubject?'selected':''}>${s}</option>`).join('');
  return `
  <div class="page-header"><div class="page-title">🧪 My Online Exams</div><div class="page-sub">Create and manage exams for your classes</div></div>
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Create new exam</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
      <div><label class="fi-label">Exam title</label><input class="fi" id="toe-title" placeholder="e.g. Mathematics CAT 2 Form 3"/></div>
      <div><label class="fi-label">Subject</label><select class="fi" id="toe-subject">${subjectOpts}</select></div>
      <div><label class="fi-label">Target class</label>
        <select class="fi" id="toe-form">
          ${myClasses.length ? myClasses.map(c=>`<option value="Form ${c}">Form ${c}</option>`).join('') :
            ['1A','1B','2A','2B','3A','3B','4A','4C'].map(c=>`<option value="Form ${c}">Form ${c}</option>`).join('')}
        </select></div>
      <div><label class="fi-label">Duration (minutes)</label><input class="fi" id="toe-duration" type="number" value="30" min="5" max="120"/></div>
      <div style="grid-column:1/-1;"><label class="fi-label">Instructions</label>
        <textarea class="fi" id="toe-instructions" rows="2" placeholder="e.g. Attempt all questions. No switching tabs."></textarea></div>
      <div style="grid-column:1/-1;">
        <div style="border:2px dashed var(--border);border-radius:var(--radius);padding:14px;background:var(--bg);">
          <div style="font-size:13px;font-weight:600;margin-bottom:6px;">📎 Attach exam paper (optional)</div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">Upload a PDF or Word document for students to reference during the exam</div>
          <input type="file" id="toe-file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            style="display:none;" onchange="previewExamFile(this)"/>
          <button class="btn" onclick="document.getElementById('toe-file').click()">📂 Choose PDF or Word file</button>
          <div id="toe-file-preview" style="margin-top:10px;display:none;padding:10px;background:white;border-radius:8px;border:1px solid var(--border);font-size:12px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-size:20px;">📄</span>
              <div style="flex:1;">
                <div id="toe-file-name" style="font-weight:600;color:var(--primary);"></div>
                <div id="toe-file-size" style="color:var(--muted);font-size:11px;"></div>
              </div>
              <button class="btn btn-sm" onclick="clearExamFile()" style="background:var(--red-lt);color:var(--red-dk);">✕ Remove</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <button class="btn btn-primary" onclick="teacherCreateExam()">📤 Publish exam</button>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">My active exams</div><span class="badge b-green">${active.length}</span></div>
    ${active.length ? `<table><tr><th>Title</th><th>Subject</th><th>Form</th><th>Time left</th><th></th></tr>
      ${active.map(e=>`<tr>
        <td style="font-weight:500;">${e.title}${e.attachedFile?` <span class="badge b-blue" style="font-size:10px;">📎 ${e.attachedFile}</span>`:''}</td>
        <td><span class="badge b-blue">${e.subject}</span></td>
        <td>${e.form}</td>
        <td><span class="badge b-amber">${OnlineExams.timeLeft(e)}</span></td>
        <td><button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);" onclick="adminCloseOnlineExam('${e.id}')">Close</button></td>
      </tr>`).join('')}
    </table>` : '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No active exams. Create one above.</p>'}
  </div>`;
};

// ── TEACHER CLASS RESULTS ──────────────────────────────────────────────
views['t-class-results'] = () => {
  // Teachers see results for their assigned classes
  const myClasses = (currentUser?.classes||'3A,3B').split(',').map(c=>c.trim()).filter(Boolean);
  window._classResultsId = window._classResultsId || myClasses[0] || '3A';
  // Reuse the admin class results view
  return views['a-class-results']();
};

// ── 1. AI EARLY WARNING & ANALYTICS ─────────────────────────────────────
views['a-ai'] = () => {
  const warnings = AI.getSchoolWarnings();
  const high  = warnings.filter(w => w.level === 'High');
  const med   = warnings.filter(w => w.level === 'Medium');
  const kpis  = Analytics.getKPIs();
  const subj  = Analytics.getSubjectAnalysis();
  const gen   = Analytics.getGenderAnalysis();
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">🤖 AI Intelligence & Analytics</div>
        <div class="page-sub">Early warning · Performance prediction · Data insights</div></div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-primary btn-sm" onclick="Analytics.exportStudentsCSV()">📥 Export Students CSV</button>
      </div>
    </div>
  </div>
  <!-- KPI Cards -->
  <div class="metric-grid" style="margin-bottom:20px;">
    <div class="metric-card"><div class="metric-label">School Mean Score</div><div class="metric-value">${kpis.meanScore}</div><div class="metric-delta up">Grade ${kpis.grade}</div></div>
    <div class="metric-card"><div class="metric-label">Pass Rate</div><div class="metric-value">${kpis.passRate}%</div><div class="metric-delta up">${kpis.totalStudents} students</div></div>
    <div class="metric-card"><div class="metric-label">Mean Attendance</div><div class="metric-value">${kpis.meanAttendance}%</div></div>
    <div class="metric-card"><div class="metric-label">At-Risk Students</div><div class="metric-value" style="color:var(--red);">${high.length}</div><div class="metric-delta dn">High priority</div></div>
  </div>

  <div class="two-col" style="margin-bottom:20px;">
    <!-- Early Warning -->
    <div class="card">
      <div class="card-hdr" style="background:var(--red-lt);border-radius:var(--radius) var(--radius) 0 0;margin:-16px -16px 14px;padding:12px 16px;">
        <div class="card-title" style="color:var(--red-dk);">🚨 Early Warning System</div>
        <span class="badge b-red">${high.length} high risk</span>
      </div>
      ${high.slice(0,6).map(w=>`
        <div style="border:1px solid var(--red-lt);border-radius:8px;padding:10px 12px;margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <div style="font-weight:500;font-size:13px;">${w.name}</div>
            <div style="display:flex;gap:6px;">
              <span class="badge b-red">Risk: ${w.riskScore}%</span>
              <span class="badge b-blue">Form ${w.form}</span>
            </div>
          </div>
          <div style="font-size:11px;color:var(--muted);">
            Attendance: ${w.attendance}% · Avg Score: ${w.avgScore}%
            ${w.failingSubjects.length ? ` · Failing: ${w.failingSubjects.join(', ')}` : ''}
          </div>
          <div style="display:flex;gap:6px;margin-top:6px;">
            <button class="btn btn-sm" style="font-size:10px;background:var(--red-lt);color:var(--red-dk);border:none;" onclick="openStudentModal('${w.studentId}')">Manage</button>
            <button class="btn btn-sm" style="font-size:10px;" onclick="showAIDetail('${w.studentId}')">AI Report</button>
          </div>
        </div>`).join('')||'<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No high-risk students 🎉</p>'}
      ${med.length ? `<div style="font-size:12px;color:var(--amber-dk);margin-top:8px;">+ ${med.length} medium-risk students</div>` : ''}
    </div>

    <!-- Subject Performance -->
    <div class="card">
      <div class="card-hdr"><div class="card-title">📊 Subject Analysis</div></div>
      ${subj.map(s=>`<div class="prog-row">
        <div style="width:160px;flex-shrink:0;font-size:12px;font-weight:500;">${s.subject}</div>
        <div class="prog-track"><div class="prog-fill" style="width:${s.schoolMean}%;background:${s.schoolMean>=80?'var(--green)':s.schoolMean>=70?'var(--blue)':'var(--amber)'};"></div></div>
        <div class="prog-val">${s.schoolMean}%</div>
        <span class="badge ${s.schoolMean>=80?'b-green':s.schoolMean>=70?'b-blue':'b-amber'}" style="min-width:28px;text-align:center;font-size:10px;">${s.grade}</span>
      </div>`).join('')}
    </div>
  </div>

  <!-- Gender Analysis -->
  <div class="card" style="margin-bottom:20px;">
    <div class="card-hdr"><div class="card-title">⚤ Gender Performance Analysis</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
      ${[['Male','M','var(--blue-lt)','var(--blue-dk)',gen.male],['Female','F','var(--purple-lt)','#993556',gen.female]].map(([label,,bg,tc,data])=>`
        <div style="background:${bg};border-radius:var(--radius);padding:16px;">
          <div style="font-size:15px;font-weight:600;color:${tc};margin-bottom:12px;">${label} Students (${data.count})</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            ${[['Avg. GPA',data.avgGPA],['Avg. Attend.',data.avgAttend+'%']].map(([l,v])=>`<div style="background:white;border-radius:6px;padding:8px;text-align:center;"><div style="font-size:18px;font-weight:300;color:${tc};">${v}</div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div></div>`).join('')}
          </div>
        </div>`).join('')}
    </div>
  </div>

  <!-- Report Builder -->
  <div class="card" style="margin-bottom:20px;">
    <div class="card-hdr"><div class="card-title">🧩 Custom Report Builder</div></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px;">
      <div><label class="fi-label">Class</label><select class="fi" id="rpt-class"><option value="">All classes</option>${DB.classes.map(c=>`<option value="${c.id}">Form ${c.id}</option>`).join('')}</select></div>
      <div><label class="fi-label">Subject</label><select class="fi" id="rpt-subj"><option value="">All subjects</option>${CORE_SUBJECTS.map(s=>`<option value="${s}">${s}</option>`).join('')}</select></div>
      <div><label class="fi-label">Gender</label><select class="fi" id="rpt-gender"><option value="">All</option><option value="Male">Male</option><option value="Female">Female</option></select></div>
      <div><label class="fi-label">Status</label><select class="fi" id="rpt-status"><option value="">All</option><option value="Active">Active</option><option value="At risk">At risk</option></select></div>
    </div>
    <div style="display:flex;gap:8px;">
      <button class="btn btn-primary" onclick="runCustomReport()">Generate report</button>
      <button class="btn" onclick="Analytics.exportStudentsCSV()">📥 Export students CSV</button>
      <button class="btn" onclick="Analytics.exportGradesCSV(document.getElementById('rpt-class')?.value||'3B')">📥 Export grades CSV</button>
    </div>
    <div id="report-output" style="margin-top:16px;"></div>
  </div>

  <!-- All warnings table -->
  <div class="card">
    <div class="card-hdr"><div class="card-title">Full risk register</div><span class="badge b-amber">${warnings.filter(w=>w.level!=='Low').length} students need attention</span></div>
    <table><tr><th>Student</th><th>Form</th><th>Risk Level</th><th>Risk Score</th><th>Attendance</th><th>Avg. Score</th><th>Failing</th><th></th></tr>
      ${warnings.filter(w=>w.level!=='Low').map(w=>`<tr>
        <td style="font-weight:500;">${w.name}</td><td>Form ${w.form}</td>
        <td><span class="badge ${w.level==='High'?'b-red':'b-amber'}">${w.level}</span></td>
        <td><div style="display:flex;align-items:center;gap:6px;"><div style="flex:1;height:6px;background:var(--gray-lt);border-radius:3px;overflow:hidden;max-width:60px;"><div style="width:${w.riskScore}%;height:100%;background:${w.level==='High'?'var(--red)':'var(--amber)'};border-radius:3px;"></div></div><span style="font-size:12px;">${w.riskScore}%</span></div></td>
        <td><span class="badge ${w.attendance<75?'b-red':'b-amber'}">${w.attendance}%</span></td>
        <td><span class="badge ${w.avgScore>=60?'b-blue':'b-amber'}">${w.avgScore}%</span></td>
        <td style="font-size:11px;color:var(--muted);">${w.failingSubjects.slice(0,2).join(', ')||'—'}</td>
        <td><button class="btn btn-sm" onclick="showAIDetail('${w.studentId}')">AI Report</button></td>
      </tr>`).join('')||'<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:16px;">All students are performing well 🎉</td></tr>'}
    </table>
  </div>`;
};

// ── AI STUDENT DETAIL MODAL ───────────────────────────────────────────
function showAIDetail(studentId) {
  const w = AI.earlyWarningScore(studentId);
  const trend = AI.getTrend(studentId);
  const pred  = AI.predictEndOfYear(studentId);
  if (!w) return;
  document.getElementById('modal-overlay').style.display = 'flex';
  document.getElementById('modal-body').innerHTML = `
    <div style="margin-bottom:16px;"><div style="font-size:20px;font-weight:600;">${w.name} — AI Report</div>
      <div style="font-size:12px;color:var(--muted);">Form ${w.form} · Generated ${new Date().toLocaleString()}</div></div>
    <!-- Risk -->
    <div style="background:${w.level==='High'?'var(--red-lt)':w.level==='Medium'?'var(--amber-lt)':'var(--green-lt)'};border-radius:8px;padding:12px;margin-bottom:16px;">
      <div style="font-size:13px;font-weight:600;color:${w.level==='High'?'var(--red-dk)':w.level==='Medium'?'var(--amber-dk)':'var(--green-dk)'};">
        Risk Level: ${w.level} (${w.riskScore}/100)
      </div>
      <div style="font-size:12px;color:var(--muted);margin-top:4px;">Attendance: ${w.attendance}% · Mean Score: ${w.avgScore}%</div>
    </div>
    <!-- Prediction -->
    ${pred ? `<div style="background:var(--blue-lt);border-radius:8px;padding:12px;margin-bottom:16px;">
      <div style="font-size:13px;font-weight:600;color:var(--blue-dk);">🎯 End-of-year prediction</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px;">
        ${[['Current Mean',pred.currentMean+'%'],['Predicted',pred.predicted+'%'],['Pred. Grade',pred.predictedGrade]].map(([l,v])=>`<div style="background:white;border-radius:6px;padding:8px;text-align:center;"><div style="font-size:16px;font-weight:300;">${v}</div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div></div>`).join('')}
      </div>
      <div style="font-size:12px;margin-top:8px;">${pred.message}</div>
    </div>` : ''}
    <!-- Trend -->
    ${trend ? `<div style="margin-bottom:16px;">
      <div style="font-size:13px;font-weight:600;margin-bottom:8px;">📈 Performance trend (${trend.trajectory})</div>
      <div style="display:flex;gap:4px;align-items:flex-end;height:60px;">
        ${trend.trend.map(t=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;">
          <div style="width:100%;background:${t.mean>=70?'var(--blue)':t.mean>=60?'var(--amber)':'var(--red)'};border-radius:3px 3px 0 0;" title="${t.term}: ${t.mean}%" style="height:${Math.max(8,t.mean*0.5)}px;"></div>
          <div style="font-size:9px;color:var(--hint);text-align:center;">${t.term.split(' ').slice(-2).join(' ')}</div>
          <div style="font-size:10px;font-weight:500;">${t.mean}%</div>
        </div>`).join('')}
      </div>
    </div>` : ''}
    <!-- Study recommendations -->
    ${w.recommendations.length ? `<div>
      <div style="font-size:13px;font-weight:600;margin-bottom:10px;">📚 AI Study Recommendations</div>
      ${w.recommendations.map(r=>`<div style="border:1px solid ${r.priority==='High'?'var(--red-lt)':'var(--amber-lt)'};border-radius:8px;padding:10px 12px;margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <div style="font-size:13px;font-weight:500;">${r.subject} — ${r.score}%</div>
          <span class="badge ${r.priority==='High'?'b-red':'b-amber'}">${r.priority}</span>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:6px;">${r.tip}</div>
        <div style="font-size:11px;color:var(--blue-dk);">📖 Resources: ${r.resources.join(' · ')}</div>
      </div>`).join('')}
    </div>` : '<div style="color:var(--green-dk);font-size:13px;">✅ No urgent interventions needed</div>'}`;
}

function runCustomReport() {
  const config = {
    classId:       document.getElementById('rpt-class')?.value||'',
    subjectFilter: document.getElementById('rpt-subj')?.value||'',
    genderFilter:  document.getElementById('rpt-gender')?.value||'',
    statusFilter:  document.getElementById('rpt-status')?.value||'',
  };
  const report = Analytics.buildReport(config);
  document.getElementById('report-output').innerHTML = `
    <div style="background:var(--bg);border-radius:var(--radius);padding:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="font-size:13px;font-weight:600;">Report: ${report.data.length} students · Mean: ${report.summary.mean}% · Pass rate: ${Math.round(report.summary.passing/report.data.length*100)}%</div>
        <span style="font-size:11px;color:var(--hint);">Generated ${report.generatedAt}</span>
      </div>
      <table><tr><th>Name</th><th>Form</th><th>Mean Score</th><th>Grade</th><th>GPA</th><th>Attendance</th><th>Status</th></tr>
        ${report.data.map(s=>`<tr><td style="font-weight:500;">${s.name}</td><td>${s.form}</td><td>${s.meanScore}%</td><td><span class="badge ${gc(s.meanGrade)}">${s.meanGrade}</span></td><td>${s.gpa}</td><td>${s.attend}%</td><td>${sb(s.status)}</td></tr>`).join('')}
      </table>
    </div>`;
}

// ── 2. E-LEARNING / LMS ──────────────────────────────────────────────────
views['s-lms'] = () => {
  const s = DB.students.find(x => x.id === currentUser?.id) || { form: '3' };
  const myLessons = LMS.lessons.filter(l => l.form === s.form[0]);
  const myAssignments = LMS.assignments.filter(a => a.form === s.form[0]);
  const submissions = LMS.getSubmissions(currentUser?.id || 'SA/001');
  const myResults   = LMS.getStudentResults(currentUser?.id || 'SA/001');
  return `<div class="page-header"><div class="page-title">📚 E-Learning Centre</div><div class="page-sub">Lessons · Quizzes · Assignments · Discussion</div></div>
  <div class="metric-grid" style="margin-bottom:20px;">
    <div class="metric-card"><div class="metric-label">Video lessons</div><div class="metric-value">${myLessons.filter(l=>l.type==='video').length}</div></div>
    <div class="metric-card"><div class="metric-label">Assignments</div><div class="metric-value">${myAssignments.length}</div><div class="metric-delta ${submissions.length<myAssignments.length?'dn':'up'}">${submissions.length} submitted</div></div>
    <div class="metric-card"><div class="metric-label">Quizzes taken</div><div class="metric-value">${myResults.length}</div></div>
    <div class="metric-card"><div class="metric-label">Forum posts</div><div class="metric-value">${LMS.forums.length}</div></div>
  </div>
  <!-- Tabs -->
  <div style="display:flex;gap:6px;margin-bottom:20px;border-bottom:1.5px solid var(--border);padding-bottom:-1px;">
    ${[['lessons','📹 Lessons'],['quizzes','🧠 Quizzes'],['assignments','📝 Assignments'],['forums','💬 Forums']].map(([id,l],i)=>`
      <button class="btn lms-tab${i===0?' btn-primary':''}" id="lmstab-${id}" onclick="switchLMSTab('${id}')" style="border-radius:var(--radius) var(--radius) 0 0;${i===0?'':'background:var(--bg);'}">${l}</button>`).join('')}
  </div>
  <div id="lms-content">${renderLMSLessons(myLessons)}</div>`;
};

function switchLMSTab(tab) {
  document.querySelectorAll('.lms-tab').forEach(t=>{t.classList.remove('btn-primary');t.style.background='var(--bg)';});
  const el=document.getElementById('lmstab-'+tab); if(el){el.classList.add('btn-primary');el.style.background='';}
  const s=DB.students.find(x=>x.id===currentUser?.id)||{form:'3'};
  const myLessons=LMS.lessons.filter(l=>l.form===s.form[0]);
  const myAssignments=LMS.assignments.filter(a=>a.form===s.form[0]);
  const content=document.getElementById('lms-content');
  if(tab==='lessons') content.innerHTML=renderLMSLessons(myLessons);
  else if(tab==='quizzes') content.innerHTML=renderLMSQuizzes();
  else if(tab==='assignments') content.innerHTML=renderLMSAssignments(myAssignments);
  else if(tab==='forums') content.innerHTML=renderLMSForums();
}

function renderLMSLessons(lessons) {
  return `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:16px;">
    ${lessons.map(l=>`<div class="card">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:10px;">
        <div><div style="font-size:14px;font-weight:600;">${l.title}</div>
          <div style="font-size:11px;color:var(--muted);">${l.subject} · ${l.teacher} · ${l.date}</div></div>
        <span class="badge ${l.type==='video'?'b-blue':'b-green'}">${l.type==='video'?'📹 Video':'📄 Notes'}</span>
      </div>
      ${l.type==='video'&&l.url?`<div style="background:#000;border-radius:8px;overflow:hidden;margin-bottom:10px;position:relative;padding-top:56.25%;">
        <iframe src="${l.url}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen></iframe>
      </div>`:l.type==='notes'?`<div style="background:var(--bg);border-radius:8px;padding:10px;margin-bottom:10px;font-size:12px;color:var(--muted);">📄 Notes document available for download</div>`:''}
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--hint);">
        <span>⏱ ${l.duration} · 👁 ${l.views} views · 📥 ${l.downloads}</span>
        <button class="btn btn-sm" onclick="toast('Downloaded: ${l.title} ✓')">📥 Download</button>
      </div>
    </div>`).join('')||'<p style="color:var(--muted);padding:20px;text-align:center;">No lessons available yet</p>'}
  </div>`;
}

function renderLMSQuizzes() {
  const subjects = Object.keys(LMS.quizBanks);
  const results  = LMS.getStudentResults(currentUser?.id||'SA/001');
  return `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:16px;">
    ${subjects.map(subj=>{
      const lastResult=results.find(r=>r.subject===subj);
      return`<div class="card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
          <div><div style="font-size:14px;font-weight:600;">${subj} Quiz</div>
            <div style="font-size:11px;color:var(--muted);">${LMS.quizBanks[subj].length} questions · Randomized · Time-limited</div></div>
          <span class="badge b-purple">Auto-graded</span>
        </div>
        ${lastResult?`<div style="background:var(--green-lt);border-radius:6px;padding:8px 10px;margin-bottom:10px;font-size:12px;">
          Last attempt: <strong>${lastResult.pct}% (${lastResult.grade})</strong> · ${lastResult.correct}/${lastResult.total} correct · ${lastResult.date}
        </div>`:''}
        <button class="btn btn-primary" style="width:100%;" onclick="startQuiz('${subj}')">
          ${lastResult?'🔄 Retake quiz':'▶ Start quiz'}
        </button>
      </div>`;}).join('')}
  </div>`;
}

function renderLMSAssignments(assignments) {
  const submissions=LMS.getSubmissions(currentUser?.id||'SA/001');
  return `<div style="display:flex;flex-direction:column;gap:14px;">
    ${assignments.map(a=>{
      const sub=submissions.find(s=>s.assignmentId===a.id);
      const overdue=new Date(a.dueDate)<new Date();
      return`<div class="card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
          <div><div style="font-size:14px;font-weight:600;">${a.title}</div>
            <div style="font-size:11px;color:var(--muted);">${a.subject} · ${a.teacher} · ${a.marks} marks</div></div>
          <div style="display:flex;gap:6px;">
            ${sub?'<span class="badge b-green">✓ Submitted</span>':overdue?'<span class="badge b-red">Overdue</span>':'<span class="badge b-amber">Pending</span>'}
          </div>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">${a.instructions}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="font-size:11px;color:${overdue?'var(--red-dk)':'var(--hint)'};">Due: ${a.dueDate} · ${a.submissions}/${a.totalStudents} submitted</div>
          ${sub?`<div style="font-size:11px;color:var(--green-dk);">Submitted ${sub.submittedAt}</div>`:
            `<button class="btn btn-primary btn-sm" onclick="submitAssignment('${a.id}','${a.subject}','${a.title}')">Submit work</button>`}
        </div>
      </div>`;}).join('')}
  </div>`;
}

function renderLMSForums() {
  return `<div style="margin-bottom:14px;">
    <button class="btn btn-primary" onclick="newForumPost()">✏️ Start new discussion</button>
  </div>
  <div style="display:flex;flex-direction:column;gap:12px;">
    ${LMS.forums.map(f=>`<div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
        <div><div style="font-size:14px;font-weight:600;">${f.pinned?'📌 ':''}${f.title}</div>
          <div style="font-size:11px;color:var(--muted);">${f.subject} · ${f.author} · ${f.date}</div></div>
        <span class="badge b-blue">${f.replies} replies</span>
      </div>
      <div style="font-size:13px;color:var(--text);margin-bottom:10px;">${f.body}</div>
      ${f.responses.slice(0,2).map(r=>`<div style="background:var(--bg);border-radius:6px;padding:8px 10px;margin-bottom:6px;border-left:3px solid ${r.role==='teacher'?'var(--blue)':'var(--gray-lt)'};">
        <div style="font-size:11px;font-weight:600;color:${r.role==='teacher'?'var(--blue-dk)':'var(--text)'};margin-bottom:3px;">${r.author} ${r.role==='teacher'?'👨‍🏫':''} · ${r.date}</div>
        <div style="font-size:12px;">${r.text}</div>
      </div>`).join('')}
      <button class="btn btn-sm" onclick="toast('Reply posted ✓')">💬 Reply</button>
    </div>`).join('')}
  </div>`;
}

function startQuizWithId(subject, questions, examId) { startQuiz(subject, questions, examId); }

function startQuiz(subject, questionsOverride, examId) {
  const questions = questionsOverride || LMS.quizBanks[subject];
  if (!questions) { toast('No questions available'); return; }
  const shuffled = Security.randomizeQuestions(questions.map(q=>({...q,exp:q.exp})));
  let currentQ = 0, answers = {}, timeLeft = 300; // 5 min
  const timerInterval = setInterval(() => {
    timeLeft--;
    const el = document.getElementById('quiz-timer');
    if (el) {
      el.textContent = Security.formatTime(timeLeft * 1000);
      if (timeLeft <= 60) el.style.color = 'var(--red)';
    }
    if (timeLeft <= 0) { clearInterval(timerInterval); finishQuiz(subject, shuffled, answers, examId); }
  }, 1000);

  document.getElementById('content').innerHTML = `
    <div style="max-width:640px;margin:0 auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <div class="page-title">${subject} Quiz</div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="background:var(--red-lt);border-radius:8px;padding:6px 14px;font-weight:600;font-size:16px;" id="quiz-timer">05:00</div>
          <button class="btn btn-sm" onclick="finishQuiz('${subject}',shuffled,answers,'${examId||''}')">Submit</button>
        </div>
      </div>
      <div id="quiz-warning-banner" style="display:none;background:var(--amber-lt);border-radius:8px;padding:10px;margin-bottom:14px;font-size:13px;color:var(--amber-dk);"></div>
      <div id="quiz-body"></div>
    </div>`;

  function renderQuestion() {
    const q = shuffled[currentQ];
    const progressPct = ((currentQ)/shuffled.length*100).toFixed(0);
    document.getElementById('quiz-body').innerHTML = `
      <div style="background:var(--bg);border-radius:4px;height:6px;margin-bottom:16px;overflow:hidden;">
        <div style="width:${progressPct}%;height:100%;background:var(--blue);border-radius:4px;transition:width 0.3s;"></div>
      </div>
      <div style="font-size:11px;color:var(--hint);margin-bottom:8px;">Question ${currentQ+1} of ${shuffled.length}</div>
      <div style="font-size:15px;font-weight:500;margin-bottom:18px;">${q.q}</div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:20px;">
        ${q.opts.map((opt,i)=>`<button class="btn" id="opt-${i}" onclick="selectOpt(${i})"
          style="text-align:left;padding:12px 14px;font-size:13px;border-radius:8px;${answers[currentQ]===i?'background:var(--blue);color:white;border-color:var(--blue);':''}">${String.fromCharCode(65+i)}. ${opt}</button>`).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;">
        <button class="btn" onclick="prevQ()" ${currentQ===0?'disabled':''}>← Previous</button>
        <button class="btn btn-primary" onclick="nextQ()">${currentQ===shuffled.length-1?'Finish ✓':'Next →'}</button>
      </div>`;
  }

  window.selectOpt = (i) => { answers[currentQ] = i; renderQuestion(); };
  window.nextQ = () => { if (currentQ < shuffled.length - 1) { currentQ++; renderQuestion(); } else { clearInterval(timerInterval); finishQuiz(subject, shuffled, answers, examId); } };
  window.prevQ = () => { if (currentQ > 0) { currentQ--; renderQuestion(); } };
  renderQuestion();
}

function finishQuiz(subject, questions, answers, examId) {
  const answerArray = questions.map((_, i) => {
    const given = answers[i];
    return given !== undefined ? questions[i].opts[given] : '';
  });
  const answerKey = questions.map(q => ({ question: q.q, correct: q.opts[q.ans], explanation: q.exp || '' }));
  const result = AI.gradeQuiz(answerArray, answerKey);
  result.subject = subject;
  if (examId) result.examId = examId;
  LMS.saveQuizResult(currentUser?.id || 'SA/001', result);
  document.getElementById('content').innerHTML = `
    <div style="max-width:600px;margin:0 auto;">
      <div style="text-align:center;padding:30px;background:${result.pct>=70?'var(--green-lt)':result.pct>=50?'var(--amber-lt)':'var(--red-lt)'};border-radius:var(--radius-lg);margin-bottom:24px;">
        <div style="font-size:48px;margin-bottom:8px;">${result.pct>=70?'🎉':result.pct>=50?'👍':'📚'}</div>
        <div style="font-size:28px;font-weight:600;">${result.pct}%</div>
        <div style="font-size:18px;font-weight:500;margin-top:4px;">Grade: ${result.grade}</div>
        <div style="font-size:14px;color:var(--muted);margin-top:6px;">${result.correct} / ${result.total} correct · ${subject}</div>
      </div>
      <div class="card" style="margin-bottom:18px;">
        <div class="card-hdr"><div class="card-title">Answer review</div></div>
        ${result.results.map((r,i)=>`<div style="padding:10px 0;border-bottom:1px solid var(--border);">
          <div style="display:flex;gap:8px;margin-bottom:4px;">
            <span>${r.isCorrect?'✅':'❌'}</span>
            <div style="font-size:13px;font-weight:500;">${r.question}</div>
          </div>
          ${!r.isCorrect?`<div style="font-size:12px;color:var(--green-dk);margin-left:20px;">Correct: ${r.correct}</div>`:''}
          <div style="font-size:11px;color:var(--muted);margin-left:20px;">${r.explanation}</div>
        </div>`).join('')}
      </div>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button class="btn btn-primary" onclick="loadView('s-lms')">Back to LMS</button>
        <button class="btn" onclick="startQuiz('${subject}')">Retake quiz</button>
      </div>
    </div>`;
}

function submitAssignment(assignmentId, subject, title) {
  document.getElementById('modal-overlay').style.display = 'flex';
  document.getElementById('modal-body').innerHTML = `
    <div style="margin-bottom:16px;"><div style="font-size:18px;font-weight:600;">Submit: ${title}</div><div style="font-size:12px;color:var(--muted);">${subject}</div></div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">Your answer / response</label><textarea class="fi" id="sub-text" rows="5" placeholder="Type your answer, paste your work, or describe what you're attaching..."></textarea></div>
      <div style="background:var(--bg);border-radius:var(--radius);padding:12px;border:1.5px dashed var(--border);text-align:center;font-size:13px;color:var(--muted);">📎 File attachment (PDF, Photo) — tap to attach<br/><span style="font-size:11px;">Max 5MB per file</span></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="confirmSubmission('${assignmentId}','${subject}','${title}')">Submit assignment</button>
      </div>
    </div>`;
}

function confirmSubmission(assignmentId, subject, title) {
  const text = document.getElementById('sub-text')?.value.trim();
  if (!text) { toast('Please write your answer or attach a file'); return; }
  LMS.saveSubmission(currentUser?.id || 'SA/001', assignmentId, { subject, title, text });
  toast('Assignment submitted ✓');
  closeModal();
  loadView('s-lms');
}

function newForumPost() { toast('Forum post feature — type your question and click Post'); }

// ── 3. EXAM INTEGRITY / ONLINE EXAMS ────────────────────────────────────

// Online Exam helpers — exams expire 7 days after creation
const OnlineExams = {
  _key: 'sa_online_exams',
  getAll() { try { return JSON.parse(localStorage.getItem(this._key)||'[]'); } catch { return []; } },
  save(exams) { try { localStorage.setItem(this._key, JSON.stringify(exams)); } catch {} },
  getActive() {
    const now = Date.now();
    const active = this.getAll().filter(e => !e.closed && (now - e.createdAt) < 7*24*60*60*1000);
    // auto-close expired ones
    const all = this.getAll().map(e => {
      if (!e.closed && (now - e.createdAt) >= 7*24*60*60*1000) return {...e, closed:true, closedReason:'Expired after 1 week'};
      return e;
    });
    this.save(all);
    return active;
  },
  add(exam) {
    const all = this.getAll();
    all.unshift({...exam, id:'OE/'+Date.now(), createdAt:Date.now(), closed:false});
    this.save(all); return all[0];
  },
  close(id) {
    const all = this.getAll().map(e => e.id===id ? {...e, closed:true, closedReason:'Closed by admin'} : e);
    this.save(all);
  },
  timeLeft(exam) {
    const ms = (exam.createdAt + 7*24*60*60*1000) - Date.now();
    if (ms <= 0) return 'Expired';
    const d = Math.floor(ms/86400000), h = Math.floor((ms%86400000)/3600000);
    return d > 0 ? `${d}d ${h}h left` : `${h}h left`;
  },
};

views['s-exams-online'] = () => {
  const active = OnlineExams.getActive();
  const results = LMS.getStudentResults(currentUser?.id||'SA/001');
  return `
  <div class="page-header"><div class="page-title">🧪 Online Exam Centre</div><div class="page-sub">Secure · Timed · Auto-graded · Exams close after 1 week</div></div>
  <div class="card" style="margin-bottom:18px;background:var(--amber-lt);border-color:var(--amber);">
    <div style="display:flex;align-items:center;gap:10px;">
      <span style="font-size:20px;">🔒</span>
      <div><div style="font-size:13px;font-weight:600;color:var(--amber-dk);">Exam integrity rules</div>
        <div style="font-size:12px;color:var(--amber-dk);">• Tab switching is monitored and recorded &nbsp;•&nbsp; Right-click is disabled &nbsp;•&nbsp; 3 warnings = auto-submit &nbsp;•&nbsp; Exams automatically close and disappear after 1 week</div>
      </div>
    </div>
  </div>
  <div id="exam-warning-banner" style="display:none;background:var(--red-lt);border-radius:8px;padding:10px;margin-bottom:14px;font-size:13px;color:var(--red-dk);font-weight:500;"></div>
  ${active.length === 0 ? `<div class="card" style="text-align:center;padding:40px 20px;color:var(--muted);">
    <div style="font-size:40px;margin-bottom:12px;">📭</div>
    <div style="font-size:15px;font-weight:500;margin-bottom:6px;">No active exams right now</div>
    <div style="font-size:13px;">Your teacher or admin will post exams here. They will appear for 1 week then close automatically.</div>
  </div>` : `
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:16px;">
    ${active.map(exam => {
      const lastResult = results.find(r => r.examId === exam.id);
      const tl = OnlineExams.timeLeft(exam);
      const urgent = tl.includes('h left') && !tl.includes('d');
      return `<div class="card" style="border-left:3px solid var(--blue);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
          <div><div style="font-size:14px;font-weight:600;">${exam.subject} — ${exam.title}</div>
            <div style="font-size:11px;color:var(--muted);">${exam.questions} questions · ${exam.duration} min · ${exam.form||'All forms'}</div></div>
          <span class="badge ${urgent?'b-red':'b-amber'}" style="font-size:10px;white-space:nowrap;">${tl}</span>
        </div>
        ${lastResult?`<div style="background:var(--green-lt);border-radius:6px;padding:7px 10px;margin-bottom:10px;font-size:12px;">
          Last attempt: <strong>${lastResult.pct}% (${lastResult.grade})</strong> · ${lastResult.correct}/${lastResult.total} · ${lastResult.date}</div>`:''}
        <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">${exam.instructions||'Answer all questions. No switching tabs.'}</div>
        <button class="btn btn-primary" style="width:100%;" onclick="confirmStartOnlineExam('${exam.id}','${exam.subject}','${exam.title}')">
          ${lastResult?'🔄 Retake exam':'▶ Start exam'}
        </button>
      </div>`;
    }).join('')}
  </div>`}`;
};

function confirmStartOnlineExam(examId, subject, title) {
  const exam = OnlineExams.getActive().find(e => e.id === examId);
  if (!exam) { toast('This exam is no longer available'); loadView('s-exams-online'); return; }
  document.getElementById('modal-overlay').style.display = 'flex';
  document.getElementById('modal-body').innerHTML = `
    <div style="text-align:center;padding:10px 0 20px;">
      <div style="font-size:32px;margin-bottom:12px;">🔒</div>
      <div style="font-size:18px;font-weight:600;margin-bottom:8px;">Start ${subject} — ${title}?</div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:20px;">
        ${exam.questions} questions · ${exam.duration} minute limit · Auto-graded<br/>
        Tab switching will be detected and logged.
      </div>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="closeModal();startOnlineExam('${examId}','${subject}')">I agree — Start exam</button>
      </div>
    </div>`;
}

function startOnlineExam(examId, subject) {
  const bank = LMS.quizBanks[subject] || LMS.quizBanks['Mathematics'];
  startQuizWithId(subject, bank, examId);
}

function confirmStartExam(subject) {
  document.getElementById('modal-overlay').style.display = 'flex';
  document.getElementById('modal-body').innerHTML = `
    <div style="text-align:center;padding:10px 0 20px;">
      <div style="font-size:32px;margin-bottom:12px;">🔒</div>
      <div style="font-size:18px;font-weight:600;margin-bottom:8px;">Start ${subject} Quiz?</div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:20px;">
        ${LMS.quizBanks[subject]?.length} questions · 5 minute limit · Auto-graded<br/>
        Tab switching will be detected and logged.
      </div>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="closeModal();startQuiz('${subject}')">I agree — Start exam</button>
      </div>
    </div>`;
}

// ── 4. DOCUMENT MANAGEMENT ───────────────────────────────────────────────
views['s-docs'] = () => {
  const sid = currentUser?.id || 'SA/001';
  const docs = DocManager.getStudentDocs(sid);
  return `<div class="page-header"><div class="page-title">🗂️ My Documents</div><div class="page-sub">Certificates · Transcripts · IDs · Reports</div></div>
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-bottom:20px;">
    ${docs.map(doc=>`<div class="card" style="display:flex;align-items:center;gap:14px;">
      <div style="width:48px;height:48px;border-radius:10px;background:${doc.type==='Certificate'?'var(--green-lt)':doc.type==='Transcript'?'var(--blue-lt)':doc.type==='Report'?'var(--purple-lt)':'var(--gray-lt)'};display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;">
        ${doc.type==='Certificate'?'🏆':doc.type==='Transcript'?'📋':doc.type==='Report'?'📊':doc.type==='ID'?'🪪':'📄'}
      </div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${doc.title}</div>
        <div style="font-size:11px;color:var(--muted);">${doc.type} · Issued ${doc.issued} · ${doc.size}</div>
        ${doc.secure?'<span style="font-size:10px;color:var(--green-dk);">🔒 Secure document</span>':''}
      </div>
      <button class="btn btn-sm" onclick="DocManager.download('${doc.id}','${sid}')">📥</button>
    </div>`).join('')||'<div class="card"><p style="color:var(--muted);text-align:center;padding:20px;">No documents uploaded yet</p></div>'}
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">Request a document</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:480px;">
      <div><label class="fi-label">Document type</label><select class="fi"><option>School leaving certificate</option><option>Academic transcript</option><option>Recommendation letter</option><option>Transfer letter</option><option>Good conduct certificate</option></select></div>
      <div><label class="fi-label">Reason for request</label><input class="fi" placeholder="e.g. University application"/></div>
    </div>
    <button class="btn btn-primary" style="margin-top:12px;" onclick="toast('Document request submitted. Ready in 2–3 business days ✓')">Submit request</button>
  </div>`;
};

// ── 5. LIVE CHAT ─────────────────────────────────────────────────────────
views['s-chat'] = () => {
  const teachers = DB.teachers.filter(t => t.status === 'Active').slice(0, 8);
  return `<div class="page-header"><div class="page-title">💬 Live Chat</div><div class="page-sub">Real-time messaging with teachers and school</div></div>
  <div class="two-col" style="align-items:stretch;">
    <div class="card" style="padding:0;">
      <div style="padding:12px 16px;border-bottom:1px solid var(--border);font-size:13px;font-weight:600;">Contacts</div>
      <div style="padding:8px;">
        <input class="fi" placeholder="Search contacts..." style="margin-bottom:8px;font-size:12px;"/>
        ${teachers.map(t=>`<div class="msg-item" onclick="openChat('${t.id}','${t.name}')" style="cursor:pointer;">
          <div class="msg-avatar" style="background:var(--blue-lt);color:var(--blue-dk);font-size:11px;font-weight:600;flex-shrink:0;">${t.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
          <div style="flex:1;min-width:0;"><div class="msg-name">${t.name}</div>
            <div class="msg-preview">${t.subject||t.dept}</div></div>
          <div style="width:8px;height:8px;background:var(--green);border-radius:50%;"></div>
        </div>`).join('')}
        <div class="msg-item" style="cursor:pointer;" onclick="openChat('admin','School Admin')">
          <div class="msg-avatar" style="background:var(--amber-lt);color:var(--amber-dk);font-size:11px;font-weight:600;">AD</div>
          <div style="flex:1;"><div class="msg-name">School Admin</div><div class="msg-preview">General enquiries</div></div>
        </div>
      </div>
    </div>
    <div class="card" style="display:flex;flex-direction:column;" id="chat-panel">
      <div style="flex:1;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:13px;">
        👈 Select a contact to start chatting
      </div>
    </div>
  </div>`;
};

function openChat(teacherId, teacherName) {
  const panel = document.getElementById('chat-panel');
  const key   = `sa_chat_${currentUser?.id}_${teacherId}`;
  let messages = JSON.parse(localStorage.getItem(key) || '[]');
  const renderMessages = () => messages.map(m=>`
    <div style="display:flex;flex-direction:${m.from==='me'?'row-reverse':'row'};gap:8px;margin-bottom:10px;align-items:flex-end;">
      ${m.from!=='me'?`<div style="width:28px;height:28px;border-radius:50%;background:var(--blue-lt);color:var(--blue-dk);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;flex-shrink:0;">${teacherName.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>`:''}
      <div style="max-width:70%;background:${m.from==='me'?'var(--blue)':'var(--bg)'};color:${m.from==='me'?'white':'var(--text)'};border-radius:12px;padding:8px 12px;font-size:13px;">
        ${m.text}
        <div style="font-size:10px;opacity:.6;margin-top:2px;text-align:right;">${m.time}</div>
      </div>
    </div>`).join('') || '<div style="text-align:center;color:var(--muted);font-size:12px;padding:20px;">Start a conversation</div>';
  panel.innerHTML = `
    <div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px;">
      <div style="width:32px;height:32px;border-radius:50%;background:var(--blue-lt);color:var(--blue-dk);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;">${teacherName.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
      <div><div style="font-size:13px;font-weight:600;">${teacherName}</div><div style="font-size:11px;color:var(--green-dk);">● Online</div></div>
    </div>
    <div id="chat-msgs" style="flex:1;overflow-y:auto;padding:14px;">${renderMessages()}</div>
    <div style="padding:12px;border-top:1px solid var(--border);display:flex;gap:8px;">
      <input class="fi" id="chat-input" placeholder="Type a message..." style="flex:1;" onkeydown="if(event.key==='Enter')sendChatMsg('${teacherId}','${teacherName}','${key}')"/>
      <button class="btn btn-primary" onclick="sendChatMsg('${teacherId}','${teacherName}','${key}')">Send</button>
    </div>`;
  const el=document.getElementById('chat-msgs');if(el)el.scrollTop=el.scrollHeight;
  window._chatMessages = messages; window._chatKey = key;
}

function sendChatMsg(teacherId, teacherName, key) {
  const input=document.getElementById('chat-input');
  const text=input?.value.trim(); if(!text) return;
  const msgs=JSON.parse(localStorage.getItem(key)||'[]');
  msgs.push({from:'me',text,time:new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})});
  // Simulate teacher reply after 1.5s
  setTimeout(()=>{
    const replies=['Thank you for your message. I will get back to you shortly.','Great question! Let me check and respond.','I will address this in tomorrow\'s class.','Please check the LMS for resources on this topic.'];
    msgs.push({from:'them',text:replies[Math.floor(Math.random()*replies.length)],time:new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})});
    localStorage.setItem(key,JSON.stringify(msgs.slice(-100)));
    openChat(teacherId,teacherName);
  },1500);
  localStorage.setItem(key,JSON.stringify(msgs.slice(-100)));
  input.value=''; openChat(teacherId,teacherName);
}

// ── 6. 2FA SETTINGS ───────────────────────────────────────────────────────
views['profile-2fa'] = () => {
  const enabled = localStorage.getItem('sa_2fa_'+currentUser?.id) === 'true';
  return `<div class="page-header"><div class="page-title">🔐 Two-Factor Authentication</div></div>
  <div class="card" style="max-width:520px;">
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px;">
      <div style="font-size:36px;">🔐</div>
      <div><div style="font-size:16px;font-weight:600;">Two-Factor Authentication (2FA)</div>
        <div style="font-size:13px;color:var(--muted);">Adds an extra layer of security to your account via SMS OTP</div>
      </div>
      <span class="badge ${enabled?'b-green':'b-gray'}" style="margin-left:auto;">${enabled?'Enabled':'Disabled'}</span>
    </div>
    <div style="background:var(--bg);border-radius:8px;padding:14px;margin-bottom:18px;">
      <div style="font-size:13px;font-weight:500;margin-bottom:8px;">How it works:</div>
      <div style="font-size:12px;color:var(--muted);line-height:1.8;">
        1. Enter your password as usual<br/>
        2. An OTP is sent to your registered phone<br/>
        3. Enter the 6-digit OTP to complete login<br/>
        4. OTP expires in 5 minutes
      </div>
    </div>
    ${enabled?`
      <button class="btn" style="background:var(--red-lt);color:var(--red-dk);border-color:var(--red-lt);" onclick="toggle2FA(false)">Disable 2FA</button>
    `:`
      <div style="margin-bottom:14px;"><label class="fi-label">Phone for OTP</label><input class="fi" id="tfa-phone" placeholder="07XX XXX XXX" value="${currentUser?.phone||''}"/></div>
      <button class="btn btn-primary" onclick="enable2FA()">Enable 2FA</button>
    `}
    <div id="tfa-otp-area" style="display:none;margin-top:16px;">
      <label class="fi-label">Enter the 6-digit OTP sent to your phone</label>
      <input class="fi" id="tfa-otp-input" placeholder="______" maxlength="6" style="letter-spacing:8px;font-size:20px;text-align:center;"/>
      <button class="btn btn-primary" style="margin-top:10px;width:100%;" onclick="verify2FA()">Verify OTP</button>
    </div>
  </div>`;
};

function enable2FA() {
  const phone=document.getElementById('tfa-phone')?.value.trim();
  if(!phone){toast('Enter your phone number');return;}
  Security.sendOTP(currentUser.id,phone).then(res=>{
    document.getElementById('tfa-otp-area').style.display='block';
    if(res.demo) toast(`[Demo] Your OTP is: ${res.otp} (check browser console)`);
    else toast('OTP sent to '+phone);
  });
}

function verify2FA() {
  const otp=document.getElementById('tfa-otp-input')?.value.trim();
  const result=Security.verifyOTP(currentUser.id,otp);
  if(result.success){localStorage.setItem('sa_2fa_'+currentUser.id,'true');toast('2FA enabled ✓');loadView('profile-2fa');}
  else toast(result.error);
}

function toggle2FA(enabled) {
  localStorage.setItem('sa_2fa_'+currentUser.id,String(enabled));
  toast('2FA '+(enabled?'enabled':'disabled')+' ✓');loadView('profile-2fa');
}

// ── 7. SMART TIMETABLE GENERATOR ─────────────────────────────────────────
views['a-timetable-gen'] = () => `
  <div class="page-header"><div class="page-title">🧠 Smart Timetable Generator</div><div class="page-sub">Auto-assign subjects, teachers, rooms · No conflicts</div></div>
  <div class="card" style="margin-bottom:20px;">
    <div class="card-hdr"><div class="card-title">Generate timetable for a class</div></div>
    <div style="display:flex;gap:12px;align-items:flex-end;max-width:480px;">
      <div style="flex:1;"><label class="fi-label">Class</label><select class="fi" id="gen-class">${DB.classes.map(c=>`<option value="${c.id}">Form ${c.id}</option>`).join('')}</select></div>
      <button class="btn btn-primary" onclick="generateSmartTimetable()">🧠 Generate</button>
      <button class="btn" onclick="generateAllTimetables()">Generate all classes</button>
    </div>
  </div>
  <div id="gen-tt-output"><p style="color:var(--muted);text-align:center;padding:20px;font-size:13px;">Select a class and click Generate</p></div>`;

function generateSmartTimetable() {
  const classId = document.getElementById('gen-class')?.value;
  if (!classId) { toast('Select a class'); return; }
  const result = AI.generateTimetable(classId);
  const cc = DB.classes; const cls = cc.find(c => c.id === classId);
  if (cls) { cls.timetable = result.timetable; DB.classes = cc; }
  document.getElementById('gen-tt-output').innerHTML = `
    <div class="card"><div class="card-hdr"><div class="card-title">Generated timetable — Form ${classId}</div>
      <div style="display:flex;gap:6px;"><span class="badge b-green">No conflicts</span><span style="font-size:11px;color:var(--hint);">Generated ${result.generated}</span></div></div>
      ${ttHTML(result.timetable)}
      <div style="margin-top:12px;display:flex;gap:8px;">
        <button class="btn btn-primary btn-sm" onclick="toast('Timetable saved for Form ${classId} ✓')">Save timetable</button>
        <button class="btn btn-sm" onclick="generateSmartTimetable()">Regenerate</button>
      </div>
    </div>`;
  toast('Timetable generated for Form ' + classId + ' — no conflicts ✓');
}

function generateAllTimetables() {
  const cc = DB.classes;
  cc.forEach(cls => { const r = AI.generateTimetable(cls.id); cls.timetable = r.timetable; });
  DB.classes = cc;
  toast('Timetables generated for all 8 classes — no conflicts ✓');
  loadView('a-timetable-gen');
}

// ═══════════════════════════════════════════════════════════════════════
//  FEATURE 1: ADMIN — USER ACCOUNTS & LOGIN TROUBLESHOOTER
// ═══════════════════════════════════════════════════════════════════════
views['a-accounts'] = () => {
  const students = DB.students.filter(s => s.status !== 'Transferred');
  const allUsers = DB.users;
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">🔑 User Accounts & Login Help</div>
        <div class="page-sub">Manage student IDs · Reset passwords · Unlock accounts</div></div>
      <button class="btn btn-primary" onclick="showCreateAccountModal()">➕ Create student account</button>
    </div>
  </div>

  <!-- ① Auto-generate next ID preview -->
  <div class="card" style="margin-bottom:18px;background:var(--blue-lt);border-color:var(--blue);">
    <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
      <div style="font-size:28px;">🪪</div>
      <div style="flex:1;">
        <div style="font-size:14px;font-weight:600;color:var(--blue-dk);">Student ID System</div>
        <div style="font-size:12px;color:var(--muted);">
          IDs are auto-generated sequentially. Next ID: <strong style="font-family:monospace;">${generateStudentId()}</strong>
          &nbsp;·&nbsp; Total students: <strong>${students.length}</strong>
          &nbsp;·&nbsp; Format: <strong>SA/001 – SA/999</strong>
        </div>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-primary" onclick="showCreateAccountModal()">➕ New student ID</button>
        <button class="btn" onclick="exportAllCredentials()">📥 Export all IDs</button>
      </div>
    </div>
  </div>

  <!-- ② Login troubleshooter -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">🔍 Login troubleshooter</div>
      <div style="font-size:12px;color:var(--muted);">Find a student/teacher and fix login issues</div>
    </div>
    <div style="display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
      <div style="flex:2;min-width:200px;">
        <label class="fi-label">Search by name or ID</label>
        <input class="fi" id="acct-search" placeholder="e.g. James Doe or SA/051" oninput="searchAccounts(this.value)"/>
      </div>
      <div style="flex:1;min-width:130px;">
        <label class="fi-label">Role</label>
        <select class="fi" id="acct-role-filter" onchange="searchAccounts(document.getElementById('acct-search').value)">
          <option value="">All roles</option>
          <option value="student">Students</option>
          <option value="parent">Parents</option>
          <option value="teacher">Teachers</option>
        </select>
      </div>
    </div>
    <div id="acct-results">
      ${renderAccountRows(students.slice(0, 12))}
    </div>
  </div>

  <!-- ③ All student IDs table -->
  <div class="card">
    <div class="card-hdr">
      <div class="card-title">All student accounts (${students.length})</div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm" onclick="exportAllCredentials()">📥 Export CSV</button>
        <button class="btn btn-sm btn-primary" onclick="printAllCredentials()">🖨️ Print all ID slips</button>
      </div>
    </div>
    <table><tr><th>Student ID</th><th>Name</th><th>Form</th><th>Password</th><th>Parent ID</th><th>Parent Pass</th><th>Status</th><th></th></tr>
      ${students.map((s,i) => {
        const idx    = String(i+1).padStart(3,'0');
        const users  = DB.users;
        const uEntry = users[s.id] || {};
        const pass   = uEntry.pass || 'pass'+String(i+1).padStart(3,'0');
        const pid    = 'P/'+String(i+1).padStart(3,'0');
        const ppass  = (users[pid]||{}).pass || 'parent'+String(i+1).padStart(3,'0');
        return `<tr>
          <td style="font-family:monospace;font-weight:600;">${s.id}</td>
          <td style="font-weight:500;">${s.name}</td>
          <td>${s.form}</td>
          <td style="font-family:monospace;">${pass}</td>
          <td style="font-family:monospace;">${pid}</td>
          <td style="font-family:monospace;">${ppass}</td>
          <td>${sb(s.status)}</td>
          <td style="display:flex;gap:4px;">
            <button class="btn btn-sm" onclick="openAccountModal('${s.id}')">Manage</button>
            <button class="btn btn-sm" style="background:var(--blue-lt);color:var(--blue-dk);border:none;" onclick="printStudentCredentials('${s.name}','${s.id}','${s.form}','${pass}','${pid}','${ppass}')">🖨️</button>
          </td>
        </tr>`;
      }).join('')}
    </table>
  </div>`;
};

function renderAccountRows(students) {
  if (!students.length) return '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No results</p>';
  const users = DB.users;
  return `<table><tr><th>ID</th><th>Name</th><th>Role</th><th>Form</th><th>Password</th><th>Last login issue</th><th></th></tr>
    ${students.map((s, i) => {
      const uEntry = users[s.id] || {};
      const pass   = uEntry.pass || 'pass'+String(i+1).padStart(3,'0');
      return `<tr>
        <td style="font-family:monospace;font-weight:600;">${s.id}</td>
        <td style="font-weight:500;">${s.name}</td>
        <td><span class="badge b-blue">Student</span></td>
        <td>${s.form}</td>
        <td style="font-family:monospace;">${pass}</td>
        <td style="font-size:11px;color:var(--hint);">—</td>
        <td><button class="btn btn-sm btn-primary" onclick="openAccountModal('${s.id}')">Fix login</button></td>
      </tr>`;
    }).join('')}
  </table>`;
}

// ═══════════════════════════════════════════════════════════════════════
//  FEATURE 2: TEACHER — ADD QUIZZES & ASSIGNMENTS + CLASS PERFORMANCE
// ═══════════════════════════════════════════════════════════════════════

// Teacher: Add/manage quizzes
views['t-grade-entry'] = () => {
  const t = DB.teachers.find(x => x.staffId === currentUser?.id || x.id === currentUser?.id) || {};
  const myClasses = (t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
  const subj = t.subject || 'Mathematics';
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">✏️ Grade entry — ${subj}</div>
        <div class="page-sub">Enter CAT scores · Manage quizzes & assignments</div></div>
    </div>
  </div>
  <!-- Sub-tabs -->
  <div style="display:flex;gap:6px;margin-bottom:20px;border-bottom:2px solid var(--border);padding-bottom:0;">
    ${[['grades','📊 Enter grades'],['quiz','🧠 Add quiz'],['assign','📝 Add assignment'],['perf','📈 Class performance']].map(([id,l],i)=>`
      <button class="btn teacher-tab${i===0?' btn-primary':''}" id="ttab-${id}"
        onclick="switchTeacherTab('${id}')"
        style="border-radius:var(--radius) var(--radius) 0 0;margin-bottom:-2px;${i===0?'':'background:var(--bg);'}">
        ${l}
      </button>`).join('')}
  </div>
  <div id="teacher-tab-content">
    ${buildTeacherGradeTab(myClasses, subj)}
  </div>`;
};

function buildTeacherGradeTab(myClasses, subj) {
  if (!myClasses.length) return '<div class="card"><p style="color:var(--muted);text-align:center;padding:20px;">No classes assigned to you yet.</p></div>';
  return `<div style="display:flex;gap:6px;margin-bottom:16px;flex-wrap:wrap;">
    ${myClasses.map((cid,i)=>`<button class="btn grade-tab${i===0?' btn-primary':''}" id="gtab-${cid}"
      onclick="switchGradeClass('${cid}','${subj}')" style="${i>0?'background:var(--bg);':''}">Form ${cid}</button>`).join('')}
  </div>
  <div id="grade-class-content">${buildGradeEntry(myClasses[0]||'3B', subj)}</div>`;
}

function buildTeacherQuizTab(subj) {
  // Get teacher-added quizzes from storage
  const teacherQuizzes = ls.get('teacher_quizzes_' + (currentUser?.id||''), []);
  const defaultQs = LMS.quizBanks[subj] || [];
  return `<div class="two-col" style="align-items:start;">
    <div class="card">
      <div class="card-hdr"><div class="card-title">Add new question</div></div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div><label class="fi-label">Question text</label>
          <textarea class="fi" id="q-text" rows="2" placeholder="Enter your question..."></textarea></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div><label class="fi-label">Option A</label><input class="fi" id="q-a" placeholder="Option A"/></div>
          <div><label class="fi-label">Option B</label><input class="fi" id="q-b" placeholder="Option B"/></div>
          <div><label class="fi-label">Option C</label><input class="fi" id="q-c" placeholder="Option C"/></div>
          <div><label class="fi-label">Option D</label><input class="fi" id="q-d" placeholder="Option D"/></div>
        </div>
        <div><label class="fi-label">Correct answer</label>
          <select class="fi" id="q-correct">
            <option value="0">A</option><option value="1">B</option>
            <option value="2">C</option><option value="3">D</option>
          </select>
        </div>
        <div><label class="fi-label">Explanation (shown after answer)</label>
          <input class="fi" id="q-exp" placeholder="Why is this the correct answer?"/></div>
        <button class="btn btn-primary" onclick="saveTeacherQuestion('${subj}')">➕ Add question</button>
      </div>
    </div>
    <div class="card">
      <div class="card-hdr">
        <div><div class="card-title">${subj} question bank</div>
          <div style="font-size:11px;color:var(--muted);">${defaultQs.length} default + ${teacherQuizzes.filter(q=>q.subject===subj).length} you added</div></div>
        <button class="btn btn-sm btn-primary" onclick="publishQuiz('${subj}')">📢 Publish to students</button>
      </div>
      <!-- Default questions -->
      <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--hint);margin-bottom:6px;">Default questions</div>
      ${defaultQs.map((q,i)=>`<div style="padding:8px 0;border-bottom:0.5px solid var(--border);">
        <div style="font-size:13px;font-weight:500;">Q${i+1}. ${q.q}</div>
        <div style="font-size:11px;color:var(--hint);margin-top:3px;">
          ${q.opts.map((o,j)=>`<span style="${j===q.ans?'color:var(--green-dk);font-weight:600;':'color:var(--muted);'}">${String.fromCharCode(65+j)}. ${o}</span>`).join('  |  ')}
        </div>
      </div>`).join('')}
      <!-- Teacher-added questions -->
      ${teacherQuizzes.filter(q=>q.subject===subj).length ? `
      <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--hint);margin:10px 0 6px;">Your questions</div>
      ${teacherQuizzes.filter(q=>q.subject===subj).map((q,i)=>`<div style="padding:8px 0;border-bottom:0.5px solid var(--border);background:var(--green-lt);border-radius:4px;margin-bottom:4px;padding:8px 10px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div style="font-size:13px;font-weight:500;">${q.q}</div>
          <button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;font-size:10px;" onclick="deleteTeacherQuestion('${q.id}')">✕</button>
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:3px;">
          ${q.opts.map((o,j)=>`<span style="${j===q.ans?'color:var(--green-dk);font-weight:600;':'color:var(--muted);'}">${String.fromCharCode(65+j)}. ${o}</span>`).join('  |  ')}
        </div>
      </div>`).join('')}` : ''}
    </div>
  </div>`;
}

function buildTeacherAssignTab(subj, myClasses) {
  const myAssignments = ls.get('teacher_assignments_' + (currentUser?.id||''), []);
  return `<div class="two-col" style="align-items:start;">
    <div class="card">
      <div class="card-hdr"><div class="card-title">Create new assignment</div></div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div><label class="fi-label">Title</label><input class="fi" id="as-title" placeholder="e.g. Quadratic Equations Set 1"/></div>
        <div><label class="fi-label">Form / Class</label>
          <select class="fi" id="as-form">
            ${myClasses.map(c=>`<option value="${c[0]}">${c}</option>`).join('')}
          </select>
        </div>
        <div><label class="fi-label">Total marks</label><input class="fi" type="number" id="as-marks" placeholder="e.g. 30"/></div>
        <div><label class="fi-label">Due date</label><input class="fi" type="date" id="as-due"/></div>
        <div><label class="fi-label">Instructions</label>
          <textarea class="fi" id="as-instructions" rows="4" placeholder="What should students do?"></textarea></div>
        <div><label class="fi-label">Resources / reference (optional)</label>
          <input class="fi" id="as-resources" placeholder="e.g. KLB Chapter 4, pages 56–62"/></div>
        <button class="btn btn-primary" onclick="saveTeacherAssignment('${subj}')">📝 Publish assignment</button>
      </div>
    </div>
    <div class="card">
      <div class="card-hdr"><div class="card-title">My assignments (${myAssignments.length})</div></div>
      ${myAssignments.length ? myAssignments.map(a=>`
        <div style="border:1px solid var(--border);border-radius:8px;padding:12px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div><div style="font-size:13px;font-weight:600;">${a.title}</div>
              <div style="font-size:11px;color:var(--muted);">${a.subject} · Form ${a.form} · ${a.marks} marks · Due: ${a.dueDate}</div>
            </div>
            <div style="display:flex;gap:4px;">
              <span class="badge b-green">${a.submissions||0} submitted</span>
              <button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;" onclick="deleteTeacherAssignment('${a.id}')">✕</button>
            </div>
          </div>
          <div style="font-size:12px;color:var(--muted);margin-top:6px;">${a.instructions?.slice(0,100)||''}...</div>
          <button class="btn btn-sm btn-primary" style="margin-top:8px;" onclick="viewSubmissions('${a.id}')">View submissions</button>
        </div>`).join('')
      : '<p style="color:var(--muted);text-align:center;padding:20px;font-size:13px;">No assignments published yet</p>'}
    </div>
  </div>`;
}

function buildTeacherPerfTab(myClasses, subj) {
  return `<div>
    <!-- Class selector -->
    <div style="display:flex;gap:8px;margin-bottom:18px;align-items:center;flex-wrap:wrap;">
      <label class="fi-label" style="margin-bottom:0;white-space:nowrap;">View class:</label>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        ${myClasses.map((cid,i)=>`<button class="btn perf-tab${i===0?' btn-primary':''}" id="perftab-${cid}"
          onclick="switchPerfClass('${cid}','${subj}')" style="${i>0?'background:var(--bg);':''}">Form ${cid}</button>`).join('')}
      </div>
    </div>
    <div id="perf-class-content">${buildClassPerfView(myClasses[0]||'3B', subj)}</div>
  </div>`;
}

function buildClassPerfView(classId, subject) {
  const cls      = DB.classes.find(c => c.id === classId);
  const students = DB.students.filter(s => s.form === classId && s.status !== 'Transferred');
  if (!cls || !students.length) return '<div class="card"><p style="color:var(--muted);text-align:center;padding:20px;">No students found</p></div>';

  const subjectGrades = students.map(s => {
    const grades = generateGrades(s.id);
    const g = grades.find(x => x.subject === subject) || { pct:0, grade:'—', cat1:0, cat2:0, cat3:0, exam:0 };
    return { ...s, ...g };
  });
  const avg      = Math.round(subjectGrades.reduce((a,s)=>a+s.pct,0)/students.length);
  const passing  = subjectGrades.filter(s=>s.pct>=50).length;
  const failing  = subjectGrades.filter(s=>s.pct<50).length;
  const top3     = [...subjectGrades].sort((a,b)=>b.pct-a.pct).slice(0,3);
  const bottom3  = [...subjectGrades].sort((a,b)=>a.pct-b.pct).slice(0,3);
  const distribution = {A:0,'B+':0,B:0,'C+':0,C:0,D:0};
  subjectGrades.forEach(s=>{ const k=Object.keys(distribution).find(k=>s.grade?.startsWith(k.replace('+',''))); if(k) distribution[k]++; });

  // Also get quiz results for this class
  const quizResults = students.map(s=>{
    const qr = LMS.getStudentResults(s.id).filter(r=>r.subject===subject);
    return { name:s.name, attempts:qr.length, avg:qr.length?Math.round(qr.reduce((a,r)=>a+r.pct,0)/qr.length):null };
  }).filter(r=>r.attempts>0);

  return `<div class="metric-grid" style="margin-bottom:18px;">
    ${mCard('Class average',avg+'%',avg>=70?'↑ Good':avg>=50?'Average':'↓ Below average',avg>=70)}
    ${mCard('Passing',passing+'/'+students.length,Math.round(passing/students.length*100)+'% pass rate',passing>=students.length*0.7)}
    ${mCard('Failing',failing,failing===0?'All passing ✓':'Need support',failing===0)}
    ${mCard('Students',students.length,'in Form '+classId,true)}
  </div>

  <div class="two-col" style="margin-bottom:18px;">
    <!-- Performance bars -->
    <div class="card">
      <div class="card-hdr"><div class="card-title">Individual scores — ${subject}</div></div>
      ${subjectGrades.map(s=>`<div class="prog-row" style="align-items:center;">
        <div style="width:130px;flex-shrink:0;">
          <div style="font-size:12px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.name.split(' ')[0]}</div>
          <div style="font-size:10px;color:var(--hint);">${s.id}</div>
        </div>
        <div class="prog-track"><div class="prog-fill" style="width:${s.pct}%;background:${s.pct>=80?'var(--green)':s.pct>=60?'var(--blue)':s.pct>=50?'var(--amber)':'var(--red)'};"></div></div>
        <div class="prog-val">${s.pct}%</div>
        <span class="badge ${gc(s.grade)}" style="min-width:30px;text-align:center;font-size:10px;">${s.grade}</span>
      </div>`).join('')}
    </div>
    <!-- Grade distribution + top/bottom -->
    <div style="display:flex;flex-direction:column;gap:14px;">
      <div class="card">
        <div class="card-hdr"><div class="card-title">Grade distribution</div></div>
        ${Object.entries(distribution).map(([grade,count])=>count>0?`<div class="prog-row">
          <div style="width:36px;flex-shrink:0;"><span class="badge ${gc(grade)} " style="font-size:11px;">${grade}</span></div>
          <div class="prog-track"><div class="prog-fill" style="width:${Math.round(count/students.length*100)}%;background:${grade==='A'?'var(--green)':grade.startsWith('B')?'var(--blue)':grade.startsWith('C')?'var(--amber)':'var(--red)'};"></div></div>
          <div style="font-size:12px;width:50px;">${count} student${count!==1?'s':''}</div>
        </div>`:'').join('')}
      </div>
      <div class="card">
        <div class="card-hdr"><div class="card-title">Top performers</div></div>
        ${top3.map((s,i)=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 0;">
          <div style="width:20px;height:20px;border-radius:50%;background:${i===0?'#FFD700':i===1?'#C0C0C0':'#CD7F32'};display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:white;flex-shrink:0;">${i+1}</div>
          <div style="flex:1;font-size:13px;font-weight:500;">${s.name}</div>
          <span class="badge ${gc(s.grade)}">${s.pct}%</span>
        </div>`).join('')}
      </div>
      <div class="card" style="border-color:var(--amber);">
        <div class="card-hdr"><div class="card-title" style="color:var(--amber-dk);">⚠️ Needs support</div></div>
        ${bottom3.filter(s=>s.pct<60).map(s=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 0;">
          <div style="flex:1;font-size:13px;font-weight:500;">${s.name}</div>
          <span class="badge ${gc(s.grade)}">${s.pct}%</span>
          <button class="btn btn-sm" style="font-size:10px;" onclick="openStudentModal('${s.id}')">View</button>
        </div>`).join('')||'<p style="color:var(--green-dk);font-size:12px;">All students above 60% ✓</p>'}
      </div>
    </div>
  </div>

  <!-- Full marks table -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr">
      <div class="card-title">Full marks breakdown</div>
      <div style="display:flex;gap:6px;">
        <span class="badge b-blue">Class avg: ${avg}%</span>
        <button class="btn btn-sm" onclick="downloadAllGradesCSV('${subject}')">📥 Export CSV</button>
      </div>
    </div>
    <table><tr><th>Student</th><th>CAT1/30</th><th>CAT2/30</th><th>CAT3/30</th><th>Exam/40</th><th>Total%</th><th>Grade</th><th>Remarks</th></tr>
      ${subjectGrades.map(s=>`<tr>
        <td style="font-weight:500;">${s.name}</td>
        <td>${s.cat1||'—'}</td><td>${s.cat2||'—'}</td><td>${s.cat3||'—'}</td><td>${s.exam||'—'}</td>
        <td style="font-weight:600;color:${s.pct>=70?'var(--green-dk)':s.pct>=50?'var(--blue-dk)':'var(--red-dk)'};">${s.pct}%</td>
        <td><span class="badge ${gc(s.grade)}">${s.grade}</span></td>
        <td style="font-size:11px;color:var(--muted);">${s.remarks||'—'}</td>
      </tr>`).join('')}
      <tr style="background:var(--bg);font-weight:700;">
        <td>Class average</td><td colspan="4" style="color:var(--muted);font-size:11px;">Form ${classId} · ${subject}</td>
        <td style="color:var(--blue-dk);">${avg}%</td><td colspan="2"></td>
      </tr>
    </table>
  </div>

  <!-- Online quiz performance -->
  ${quizResults.length ? `<div class="card">
    <div class="card-hdr"><div class="card-title">🧠 Online quiz performance — ${subject}</div></div>
    <table><tr><th>Student</th><th>Attempts</th><th>Quiz average</th><th>Performance</th></tr>
      ${quizResults.map(r=>`<tr>
        <td style="font-weight:500;">${r.name}</td>
        <td>${r.attempts} quiz${r.attempts!==1?'zes':''}</td>
        <td style="font-weight:600;color:${r.avg>=70?'var(--green-dk)':r.avg>=50?'var(--blue-dk)':'var(--red-dk)'};">${r.avg}%</td>
        <td><div style="height:6px;background:var(--gray-lt);border-radius:3px;overflow:hidden;width:80px;">
          <div style="width:${r.avg}%;height:100%;background:${r.avg>=70?'var(--green)':r.avg>=50?'var(--blue)':'var(--red)'};border-radius:3px;"></div>
        </div></td>
      </tr>`).join('')}
    </table>
  </div>` : ''}`;
}

// Teacher aliases — t-grade-entry is the main tabbed view
views['t-assignments'] = () => {
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const myClasses=(t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
  const subj=t.subject||'Mathematics';
  const myAssignments=ls.get('teacher_assignments_'+(currentUser?.id||''),[]);
  // Merge LMS defaults with teacher-added
  const allAssign=[...myAssignments,...LMS.assignments.filter(a=>a.teacher===(t.name||currentUser?.name))];
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">📝 Assignments — ${subj}</div>
        <div class="page-sub">Manage assignments for your classes</div></div>
      <button class="btn btn-primary" onclick="loadView('t-grade-entry');setTimeout(()=>switchTeacherTab('assign'),100)">➕ Create assignment</button>
    </div>
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-hdr"><div class="card-title">Published assignments</div><span class="badge b-blue">${allAssign.length}</span></div>
      ${allAssign.length ? allAssign.map(a=>`<div style="border:1px solid var(--border);border-radius:8px;padding:12px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div><div style="font-size:13px;font-weight:600;">${a.title}</div>
            <div style="font-size:11px;color:var(--muted);">${a.subject} · Form ${a.form} · ${a.marks} marks · Due: ${a.dueDate}</div></div>
          <span class="badge b-green">${a.submissions||0}/${a.totalStudents||10} submitted</span>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-top:6px;">${(a.instructions||'').slice(0,100)}...</div>
        <div style="display:flex;gap:6px;margin-top:8px;">
          <button class="btn btn-sm btn-primary" onclick="viewSubmissions('${a.id}')">View submissions</button>
          <button class="btn btn-sm" onclick="deleteTeacherAssignment('${a.id}')">Remove</button>
        </div>
      </div>`).join('')
      : '<p style="color:var(--muted);text-align:center;padding:20px;font-size:13px;">No assignments yet. Click "Create assignment" to add one.</p>'}
    </div>
    <div class="card">
      <div class="card-hdr"><div class="card-title">Quick create</div></div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div><label class="fi-label">Title</label><input class="fi" id="as-title" placeholder="Assignment title"/></div>
        <div><label class="fi-label">Form</label>
          <select class="fi" id="as-form">${myClasses.map(c=>`<option value="${c[0]}">Form ${c}</option>`).join('')}</select></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div><label class="fi-label">Marks</label><input class="fi" type="number" id="as-marks" placeholder="30"/></div>
          <div><label class="fi-label">Due date</label><input class="fi" type="date" id="as-due"/></div>
        </div>
        <div><label class="fi-label">Instructions</label><textarea class="fi" id="as-instructions" rows="4" placeholder="What should students do?"></textarea></div>
        <div><label class="fi-label">Resources</label><input class="fi" id="as-resources" placeholder="Reference materials..."/></div>
        <button class="btn btn-primary" onclick="saveTeacherAssignment('${subj}')">📝 Publish assignment</button>
      </div>
    </div>
  </div>`;
};
