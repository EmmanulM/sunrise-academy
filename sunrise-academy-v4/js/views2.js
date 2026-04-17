// ═══════════════════════════════════════════════════════════════════════
//  VIEWS2.JS  —  All new/fixed views for missing features
// ═══════════════════════════════════════════════════════════════════════

// ── REAL MESSAGING SYSTEM ─────────────────────────────────────────────
views['s-msgs'] = () => {
  const uid = currentUser?.id||'SA/001';
  Msg.seedDemoMessages(uid);
  const inbox   = Msg.getInbox(uid);
  const unread  = inbox.filter(m=>!m.read).length;
  const contacts= Msg.getContacts(uid, currentRole);
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">Messages</div><div class="page-sub">Inbox${unread?` · <strong style="color:var(--blue-dk)">${unread} unread</strong>`:''}</div></div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-primary" onclick="showComposeModal()">✏️ Compose</button>
        ${unread?`<button class="btn btn-sm" onclick="Msg.markAllRead('${uid}');loadView('s-msgs')">Mark all read</button>`:''}
      </div>
    </div>
  </div>
  <div class="two-col" style="align-items:start;">
    <!-- Inbox -->
    <div class="card" style="padding:0;overflow:hidden;">
      <div style="padding:10px 14px;border-bottom:1px solid var(--border);font-size:13px;font-weight:600;display:flex;justify-content:space-between;">
        <span>Inbox (${inbox.length})</span>
        ${unread?`<span class="badge b-blue">${unread} new</span>`:''}
      </div>
      ${inbox.length ? inbox.map(m=>`
        <div onclick="openMessageThread('${m.id}','${uid}')" style="display:flex;gap:10px;padding:12px 14px;border-bottom:0.5px solid var(--border);cursor:pointer;background:${m.read?'transparent':'var(--blue-lt)'};transition:background .15s;" onmouseover="this.style.background='var(--bg)'" onmouseout="this.style.background='${m.read?'transparent':'var(--blue-lt)'}'">
          <div style="width:36px;height:36px;border-radius:50%;background:var(--blue-lt);color:var(--blue-dk);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;flex-shrink:0;">${(m.fromName||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}</div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
              <div style="font-size:13px;font-weight:${m.read?'400':'600'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px;">${m.fromName||'Unknown'}</div>
              <div style="font-size:10px;color:var(--hint);white-space:nowrap;flex-shrink:0;">${m.sentAt?.split(',')[0]||''}</div>
            </div>
            <div style="font-size:12px;font-weight:${m.read?'400':'500'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${m.subject}</div>
            <div style="font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${(m.body||'').slice(0,60)}…</div>
          </div>
          ${!m.read?'<div style="width:8px;height:8px;border-radius:50%;background:var(--blue);flex-shrink:0;margin-top:6px;"></div>':''}
        </div>`).join('') : '<div style="padding:28px;text-align:center;color:var(--muted);font-size:13px;">Your inbox is empty</div>'}
    </div>
    <!-- Message thread / compose -->
    <div id="msg-thread-panel">
      <div class="card" style="padding:24px;text-align:center;color:var(--muted);">
        <div style="font-size:32px;margin-bottom:8px;">💬</div>
        <div style="font-size:14px;font-weight:500;margin-bottom:4px;">Select a message to read</div>
        <div style="font-size:12px;margin-bottom:16px;">Or compose a new message to a teacher or admin</div>
        <button class="btn btn-primary" onclick="showComposeModal()">✏️ Compose new message</button>
      </div>
    </div>
  </div>`;
};

function openMessageThread(msgId, userId) {
  const msg = Msg.getAll().find(m=>m.id===msgId);
  if (!msg) return;
  Msg.markRead(msgId);
  const thread = Msg.getThread(userId, msg.from===userId?msg.to:msg.from);
  const panel  = document.getElementById('msg-thread-panel');
  if (!panel) return;
  panel.innerHTML = `<div class="card" style="padding:0;overflow:hidden;">
    <div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;">
      <div>
        <div style="font-size:13px;font-weight:600;">${msg.subject}</div>
        <div style="font-size:11px;color:var(--muted);">With ${msg.from===userId?msg.toName:msg.fromName}</div>
      </div>
      <button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;" onclick="Msg.deleteMsg('${msgId}','${userId}');loadView('s-msgs')">🗑 Delete</button>
    </div>
    <div style="padding:14px;max-height:320px;overflow-y:auto;" id="thread-body">
      ${thread.map(m=>`
        <div style="display:flex;flex-direction:${m.from===userId?'row-reverse':'row'};gap:8px;margin-bottom:14px;align-items:flex-end;">
          ${m.from!==userId?`<div style="width:30px;height:30px;border-radius:50%;background:var(--blue-lt);color:var(--blue-dk);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;flex-shrink:0;">${(m.fromName||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}</div>`:''}
          <div style="max-width:75%;">
            <div style="background:${m.from===userId?'var(--blue)':'var(--bg)'};color:${m.from===userId?'white':'var(--text)'};border-radius:${m.from===userId?'12px 12px 4px 12px':'12px 12px 12px 4px'};padding:10px 12px;font-size:13px;">${m.body}</div>
            <div style="font-size:10px;color:var(--hint);margin-top:3px;${m.from===userId?'text-align:right':''};">${m.fromName} · ${m.sentAt}</div>
          </div>
        </div>`).join('')}
    </div>
    <div style="padding:12px;border-top:1px solid var(--border);display:flex;gap:8px;">
      <textarea class="fi" id="reply-body" rows="2" placeholder="Type your reply..." style="flex:1;resize:none;"></textarea>
      <button class="btn btn-primary" style="align-self:flex-end;" onclick="sendReply('${msg.from===userId?msg.to:msg.from}','${msg.from===userId?msg.toName:msg.fromName}','${msg.subject}','${userId}')">Send</button>
    </div>
  </div>`;
  const tb=document.getElementById('thread-body');if(tb)tb.scrollTop=tb.scrollHeight;
  // Refresh inbox to update read state
  const inbox=document.querySelector('.msg-item');
}

function sendReply(toId, toName, subject, fromId) {
  const body = document.getElementById('reply-body')?.value.trim();
  if (!body) { toast('Please type a reply'); return; }
  Msg.send({ from:fromId, fromName:currentUser?.name||'—', fromRole:currentRole, to:toId, toName, subject:'Re: '+subject.replace(/^Re: /,''), body });
  toast('Reply sent ✓');
  loadView('s-msgs');
}

function showComposeModal() {
  const contacts = Msg.getContacts(currentUser?.id||'SA/001', currentRole);
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:16px;font-size:18px;font-weight:600;">✏️ New message</div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">To</label>
        <select class="fi" id="compose-to">
          <option value="">— Select recipient —</option>
          ${contacts.map(c=>`<option value="${c.id}|${c.name}">${c.name} (${c.role==='teacher'?c.sub:c.role})</option>`).join('')}
        </select>
      </div>
      <div><label class="fi-label">Subject</label><input class="fi" id="compose-subject" placeholder="Message subject"/></div>
      <div><label class="fi-label">Message</label><textarea class="fi" id="compose-body" rows="6" placeholder="Write your message..."></textarea></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="sendNewMessage()">📨 Send message</button>
      </div>
    </div>`;
}

function sendNewMessage() {
  const toRaw   = document.getElementById('compose-to')?.value;
  const subject = document.getElementById('compose-subject')?.value.trim();
  const body    = document.getElementById('compose-body')?.value.trim();
  if (!toRaw||!subject||!body) { toast('Fill in all fields'); return; }
  const [toId, toName] = toRaw.split('|');
  Msg.send({ from:currentUser?.id||'SA/001', fromName:currentUser?.name||'—', fromRole:currentRole, to:toId, toName, subject, body });
  toast('Message sent to '+toName+' ✓');
  addNotification({ type:'general', icon:'✉️', title:'Message sent to '+toName, body:subject, time:new Date().toLocaleString() });
  closeModal();
  loadView('s-msgs');
}

// Teacher/admin uses same msg view
views['t-msgs'] = () => views['s-msgs']();
views['a-msgs'] = () => views['s-msgs']();
views['p-msgs'] = () => views['s-msgs']();

// ── TEACHER GRADE ENTRY ───────────────────────────────────────────────
views['t-grade-entry'] = () => {
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const myClasses = (t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">Enter grades</div><div class="page-sub">${t.subject||'—'} · Term 2, 2026</div></div>
    </div>
  </div>
  <div class="card" style="margin-bottom:18px;">
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;">
      <div style="flex:1;min-width:140px;"><label class="fi-label">Class</label>
        <select class="fi" id="ge-class" onchange="loadGradeEntry()">
          ${myClasses.map((c,i)=>`<option value="${c}" ${i===0?'selected':''}>${c}</option>`).join('')}
        </select></div>
      <div style="flex:1;min-width:140px;"><label class="fi-label">Assessment type</label>
        <select class="fi" id="ge-type" onchange="loadGradeEntry()">
          <option value="cat1">CAT 1 (out of 30)</option>
          <option value="cat2">CAT 2 (out of 30)</option>
          <option value="cat3">CAT 3 (out of 30)</option>
          <option value="exam">End of Term Exam (out of 40)</option>
        </select></div>
      <div style="flex:2;min-width:180px;"><label class="fi-label">Assessment title</label>
        <input class="fi" id="ge-title" placeholder="e.g. CAT 1 — Algebra" value="${t.subject||'Subject'} CAT 1"/></div>
      <button class="btn btn-primary" onclick="loadGradeEntry()">Load students</button>
    </div>
  </div>
  <div id="grade-entry-area"><p style="color:var(--muted);text-align:center;padding:20px;font-size:13px;">Select class and assessment type above, then click Load students</p></div>`;
};

function loadGradeEntry() {
  const classId  = document.getElementById('ge-class')?.value;
  const type     = document.getElementById('ge-type')?.value;
  const title    = document.getElementById('ge-title')?.value||'Assessment';
  const maxScore = type==='exam'?40:30;
  const students = DB.students.filter(s=>s.form===classId&&s.status!=='Transferred');
  if (!students.length) { document.getElementById('grade-entry-area').innerHTML='<p style="color:var(--muted);text-align:center;padding:18px;">No students found</p>'; return; }
  // Load saved grades if any
  const savedKey = `sa_grades_entry_${classId}_${type}`;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(savedKey)||'{}'); } catch {}

  document.getElementById('grade-entry-area').innerHTML=`
    <div class="card">
      <div class="card-hdr">
        <div><div class="card-title">Grade entry — Form ${classId} · ${title}</div>
          <div style="font-size:11px;color:var(--muted);">Max score: ${maxScore} marks · ${students.length} students</div></div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-sm" onclick="fillAllGrades(${maxScore})">Fill all</button>
          <button class="btn btn-primary btn-sm" onclick="saveGradeEntry('${classId}','${type}','${title}',${maxScore})">💾 Save grades</button>
        </div>
      </div>
      <table id="grade-entry-table">
        <tr><th>#</th><th>Student</th><th>Score /${maxScore}</th><th>%</th><th>Grade</th><th>Remarks</th></tr>
        ${students.map((s,i)=>{
          const val=saved[s.id]||'';
          const pct=val?Math.round(parseInt(val)/maxScore*100):0;
          const g=pct>=80?'A':pct>=70?'B+':pct>=60?'B':pct>=50?'C':val?'D':'—';
          return`<tr id="grow-${s.id}">
            <td style="color:var(--hint);font-size:12px;">${i+1}</td>
            <td style="font-weight:500;">${s.name}</td>
            <td><input class="fi grade-score" id="score-${s.id}" type="number" min="0" max="${maxScore}" value="${val}" placeholder="0–${maxScore}"
              style="width:80px;text-align:center;font-size:14px;font-weight:600;"
              oninput="updateGradeRow('${s.id}',${maxScore})"/></td>
            <td id="pct-${s.id}" style="font-size:13px;">${pct?pct+'%':'—'}</td>
            <td id="grd-${s.id}"><span class="badge ${pct>=80?'b-green':pct>=60?'b-blue':pct>=50?'b-amber':val?'b-red':'b-gray'}">${g}</span></td>
            <td><input class="fi grade-remark" id="rem-${s.id}" placeholder="Optional remark" style="font-size:11px;padding:4px 8px;" value="${pct>=80?'Excellent work!':pct>=70?'Good performance.':pct>=60?'Satisfactory.':val?'Needs improvement.':''}"/></td>
          </tr>`;}).join('')}
      </table>
      <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;">
        <div id="grade-stats" style="font-size:12px;color:var(--muted);">Enter scores to see class statistics</div>
        <button class="btn btn-primary" onclick="saveGradeEntry('${classId}','${type}','${title}',${maxScore})">💾 Save all grades</button>
      </div>
    </div>`;
}

function updateGradeRow(studentId, maxScore) {
  const inp = document.getElementById('score-'+studentId);
  const val = parseInt(inp?.value)||0;
  const capped = Math.min(maxScore, Math.max(0, val));
  if (inp) inp.value = capped;
  const pct = Math.round(capped/maxScore*100);
  const g   = pct>=80?'A':pct>=75?'A-':pct>=70?'B+':pct>=65?'B':pct>=60?'B-':pct>=55?'C+':pct>=50?'C':'D+';
  const pctEl=document.getElementById('pct-'+studentId);
  const grdEl=document.getElementById('grd-'+studentId);
  const remEl=document.getElementById('rem-'+studentId);
  if (pctEl) pctEl.textContent = pct+'%';
  if (grdEl) grdEl.innerHTML=`<span class="badge ${pct>=80?'b-green':pct>=60?'b-blue':pct>=50?'b-amber':'b-red'}">${g}</span>`;
  if (remEl && !remEl.value) remEl.value = pct>=80?'Excellent work!':pct>=70?'Good performance.':pct>=60?'Satisfactory.':'Needs improvement.';
  // Update stats
  const scores = Array.from(document.querySelectorAll('.grade-score')).map(x=>parseInt(x.value)||0).filter(x=>x>0);
  if (scores.length) {
    const avg=Math.round(scores.reduce((a,b)=>a+b,0)/scores.length/maxScore*100);
    const pass=scores.filter(s=>s/maxScore>=0.5).length;
    const statsEl=document.getElementById('grade-stats');
    if (statsEl) statsEl.textContent=`${scores.length} entered · Class avg: ${avg}% · Pass rate: ${Math.round(pass/scores.length*100)}% · Highest: ${Math.round(Math.max(...scores)/maxScore*100)}% · Lowest: ${Math.round(Math.min(...scores)/maxScore*100)}%`;
  }
}

function fillAllGrades(maxScore) {
  document.querySelectorAll('.grade-score').forEach(inp => {
    if (!inp.value) { inp.value = Math.floor(maxScore*0.6+Math.random()*maxScore*0.35); }
    const id = inp.id.replace('score-','');
    updateGradeRow(id, maxScore);
  });
}

function saveGradeEntry(classId, type, title, maxScore) {
  const students = DB.students.filter(s=>s.form===classId&&s.status!=='Transferred');
  const savedKey = `sa_grades_entry_${classId}_${type}`;
  const data = {};
  let count = 0;
  students.forEach(s => {
    const val = document.getElementById('score-'+s.id)?.value;
    if (val !== undefined && val !== '') { data[s.id] = val; count++; }
  });
  try { localStorage.setItem(savedKey, JSON.stringify(data)); } catch {}
  // Also save to grade history
  const histKey = `sa_grade_history_${classId}`;
  let history = [];
  try { history = JSON.parse(localStorage.getItem(histKey)||'[]'); } catch {}
  const entry = { type, title, maxScore, enteredBy:currentUser?.name||'—', date:new Date().toLocaleString('en-GB'), scores:data };
  const idx = history.findIndex(h=>h.type===type);
  if (idx>=0) history[idx]=entry; else history.push(entry);
  try { localStorage.setItem(histKey, JSON.stringify(history)); } catch {}
  toast(`Grades saved for ${count} students in Form ${classId} — ${title} ✓`);
  addNotification({ type:'grade', icon:'📊', title:'Grades saved', body:`${title} for Form ${classId} — ${count} students`, time:new Date().toLocaleString() });
}

// ── ASSIGNMENT MARKING (Teacher) ──────────────────────────────────────
views['t-assignments'] = () => {
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const myAssign = LMS.assignments.filter(a => {
    const myClasses = (t.classes||'').split(',').map(s=>s.trim());
    return myClasses.some(c=>c[0]===a.form) || a.subject===t.subject;
  });
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">Assignment marking</div><div class="page-sub">${t.subject||'—'} · ${myAssign.length} assignments</div></div>
      <button class="btn btn-primary" onclick="showCreateAssignmentModal()">➕ New assignment</button>
    </div>
  </div>
  ${myAssign.map(a=>{
    const allSubs = DB.students.filter(s=>s.form[0]===a.form).map(s=>{
      const sub=LMS.getSubmissions(s.id).find(x=>x.assignmentId===a.id);
      return{...s,submission:sub};
    });
    const submitted=allSubs.filter(s=>s.submission);
    return`<div class="card" style="margin-bottom:18px;">
      <div class="card-hdr">
        <div><div class="card-title">${a.title}${a.attachedFile?` <span class="badge b-blue" style="font-size:10px;cursor:pointer;" title="${a.attachedFile}">📎 ${a.attachedFile}</span>`:''}</div>
          <div style="font-size:11px;color:var(--muted);">${a.subject} · Form ${a.form} · Due: ${a.dueDate} · ${a.marks} marks</div></div>
        <span class="badge ${submitted.length===allSubs.length?'b-green':'b-amber'}">${submitted.length}/${allSubs.length} submitted</span>
      </div>
      <table><tr><th>Student</th><th>Status</th><th>Submitted at</th><th>Response preview</th><th>Marks /${a.marks}</th><th>Feedback</th><th></th></tr>
        ${allSubs.map(s=>`<tr>
          <td style="font-weight:500;font-size:12px;">${s.name}</td>
          <td>${s.submission?'<span class="badge b-green">✓ Submitted</span>':'<span class="badge b-amber">Pending</span>'}</td>
          <td style="font-size:11px;color:var(--hint);">${s.submission?.submittedAt||'—'}</td>
          <td style="font-size:11px;color:var(--muted);max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${(s.submission?.text||'').slice(0,50)||'—'}</td>
          <td><input class="fi" type="number" min="0" max="${a.marks}" placeholder="/${a.marks}" id="mark-${a.id}-${s.id}"
            style="width:64px;text-align:center;font-size:13px;font-weight:600;" ${!s.submission?'disabled':''}/></td>
          <td><input class="fi" placeholder="Feedback..." id="fb-${a.id}-${s.id}" style="font-size:11px;padding:4px 8px;width:140px;" ${!s.submission?'disabled':''}/></td>
          <td>${s.submission?`<button class="btn btn-sm btn-primary" onclick="saveMark('${a.id}','${s.id}',${a.marks})">Save</button>`:'—'}</td>
        </tr>`).join('')}
      </table>
      <button class="btn btn-sm" style="margin-top:10px;" onclick="saveAllMarks('${a.id}',${a.marks},'${a.subject}')">💾 Save all marks</button>
    </div>`;}).join('')||'<div class="card"><p style="color:var(--muted);text-align:center;padding:20px;">No assignments for your classes</p></div>'}`;
};

function saveMark(assignId, studentId, maxMarks) {
  const mark=document.getElementById(`mark-${assignId}-${studentId}`)?.value;
  const fb  =document.getElementById(`fb-${assignId}-${studentId}`)?.value||'';
  if (mark===''||mark===undefined) { toast('Enter a mark'); return; }
  const key=`sa_marks_${assignId}`;
  let marks={}; try{marks=JSON.parse(localStorage.getItem(key)||'{}');}catch{}
  marks[studentId]={mark:parseInt(mark),feedback:fb,gradedBy:currentUser?.name||'—',gradedAt:new Date().toLocaleString('en-GB')};
  try{localStorage.setItem(key,JSON.stringify(marks));}catch{}
  toast(`Mark saved for student ${studentId} ✓`);
}

function saveAllMarks(assignId, maxMarks, subject) {
  let count=0;
  const key=`sa_marks_${assignId}`;
  let marks={}; try{marks=JSON.parse(localStorage.getItem(key)||'{}');}catch{}
  document.querySelectorAll(`[id^="mark-${assignId}-"]`).forEach(inp=>{
    if(!inp.disabled&&inp.value!==''){const sid=inp.id.split('-').slice(2).join('-');const fb=document.getElementById(`fb-${assignId}-${sid}`)?.value||'';marks[sid]={mark:parseInt(inp.value),feedback:fb,gradedBy:currentUser?.name||'—',gradedAt:new Date().toLocaleString('en-GB')};count++;}
  });
  try{localStorage.setItem(key,JSON.stringify(marks));}catch{}
  toast(`${count} marks saved for ${subject} ✓`);
  addNotification({type:'grade',icon:'📝',title:'Assignment marked',body:`${subject}: ${count} students marked`,time:new Date().toLocaleString()});
}


// ── TEACHER: CREATE ASSIGNMENT ──────────────────────────────────────────
function showCreateAssignmentModal() {
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const myClasses=(t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
  const subjectOpts = Object.keys(LMS.quizBanks||{}).map(s=>`<option value="${s}" ${s===t.subject?'selected':''}>${s}</option>`).join('');
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:14px;"><div style="font-size:18px;font-weight:600;">📝 Create New Assignment</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
      <div style="grid-column:1/-1;"><label class="fi-label">Assignment title *</label><input class="fi" id="ca-title" placeholder="e.g. Quadratic Equations Practice Set"/></div>
      <div><label class="fi-label">Subject</label><select class="fi" id="ca-subject">${subjectOpts||`<option>${t.subject||'Mathematics'}</option>`}</select></div>
      <div><label class="fi-label">Target class</label>
        <select class="fi" id="ca-form">
          ${myClasses.length?myClasses.map(c=>`<option value="${c[0]}">Form ${c}</option>`).join(''):['1','2','3','4'].map(f=>`<option value="${f}">Form ${f}</option>`).join('')}
        </select></div>
      <div><label class="fi-label">Due date</label><input class="fi" type="date" id="ca-due"/></div>
      <div><label class="fi-label">Total marks</label><input class="fi" type="number" id="ca-marks" value="30" min="1"/></div>
      <div style="grid-column:1/-1;"><label class="fi-label">Instructions</label>
        <textarea class="fi" id="ca-instructions" rows="3" placeholder="e.g. Solve all questions showing full working. Submit as PDF or photo."></textarea></div>
    </div>
    <div style="border:2px dashed var(--border);border-radius:var(--radius);padding:16px;margin-bottom:14px;background:var(--bg);">
      <div style="font-size:13px;font-weight:600;margin-bottom:8px;">📎 Attach assignment document (optional)</div>
      <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">Upload a PDF or Word document for students to download</div>
      <input type="file" id="ca-file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        style="display:none;" onchange="previewAssignFile(this)"/>
      <button class="btn" onclick="document.getElementById('ca-file').click()">📂 Choose PDF or Word file</button>
      <div id="ca-file-preview" style="margin-top:10px;display:none;padding:10px;background:white;border-radius:8px;border:1px solid var(--border);font-size:12px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:20px;">📄</span>
          <div style="flex:1;">
            <div id="ca-file-name" style="font-weight:600;color:var(--primary);"></div>
            <div id="ca-file-size" style="color:var(--muted);font-size:11px;"></div>
          </div>
          <button class="btn btn-sm" onclick="clearAssignFile()" style="background:var(--red-lt);color:var(--red-dk);">X Remove</button>
        </div>
      </div>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createAssignment()">Publish assignment</button>
    </div>`;
}

function previewAssignFile(input) {
  const file = input.files[0];
  if (!file) return;
  const allowedExt = ['.pdf','.doc','.docx'];
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (!allowedExt.includes(ext)) { toast('Only PDF or Word files are allowed'); input.value=''; return; }
  const sizeMB = (file.size/1024/1024).toFixed(2);
  document.getElementById('ca-file-name').textContent = file.name;
  document.getElementById('ca-file-size').textContent = sizeMB + ' MB';
  document.getElementById('ca-file-preview').style.display='block';
}

function clearAssignFile() {
  document.getElementById('ca-file').value='';
  document.getElementById('ca-file-preview').style.display='none';
}

function createAssignment() {
  const title = document.getElementById('ca-title')?.value.trim();
  const due   = document.getElementById('ca-due')?.value;
  const marks = parseInt(document.getElementById('ca-marks')?.value)||30;
  const subject = document.getElementById('ca-subject')?.value;
  const form    = document.getElementById('ca-form')?.value;
  const instructions = document.getElementById('ca-instructions')?.value.trim();
  if (!title) { toast('Enter an assignment title'); return; }
  if (!due)   { toast('Select a due date'); return; }
  const fileInput = document.getElementById('ca-file');
  const file = fileInput?.files[0]||null;
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const newAssign = {
    id:'A'+Date.now(), subject: subject||t.subject||'Mathematics',
    form, title, dueDate: due, marks, instructions,
    teacher: t.name||currentUser?.name||'---',
    attachedFile: file ? file.name : null,
    submissions: 0, totalStudents: 20,
  };
  LMS.assignments.unshift(newAssign);
  if(typeof RBAC !== 'undefined') RBAC.log('assignment.create','Created: '+title);
  addNotification({type:'general',icon:'📝',title:'Assignment published',body:`${title} due ${due}`,time:new Date().toLocaleString()});
  toast('"'+title+'" published'+(file?' with attachment':'')+'!');
  closeModal();
  loadView('t-assignments');
}

// ── ADMIN: CREATE USER ACCOUNTS ────────────────────────────────────────
views['a-accounts'] = () => {
  const users = DB.users;
  const studentLogins = Object.entries(users).filter(([k,u])=>u.role==='student').length;
  const teacherLogins = Object.entries(users).filter(([k,u])=>u.role==='teacher').length;
  const parentLogins  = Object.entries(users).filter(([k,u])=>u.role==='parent').length;

  // Generate next student ID
  const studentIds = Object.keys(users).filter(k=>k.startsWith('SA/')).map(k=>parseInt(k.slice(3))).filter(n=>!isNaN(n));
  const nextNum = Math.max(0,...studentIds)+1;
  const nextId  = 'SA/'+String(nextNum).padStart(3,'0');

  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">User account management</div>
        <div class="page-sub">Create · Manage · Reset passwords · Assign IDs</div></div>
    </div>
  </div>
  <div class="metric-grid" style="margin-bottom:20px;">
    <div class="metric-card"><div class="metric-label">Student accounts</div><div class="metric-value">${studentLogins}</div></div>
    <div class="metric-card"><div class="metric-label">Parent accounts</div><div class="metric-value">${parentLogins}</div></div>
    <div class="metric-card"><div class="metric-label">Teacher accounts</div><div class="metric-value">${teacherLogins}</div></div>
    <div class="metric-card"><div class="metric-label">Next student ID</div><div class="metric-value" style="font-size:16px;">${nextId}</div></div>
  </div>

  <!-- Create new student account -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">➕ Create new student account</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:14px;">
      <div><label class="fi-label">Admission No. (auto-generated)</label>
        <div style="display:flex;gap:6px;">
          <input class="fi" id="new-acc-id" value="${nextId}" style="flex:1;font-weight:600;"/>
          <button class="btn btn-sm" onclick="document.getElementById('new-acc-id').value='SA/'+String(Math.floor(Math.random()*900)+100)">🔀</button>
        </div>
      </div>
      <div><label class="fi-label">Full name</label><input class="fi" id="new-acc-name" placeholder="Surname, Firstname"/></div>
      <div><label class="fi-label">Form / Class</label><select class="fi" id="new-acc-form">${DB.classes.map(c=>`<option value="${c.id}">Form ${c.id}</option>`).join('')}</select></div>
      <div><label class="fi-label">Password (default)</label>
        <div style="display:flex;gap:6px;">
          <input class="fi" id="new-acc-pass" value="pass${String(nextNum).padStart(3,'0')}" style="flex:1;"/>
          <button class="btn btn-sm" onclick="document.getElementById('new-acc-pass').value='pass'+Math.random().toString(36).slice(2,8)">🔀</button>
        </div>
      </div>
      <div><label class="fi-label">Parent/Guardian name</label><input class="fi" id="new-acc-parent" placeholder="Mr./Mrs. Surname"/></div>
      <div><label class="fi-label">Phone</label><input class="fi" id="new-acc-phone" placeholder="07XX XXX XXX" type="tel"/></div>
    </div>
    <div style="display:flex;gap:8px;align-items:center;">
      <button class="btn btn-primary" onclick="createStudentAccount()">✅ Create account</button>
      <button class="btn" onclick="printCredentials()">🖨️ Print login card</button>
      <div style="font-size:11px;color:var(--muted);margin-left:8px;">Student will log in with their Admission No. and the password above.</div>
    </div>
    <div id="account-created-msg" style="display:none;margin-top:12px;"></div>
  </div>

  <!-- Reset password -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">🔑 Reset password</div></div>
    <div style="display:flex;gap:10px;align-items:flex-end;max-width:540px;">
      <div style="flex:1;"><label class="fi-label">Student / Staff ID</label><input class="fi" id="reset-uid" placeholder="e.g. SA/001 or staff07"/></div>
      <div style="flex:1;"><label class="fi-label">New password</label><input class="fi" id="reset-pass" placeholder="New password (min 6 chars)"/></div>
      <button class="btn btn-primary" onclick="adminResetPassword()">Reset</button>
    </div>
  </div>

  <!-- User table with filter -->
  <div class="card">
    <div class="card-hdr">
      <div class="card-title">All accounts (${Object.keys(users).length})</div>
      <div style="display:flex;gap:8px;">
        <select class="fi" id="acc-filter-role" style="width:130px;font-size:12px;padding:5px 8px;" onchange="filterAccounts()">
          <option value="">All roles</option><option value="student">Students</option><option value="parent">Parents</option><option value="teacher">Teachers</option><option value="admin">Admin</option>
        </select>
        <input class="fi" id="acc-search" placeholder="Search ID or name..." style="width:180px;font-size:12px;" oninput="filterAccounts()"/>
      </div>
    </div>
    <table id="accounts-table">
      <tr><th>ID</th><th>Name</th><th>Role</th><th>Password</th><th>Details</th><th></th></tr>
      ${Object.entries(users).slice(0,50).map(([k,u])=>`<tr data-role="${u.role||''}" data-search="${k} ${u.name||''}">
        <td style="font-size:12px;font-weight:600;">${k}</td>
        <td style="font-weight:500;">${u.name||'—'}</td>
        <td><span class="badge ${u.role==='student'?'b-blue':u.role==='teacher'?'b-green':u.role==='parent'?'b-purple':'b-amber'}">${u.role||'—'}</span></td>
        <td><code style="font-size:11px;background:var(--bg);padding:2px 6px;border-radius:4px;">${u.pass||'—'}</code></td>
        <td style="font-size:11px;color:var(--muted);">${u.form?'Form '+u.form:u.subject||u.dept||u.title||'—'}</td>
        <td><button class="btn btn-sm" onclick="quickResetPassword('${k}')">Reset</button></td>
      </tr>`).join('')}
    </table>
    <div style="font-size:11px;color:var(--hint);margin-top:8px;">Showing first 50 accounts. Use search to find specific users.</div>
  </div>`;
};

function createStudentAccount() {
  const id     = document.getElementById('new-acc-id')?.value.trim();
  const name   = document.getElementById('new-acc-name')?.value.trim();
  const form   = document.getElementById('new-acc-form')?.value;
  const pass   = document.getElementById('new-acc-pass')?.value.trim();
  const parent = document.getElementById('new-acc-parent')?.value.trim();
  const phone  = document.getElementById('new-acc-phone')?.value.trim();
  if (!id||!name||!pass) { toast('Admission No., name and password are required'); return; }
  const users = DB.users;
  if (users[id]) { toast('ID '+id+' already exists'); return; }
  // Add to users
  const ini = name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  users[id] = { pass, role:'student', name, initials:ini, form, email:id.replace('/','').toLowerCase()+'@sunrise.ac.ke', phone:phone||'', photo:'' };
  // Also add parent account
  const pidNum = id.split('/')[1];
  const pid    = 'P/'+pidNum;
  if (!users[pid] && parent) users[pid] = { pass:'parent'+pidNum, role:'parent', name:parent, initials:'P'+name[0], childId:id, email:'parent'+pidNum+'@gmail.com', phone:phone||'' };
  DB.users = users;
  // Add to students list
  const students = DB.students;
  if (!students.find(s=>s.id===id)) {
    students.push({ id, name, form, gpa:0, attend:0, status:'Active', parent:parent||'—', phone:phone||'', email:users[id].email, photo:'', initials:ini, dob:'', gender:'M' });
    DB.students = students;
  }
  const msg = document.getElementById('account-created-msg');
  if (msg) {
    msg.style.display='block';
    msg.innerHTML=`<div style="background:var(--green-lt);border-radius:8px;padding:12px 16px;">
      <div style="font-size:13px;font-weight:600;color:var(--green-dk);margin-bottom:6px;">✅ Account created successfully!</div>
      <div style="font-size:12px;color:var(--muted);">
        <strong>Student ID:</strong> ${id} &nbsp;·&nbsp; <strong>Password:</strong> ${pass}<br/>
        <strong>Parent ID:</strong> ${pid} &nbsp;·&nbsp; <strong>Parent Password:</strong> parent${pidNum}<br/>
        <span style="color:var(--hint);">Share these credentials securely with the student and parent.</span>
      </div>
      <button class="btn btn-sm btn-primary" style="margin-top:8px;" onclick="printLoginCard('${id}','${name}','${pass}','${pid}','parent${pidNum}','${form}')">🖨️ Print login card</button>
    </div>`;
  }
  toast(`Account created for ${name} (${id}) ✓`);
  addNotification({type:'general',icon:'👤',title:'New student account: '+name,body:`ID: ${id} · Form ${form} · Password: ${pass}`,time:new Date().toLocaleString()});
}

function adminResetPassword() {
  const uid  = document.getElementById('reset-uid')?.value.trim();
  const pass = document.getElementById('reset-pass')?.value.trim();
  if (!uid||!pass) { toast('Enter ID and new password'); return; }
  if (pass.length<6) { toast('Password must be at least 6 characters'); return; }
  const users = DB.users;
  if (!users[uid]) { toast('User "'+uid+'" not found'); return; }
  users[uid].pass = pass;
  DB.users = users;
  toast(`Password reset for ${uid} ✓`);
}

function quickResetPassword(uid) {
  const newPass = 'pass'+Math.random().toString(36).slice(2,8);
  const users = DB.users;
  if (users[uid]) { users[uid].pass=newPass; DB.users=users; toast(`New password for ${uid}: ${newPass} (copy this!}`); }
}

function filterAccounts() {
  const role = document.getElementById('acc-filter-role')?.value.toLowerCase();
  const q    = document.getElementById('acc-search')?.value.toLowerCase();
  document.querySelectorAll('#accounts-table tbody tr').forEach(r=>{
    const rRole=r.dataset.role||''; const rSearch=(r.dataset.search||'').toLowerCase();
    const matchRole=!role||rRole===role; const matchQ=!q||rSearch.includes(q);
    r.style.display=(matchRole&&matchQ)?'':'none';
  });
}

function printLoginCard(studentId, name, studentPass, parentId, parentPass, form) {
  const win=window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Login Card — ${name}</title>
  <style>*{box-sizing:border-box;margin:0;padding:0;}body{font-family:Arial,sans-serif;padding:30px;max-width:420px;}
  .card{border:2px solid #185FA5;border-radius:12px;padding:20px;margin-bottom:16px;}
  h2{color:#185FA5;font-size:16px;margin-bottom:12px;}
  .row{display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #eee;font-size:13px;}
  .val{font-weight:700;font-family:monospace;font-size:14px;color:#185FA5;}
  .warn{font-size:11px;color:#e00;margin-top:8px;}
  @media print{body{padding:10px;}}</style></head><body>
  <div class="card">
    <h2>🎓 Sunrise Academy — Student Login</h2>
    ${[['Student Name',name],['Admission No.',studentId],['Form',form],['Login ID',studentId],['Password',studentPass]].map(([l,v])=>`<div class="row"><span>${l}</span><span class="val">${v}</span></div>`).join('')}
    <div class="warn">⚠️ Keep this card safe. Change your password on first login.</div>
  </div>
  <div class="card">
    <h2>👨‍👩 Parent Login</h2>
    ${[['Parent ID',parentId],['Password',parentPass],['Portal URL','sunrise.ac.ke/portal']].map(([l,v])=>`<div class="row"><span>${l}</span><span class="val">${v}</span></div>`).join('')}
  </div>
  <div style="font-size:11px;color:#999;text-align:center;margin-top:10px;">Sunrise Academy · ${new Date().toLocaleDateString()}</div>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

function printCredentials() {
  const id=document.getElementById('new-acc-id')?.value;
  const name=document.getElementById('new-acc-name')?.value;
  const pass=document.getElementById('new-acc-pass')?.value;
  const form=document.getElementById('new-acc-form')?.value;
  if(!id||!name){toast('Create the account first');return;}
  const pidNum=id.split('/')[1]||'001';
  printLoginCard(id,name,pass,'P/'+pidNum,'parent'+pidNum,form);
}

// ── LIBRARY WITH BORROW BUTTON ────────────────────────────────────────
views['s-library'] = () => {
  const sid = currentUser?.id||'SA/001';
  const myLoans = Library.getStudentLoans(sid).filter(l=>!l.returned);
  const canBorrow = Library.canBorrow(sid);
  return `<div class="page-header"><div class="page-title">📖 Library</div>
    <div class="page-sub">${DB.books.length} titles · You have ${myLoans.length}/3 books borrowed</div>
  </div>
  <!-- My loans -->
  ${myLoans.length?`<div class="card" style="margin-bottom:16px;background:var(--blue-lt);border-color:var(--blue);">
    <div class="card-hdr" style="margin-bottom:10px;"><div class="card-title" style="color:var(--blue-dk);">📚 My borrowed books (${myLoans.length})</div></div>
    <table><tr><th>Book</th><th>Borrowed</th><th>Due date</th><th>Status</th><th></th></tr>
      ${myLoans.map(l=>{const overdue=l.dueTimestamp<Date.now();return`<tr>
        <td style="font-weight:500;">${l.bookTitle}</td>
        <td style="font-size:11px;">${l.borrowed}</td>
        <td style="font-size:11px;${overdue?'color:var(--red-dk);font-weight:600;':''};">${l.due}${overdue?' ⚠️ OVERDUE':''}</td>
        <td><span class="badge ${overdue?'b-red':'b-green'}">${overdue?'Overdue':'On loan'}</span></td>
        <td><button class="btn btn-sm" onclick="returnMyBook('${l.id}')">Return</button></td>
      </tr>`;}).join('')}
    </table>
  </div>`:''}
  ${!canBorrow?`<div class="card" style="margin-bottom:14px;background:var(--amber-lt);border-color:var(--amber);"><div style="font-size:13px;color:var(--amber-dk);">⚠️ You have reached the maximum of 3 borrowed books. Return a book to borrow more.</div></div>`:''}
  <div class="card" style="padding:12px 16px;margin-bottom:14px;">
    <input class="fi" placeholder="Search books by title, author or category..." oninput="filterBooks(this.value)"/>
  </div>
  <div class="card"><div class="card-hdr"><div class="card-title">Available books</div><span class="badge b-blue">${DB.books.length} titles</span></div>
    <table id="books-table">
      <tr><th>Title</th><th>Author</th><th>Category</th><th>Available</th><th></th></tr>
      ${DB.books.map(b=>`<tr>
        <td style="font-weight:500;">${b.title}</td>
        <td style="font-size:12px;color:var(--muted);">${b.author}</td>
        <td><span class="badge b-purple" style="font-size:10px;">${b.category}</span></td>
        <td>${b.available>0?`<span class="badge b-green">${b.available}/${b.copies}</span>`:`<span class="badge b-red">None available</span>`}</td>
        <td>
          ${b.available>0&&canBorrow?`<button class="btn btn-sm btn-primary" onclick="borrowBook('${b.id}','${sid}')">📚 Borrow</button>`
            :b.available<=0?`<button class="btn btn-sm" onclick="reserveBook('${b.id}','${sid}')">🔔 Reserve</button>`
            :`<button class="btn btn-sm" disabled style="opacity:.4;">Max reached</button>`}
        </td>
      </tr>`).join('')}
    </table>
  </div>`;
};

function borrowBook(bookId, studentId) {
  const result = Library.borrowBook(bookId, studentId);
  if (result) loadView('s-library');
}
function reserveBook(bookId, studentId) {
  Library.reserveBook(bookId, studentId);
}
function returnMyBook(loanId) {
  const result = Library.returnBook(loanId);
  if (result) { loadView('s-library'); }
}

// Admin library view with full loan management
views['a-library'] = () => {
  const allLoans = Library.getLoans();
  const activeLoans = allLoans.filter(l=>!l.returned);
  const overdue = Library.getOverdue();
  return `<div class="page-header"><div class="page-title">Library management</div>
    <div class="page-sub">${DB.books.length} titles · ${activeLoans.length} active loans · ${overdue.length} overdue</div>
  </div>
  ${overdue.length?`<div class="card" style="margin-bottom:16px;background:var(--red-lt);border-color:var(--red);">
    <div class="card-hdr" style="margin-bottom:10px;"><div class="card-title" style="color:var(--red-dk);">⚠️ Overdue books (${overdue.length})</div>
      <button class="btn btn-sm" onclick="toast('Overdue SMS reminders sent to ${overdue.length} students ✓')">📱 Send reminders</button>
    </div>
    <table><tr><th>Book</th><th>Student</th><th>Form</th><th>Due</th><th>Days overdue</th><th>Fine</th><th></th></tr>
      ${overdue.map(l=>{const days=Math.floor((Date.now()-l.dueTimestamp)/86400000);return`<tr>
        <td style="font-weight:500;">${l.bookTitle}</td><td>${l.studentName}</td><td>${l.form}</td>
        <td style="color:var(--red-dk);font-weight:500;">${l.due}</td>
        <td><span class="badge b-red">${days} days</span></td>
        <td style="font-weight:600;color:var(--red-dk);">KES ${days*5}</td>
        <td><button class="btn btn-sm" onclick="adminReturnBook('${l.id}')">Return</button></td>
      </tr>`;}).join('')}
    </table>
  </div>`:''}
  <div class="card" style="padding:12px 16px;margin-bottom:14px;">
    <input class="fi" placeholder="Search books..." oninput="filterBooks(this.value)"/>
  </div>
  <div class="card" style="margin-bottom:16px;"><div class="card-hdr"><div class="card-title">Book catalogue</div><span class="badge b-blue">${DB.books.length} titles</span></div>
    <table id="books-table"><tr><th>ID</th><th>Title</th><th>Author</th><th>Category</th><th>Copies</th><th>Available</th><th></th></tr>
      ${DB.books.map(b=>`<tr><td style="font-size:11px;color:var(--hint);">${b.id}</td><td style="font-weight:500;">${b.title}</td><td style="font-size:12px;color:var(--muted);">${b.author}</td>
        <td><span class="badge b-purple" style="font-size:10px;">${b.category}</span></td><td>${b.copies}</td>
        <td>${b.available>0?`<span class="badge b-green">${b.available}</span>`:`<span class="badge b-red">0</span>`}</td>
        <td><button class="btn btn-sm" onclick="issueBookModal('${b.id}')">Issue to student</button></td></tr>`).join('')}
    </table>
  </div>
  <div class="card"><div class="card-hdr"><div class="card-title">Active loans (${activeLoans.length})</div></div>
    ${activeLoans.length?`<table><tr><th>Book</th><th>Student</th><th>Form</th><th>Borrowed</th><th>Due</th><th>Status</th><th></th></tr>
      ${activeLoans.map(l=>{const overdue=l.dueTimestamp<Date.now();return`<tr>
        <td style="font-weight:500;">${l.bookTitle}</td><td>${l.studentName}</td><td>${l.form}</td>
        <td style="font-size:11px;">${l.borrowed}</td>
        <td style="${overdue?'color:var(--red-dk);font-weight:600;':''}font-size:11px;">${l.due}${overdue?' ⚠️':''}</td>
        <td><span class="badge ${overdue?'b-red':'b-green'}">${overdue?'Overdue':'Active'}</span></td>
        <td><button class="btn btn-sm" onclick="adminReturnBook('${l.id}')">Return</button></td>
      </tr>`;}).join('')}
    </table>`:`<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No active loans</p>`}
  </div>`;
};

function adminReturnBook(loanId) {
  const result = Library.returnBook(loanId);
  if (result) { toast(`Returned. Fine: KES ${result.fine}`); loadView('a-library'); }
}

function issueBookModal(bookId) {
  const book = DB.books.find(b=>b.id===bookId);
  if (!book||book.available<=0) { toast('No copies available'); return; }
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:16px;font-size:18px;font-weight:600;">📚 Issue: ${book.title}</div>
    <div style="margin-bottom:14px;"><label class="fi-label">Select student</label>
      <select class="fi" id="issue-student">
        <option value="">— Select student —</option>
        ${DB.students.filter(s=>s.status!=='Transferred').map(s=>`<option value="${s.id}">${s.name} (Form ${s.form})</option>`).join('')}
      </select>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="issueBook('${bookId}')">Issue book</button>
    </div>`;
}

function issueBook(bookId) {
  const sid = document.getElementById('issue-student')?.value;
  if (!sid) { toast('Select a student'); return; }
  closeModal();
  const result = Library.borrowBook(bookId, sid);
  if (result) loadView('a-library');
}

// ── PARENT DASHBOARD — properly using childId ──────────────────────────
views['p-dash'] = () => {
  const child  = DB.students.find(s=>s.id===currentUser?.childId)||DB.students[0]||{};
  const cls    = DB.classes.find(c=>c.id===child.form)||{};
  const grades = generateGrades(child.id||'SA/001');
  const quizRes= LMS.getStudentResults(child.id||'SA/001');
  const subs   = LMS.getSubmissions(child.id||'SA/001');
  const allA   = LMS.assignments.filter(a=>a.form===child.form?.[0]);
  const pending= allA.filter(a=>!subs.find(x=>x.assignmentId===a.id));
  const feeSumm= FeeManager.getSummary(child.id||'SA/001');
  const quizAvg= quizRes.length?Math.round(quizRes.reduce((a,r)=>a+r.pct,0)/quizRes.length):null;
  const meanScore= grades.length?Math.round(grades.reduce((a,g)=>a+g.pct,0)/grades.length):0;
  return `<div class="page-header">
    <div class="page-title">Welcome, ${currentUser?.name||'Parent'}</div>
    <div class="page-sub">Viewing: <strong>${child.name||'—'}</strong> · Form ${child.form||'—'} · Class Teacher: ${cls.classTeacherName||'—'}</div>
  </div>
  <div class="metric-grid">
    ${mCard('GPA',child.gpa||'—',meanScore?'Mean: '+meanScore+'%':'',(child.gpa||0)>=3.0)}
    ${mCard('Attendance',(child.attend||0)+'%',(child.attend||0)>=85?'Good standing':'Needs attention',(child.attend||0)>=85)}
    ${mCard('Fee Balance','KES '+Math.round(feeSumm.balance/1000)+'k','Due 30 Mar',feeSumm.balance===0)}
    ${mCard('Pending work',pending.length,pending.length===0?'All submitted ✓':'Assignments due',pending.length===0)}
  </div>
  <div class="two-col">
    <div class="card"><div class="card-hdr"><div class="card-title">Academic performance</div></div>
      ${grades.map(g=>progRow(g.subject,g.pct,g.color,`<span class="badge ${gc(g.grade)}" style="min-width:32px;text-align:center;">${g.grade}</span>`)).join('')}
    </div>
    <div class="card">
      <div class="card-hdr"><div class="card-title">Online assessments</div></div>
      ${quizRes.length?`<div style="margin-bottom:12px;"><div style="font-size:12px;font-weight:600;color:var(--muted);margin-bottom:6px;">Quiz results (avg: ${quizAvg}%)</div>
        ${quizRes.slice(0,4).map(r=>`<div class="prog-row"><div class="prog-label" style="width:100px;">${r.subject.split(' ')[0]}</div><div class="prog-track"><div class="prog-fill" style="width:${r.pct}%;background:${r.pct>=70?'var(--green)':r.pct>=50?'var(--blue)':'var(--red)'};"></div></div><div class="prog-val">${r.pct}%</div><span class="badge ${r.pct>=70?'b-green':r.pct>=50?'b-blue':'b-red'}" style="font-size:10px;">${r.grade}</span></div>`).join('')}
      </div>`:'<p style="color:var(--muted);font-size:12px;">No quizzes taken yet</p>'}
      <div style="font-size:12px;color:var(--muted);margin-top:8px;">
        ${subs.length}/${allA.length} assignments submitted
        ${pending.length?`<span style="color:var(--amber-dk);font-weight:500;"> · ${pending.length} pending</span>`:''}
      </div>
    </div>
  </div>
  <div class="two-col">
    <div class="card"><div class="card-hdr"><div class="card-title">Fee summary</div></div>
      ${[['Total fees',`KES ${feeSumm.total.toLocaleString()}`],['Amount paid',`KES ${feeSumm.paid.toLocaleString()}`],['Balance',`KES ${feeSumm.balance.toLocaleString()}`]].map(([l,v])=>`<div class="fee-row"><div style="font-size:13px;">${l}</div><div style="font-size:15px;font-weight:500;">${v}</div></div>`).join('')}
      ${feeSumm.payments.slice(0,2).map(p=>`<div style="font-size:11px;color:var(--hint);padding:4px 0;">${p.date} · ${p.method} · KES ${Number(p.amount).toLocaleString()} · <span class="badge b-green" style="font-size:9px;">✓</span></div>`).join('')}
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Timetable</div></div>
      ${ttHTML((cls.timetable||[]).slice(0,4))}
    </div>
  </div>
  <div class="card"><div class="card-hdr"><div class="card-title">Announcements</div></div>${annHTML()}</div>`;
};

// ── FEES WITH RECEIPT GENERATION ──────────────────────────────────────
views['s-fees'] = () => {
  const s     = DB.students.find(x=>x.id===currentUser?.id)||{id:'SA/001',phone:''};
  const summ  = FeeManager.getSummary(s.id);
  return `<div class="page-header"><div class="page-title">Fees &amp; payments</div><div class="page-sub">Academic Year 2026</div></div>
  <div class="metric-grid">
    ${mCard('Total (year)','KES 135k','')}
    ${mCard('Amount paid','KES '+Math.round(summ.paid/1000)+'k','KES '+summ.paid.toLocaleString(),true)}
    ${mCard('Balance','KES '+Math.round(summ.balance/1000)+'k',summ.balance>0?'Due 30 Mar':'Fully paid ✓',summ.balance===0)}
    ${mCard('Next due','30 Mar','')}
  </div>
  <!-- Fee statements -->
  <div class="card"><div class="card-hdr"><div class="card-title">Fee statements</div></div>
    ${DB.fees.map(f=>`<div class="fee-row">
      <div><div style="font-size:14px;font-weight:500;">${f.term}</div><div style="font-size:12px;color:var(--muted);">Due: ${f.due} ${f.mode?'· '+f.mode:''}</div></div>
      <div style="text-align:right;"><div style="font-size:13px;">KES ${f.amount.toLocaleString()}</div><div style="font-size:12px;color:var(--muted);">Paid: KES ${f.paid.toLocaleString()}</div></div>
      <span class="badge ${f.status==='Paid'?'b-green':f.status==='Partial'?'b-amber':'b-gray'}">${f.status}</span>
    </div>`).join('')}
  </div>
  <!-- Payment tabs -->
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
        <div style="font-size:13px;font-weight:600;color:var(--blue-dk);margin-bottom:8px;">🏦 Equity Bank Kenya</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;">
          ${[['Account Name','Sunrise Academy'],['Account No.','0100123456789'],['Bank','Equity Bank'],['Branch','Nairobi CBD'],['Swift','EQBLKENA'],['Reference',s.id]].map(([l,v])=>`<div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div><div style="font-weight:500;">${v}</div></div>`).join('')}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:480px;margin-bottom:12px;">
        ${fiG('Amount (KES)','bank-amount','e.g. 15000','number','')}
        ${fiG('Transaction / Slip No.','bank-ref','e.g. TXN123456','')}
      </div>
      <button class="btn btn-primary" onclick="submitAltPayment('bank','${s.id}','${s.name||'Student'}','${s.form||'—'}')">🏦 Submit bank payment</button>
    </div>
    <div id="pay-airtel" style="display:none;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:480px;margin-bottom:12px;">
        ${fiG('Airtel Phone','airtel-phone','07XX XXX XXX','tel',s.phone||'')}
        ${fiG('Amount (KES)','airtel-amount','e.g. 15000','number','')}
      </div>
      <div style="background:var(--red-lt);border-radius:var(--radius);padding:10px 14px;margin-bottom:12px;font-size:12px;color:var(--red-dk);max-width:480px;">
        📲 Airtel Money prompt will be sent to your phone.<br/><strong>Paybill: 654321 · Account: ${s.id}</strong>
      </div>
      <button class="btn" style="background:#E00000;color:white;border-color:#E00000;" onclick="submitAltPayment('airtel','${s.id}','${s.name||'Student'}','${s.form||'—'}')">🔴 Pay with Airtel Money</button>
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
      <button class="btn btn-primary" onclick="submitAltPayment('cheque','${s.id}','${s.name||'Student'}','${s.form||'—'}')">📄 Submit cheque details</button>
    </div>
  </div>
  <!-- Payment history with receipts -->
  <div class="card">
    <div class="card-hdr"><div class="card-title">Payment history</div>
      <button class="btn btn-sm" onclick="FeeManager.exportPaymentsExcel()">📥 Export</button>
    </div>
    <div id="pay-log">${renderPaymentHistory(s.id)}</div>
  </div>`;
};

function renderPaymentHistory(studentId) {
  const payments = FeeManager.getPayments(studentId);
  if (!payments.length) return '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No payments recorded yet</p>';
  return `<table><tr><th>Receipt No.</th><th>Date</th><th>Amount</th><th>Method</th><th>Term</th><th>Status</th><th></th></tr>
    ${payments.map(p=>`<tr>
      <td style="font-size:11px;color:var(--hint);font-family:monospace;">${p.receiptNo||'—'}</td>
      <td style="font-size:11px;">${p.date||'—'}</td>
      <td style="font-weight:600;">KES ${Number(p.amount||0).toLocaleString()}</td>
      <td><span class="badge ${p.method==='M-Pesa'?'b-green':p.method==='Bank'?'b-blue':p.method==='Airtel Money'?'b-red':'b-gray'}">${p.method||'—'}</span></td>
      <td style="font-size:11px;">${p.term||'—'}</td>
      <td><span class="badge b-green">${p.status||'Confirmed'}</span></td>
      <td><button class="btn btn-sm" onclick="FeeManager.generateReceipt(${JSON.stringify(p).replace(/"/g,"'")})">🧾 Receipt</button></td>
    </tr>`).join('')}
  </table>`;
}

// Admin manual fee recording
views['a-fee-record'] = () => `
  <div class="page-header"><div class="page-title">Record fee payment</div><div class="page-sub">Admin manual entry · Auto-generates receipt</div></div>
  <div class="card" style="max-width:600px;">
    <div class="card-hdr"><div class="card-title">Record new payment</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
      <div><label class="fi-label">Student</label>
        <select class="fi" id="rec-student" onchange="updateRecordForm()">
          <option value="">— Select student —</option>
          ${DB.students.filter(s=>s.status!=='Transferred').map(s=>`<option value="${s.id}">${s.name} (${s.id} · Form ${s.form})</option>`).join('')}
        </select>
      </div>
      <div><label class="fi-label">Amount (KES)</label><input class="fi" type="number" id="rec-amount" placeholder="e.g. 15000"/></div>
      <div><label class="fi-label">Payment method</label>
        <select class="fi" id="rec-method">
          <option value="M-Pesa">M-Pesa</option><option value="Bank">Bank Transfer</option>
          <option value="Airtel Money">Airtel Money</option><option value="Cheque">Cheque</option><option value="Cash">Cash</option>
        </select>
      </div>
      <div><label class="fi-label">Reference / Transaction No.</label><input class="fi" id="rec-ref" placeholder="e.g. QJK2HY7ABC or CHQ/0012"/></div>
      <div><label class="fi-label">Term</label>
        <select class="fi" id="rec-term">
          <option value="Term 1 2026">Term 1 2026</option><option value="Term 2 2026" selected>Term 2 2026</option><option value="Term 3 2026">Term 3 2026</option>
        </select>
      </div>
      <div><label class="fi-label">Notes (optional)</label><input class="fi" id="rec-notes" placeholder="Any notes..."/></div>
    </div>
    <div style="display:flex;gap:8px;">
      <button class="btn btn-primary" onclick="recordFeePayment()">✅ Record payment & generate receipt</button>
      <button class="btn" onclick="ExcelExport.studentsCSV()">📥 Export all fees</button>
    </div>
    <div id="rec-result" style="margin-top:14px;"></div>
  </div>
  <!-- Recent payments -->
  <div class="card" style="margin-top:18px;">
    <div class="card-hdr"><div class="card-title">Recent payments</div>
      <button class="btn btn-sm" onclick="FeeManager.exportPaymentsExcel()">📥 Export Excel</button>
    </div>
    <div id="all-payments-table">${renderAllPayments()}</div>
  </div>`;

function renderAllPayments() {
  const payments = FeeManager.getAllPayments().slice(0,20);
  if (!payments.length) return '<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No payments recorded yet</p>';
  return `<table><tr><th>Receipt No.</th><th>Student</th><th>Form</th><th>Amount</th><th>Method</th><th>Term</th><th>Date</th><th>Recorded by</th><th></th></tr>
    ${payments.map(p=>`<tr>
      <td style="font-size:11px;font-family:monospace;color:var(--hint);">${p.receiptNo||'—'}</td>
      <td style="font-weight:500;">${p.studentName||'—'}</td><td>${p.form||'—'}</td>
      <td style="font-weight:600;">KES ${Number(p.amount||0).toLocaleString()}</td>
      <td><span class="badge ${p.method==='M-Pesa'?'b-green':p.method==='Bank'?'b-blue':'b-gray'}">${p.method||'—'}</span></td>
      <td style="font-size:11px;">${p.term||'—'}</td>
      <td style="font-size:11px;">${p.date||'—'}</td>
      <td style="font-size:11px;color:var(--muted);">${p.recordedBy||'—'}</td>
      <td><button class="btn btn-sm" onclick="FeeManager.generateReceipt(${JSON.stringify(p).replace(/"/g,"'").replace(/'/g,'&#39;')})">🧾</button></td>
    </tr>`).join('')}
  </table>`;
}

function recordFeePayment() {
  const studentId = document.getElementById('rec-student')?.value;
  const amount    = document.getElementById('rec-amount')?.value;
  const method    = document.getElementById('rec-method')?.value;
  const ref       = document.getElementById('rec-ref')?.value.trim();
  const term      = document.getElementById('rec-term')?.value;
  if (!studentId||!amount||!method) { toast('Fill in student, amount and payment method'); return; }
  const student = DB.students.find(s=>s.id===studentId);
  const payment = FeeManager.recordPayment({ studentId, studentName:student?.name||'—', form:student?.form||'—', amount, method, reference:ref, term, recordedBy:currentUser?.name||'Admin' });
  const res = document.getElementById('rec-result');
  if (res) {
    res.innerHTML=`<div style="background:var(--green-lt);border-radius:8px;padding:12px 16px;">
      <div style="font-size:13px;font-weight:600;color:var(--green-dk);">✅ Payment recorded!</div>
      <div style="font-size:12px;color:var(--muted);margin-top:4px;"><strong>Receipt:</strong> ${payment.receiptNo} · <strong>KES ${Number(payment.amount).toLocaleString()}</strong> · ${payment.method}</div>
      <button class="btn btn-sm btn-primary" style="margin-top:8px;" onclick="FeeManager.generateReceipt(${JSON.stringify(payment).replace(/"/g,"'")})">🧾 Print receipt</button>
    </div>`;
  }
  addNotification({type:'fee',icon:'💳',title:'Payment recorded: '+student?.name,body:`KES ${Number(amount).toLocaleString()} via ${method} · ${payment.receiptNo}`,time:new Date().toLocaleString()});
  const tbl=document.getElementById('all-payments-table'); if(tbl) tbl.innerHTML=renderAllPayments();
  toast(`Payment of KES ${Number(amount).toLocaleString()} recorded for ${student?.name||studentId} ✓`);
}

function updateRecordForm() {}
