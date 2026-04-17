// ═══════════════════════════════════════════════════════════════════════
//  VIEWS3.JS  —  Advanced feature views: ERD, RBAC, Lesson Plans,
//  Accountant, Teacher Performance, Chatbot, Cumulative Grades,
//  Parent→Teacher messaging, Bulk SMS, Leave/Substitution,
//  Admin live stats, Timetable save confirm
// ═══════════════════════════════════════════════════════════════════════

// ── HELPER: grade letter from percentage ─────────────────────────────
function pctToGrade(p){return p>=80?'A':p>=75?'A-':p>=70?'B+':p>=65?'B':p>=60?'B-':p>=55?'C+':p>=50?'C':p>=45?'C-':p>=40?'D+':'D';}

// ══════════════════════════════════════════════════════════════════════
// 1. ERD DIAGRAM (Entity Relationship Diagram)
// ══════════════════════════════════════════════════════════════════════
views['a-erd'] = () => {
  const ents = ERD_SCHEMA.entities;
  const rels = ERD_SCHEMA.relationships;
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">🗃️ Entity Relationship Diagram</div>
        <div class="page-sub">${ents.length} entities · ${rels.length} relationships · Full school database schema</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm" onclick="document.getElementById('erd-view').style.display='block';document.getElementById('erd-schema').style.display='none'">📊 Visual ERD</button>
        <button class="btn btn-sm btn-primary" onclick="document.getElementById('erd-view').style.display='none';document.getElementById('erd-schema').style.display='block'">📋 Schema tables</button>
      </div>
    </div>
  </div>

  <!-- Visual ERD -->
  <div id="erd-view" style="display:none;">
    <div class="card" style="overflow-x:auto;">
      <div class="card-hdr"><div class="card-title">Visual entity map</div><div style="font-size:11px;color:var(--muted);">Colour = module group</div></div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;padding:8px 0;">
        ${ents.map(e=>`<div style="border:2px solid ${e.color};border-radius:8px;min-width:160px;overflow:hidden;">
          <div style="background:${e.color};color:white;padding:6px 10px;font-size:12px;font-weight:700;">${e.name}</div>
          <div style="padding:6px 10px;background:white;">
            ${e.fields.slice(0,5).map(f=>`<div style="font-size:10px;color:${f.includes('PK')?'#185FA5':f.includes('FK')?'#27500A':'#444'};padding:1px 0;font-family:monospace;">${f}</div>`).join('')}
            ${e.fields.length>5?`<div style="font-size:10px;color:var(--hint);">+${e.fields.length-5} more...</div>`:''}
          </div>
        </div>`).join('')}
      </div>
    </div>
    <div class="card" style="margin-top:14px;">
      <div class="card-hdr"><div class="card-title">Relationships</div></div>
      <table><tr><th>From</th><th>Type</th><th>To</th><th>Description</th></tr>
        ${rels.map(r=>`<tr>
          <td style="font-weight:600;color:#185FA5;">${r.from}</td>
          <td><span class="badge ${r.type==='M:1'?'b-blue':r.type==='M:N'?'b-purple':'b-green'}">${r.type}</span></td>
          <td style="font-weight:600;color:#27500A;">${r.to}</td>
          <td style="font-size:12px;color:var(--muted);">${r.from} ${r.label} ${r.to}</td>
        </tr>`).join('')}
      </table>
    </div>
  </div>

  <!-- Schema Tables -->
  <div id="erd-schema">
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;">
      ${ents.map(e=>`<div class="card" style="border-top:3px solid ${e.color};">
        <div style="font-size:14px;font-weight:700;color:${e.color};margin-bottom:8px;">📋 ${e.name}</div>
        <div style="font-family:monospace;font-size:11px;">
          ${e.fields.map(f=>`<div style="display:flex;gap:8px;padding:2px 0;border-bottom:0.5px solid var(--border);">
            <span style="color:${f.includes('PK')?'#185FA5':f.includes('FK')?'#27500A':'#444'};flex:1;">${f.split(' (')[0]}</span>
            ${f.includes('(')
              ? `<span style="color:var(--hint);font-size:10px;">${f.match(/\(([^)]+)\)/)?.[1]||''}</span>`
              : ''}
          </div>`).join('')}
        </div>
      </div>`).join('')}
    </div>
  </div>`;
};

// ══════════════════════════════════════════════════════════════════════
// 2. RBAC — Role & Permission Management
// ══════════════════════════════════════════════════════════════════════
views['a-rbac'] = () => {
  const customRoles = RBAC.getCustomRoles();
  const auditLogs   = RBAC.getAuditLogs().slice(0,20);
  const sessions    = RBAC.getSessions().slice(0,20);
  const allPerms    = ['fees.view','fees.record','fees.report','fees.export','grades.enter','grades.view','attendance.mark','timetable.view','lms.create','lms.view','msgs.send','ann.view','ann.create','students.view','students.create','students.edit','teachers.view','teachers.edit','reports.view','reports.export','settings.view','settings.edit','accounts.manage'];
  return `<div class="page-header">
    <div><div class="page-title">🔐 Roles & Permissions (RBAC)</div>
      <div class="page-sub">Role-based access control · Audit logs · Session tracking</div></div>
  </div>

  <!-- Built-in roles -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Built-in roles</div></div>
    <div style="overflow-x:auto;"><table>
      <tr><th>Role</th><th>Users</th><th>Key permissions</th></tr>
      ${[
        ['🛡️ Admin',        'admin',       'All permissions (*)', '#185FA5'],
        ['💰 Accountant',   'accountant',  'fees.*, msgs.send, students.view', '#27500A'],
        ['🧑‍🏫 Teacher',     'teacher',     'grades.enter, attendance.mark, lms.create, msgs.send', '#533AB7'],
        ['🎓 Student',      'student',     'grades.view.own, fees.view.own, lms.view, msgs.send', '#0F6E56'],
        ['👨‍👩‍👧 Parent',    'parent',      'grades.view.child, attendance.view.child, fees.view.child', '#A32D2D'],
      ].map(([label,role,perms,color])=>`<tr>
        <td><span style="color:${color};font-weight:700;">${label}</span></td>
        <td><span class="badge b-blue">${Object.values(DB.users||{}).filter(u=>u.role===role).length}</span></td>
        <td style="font-size:11px;font-family:monospace;color:var(--muted);">${perms}</td>
      </tr>`).join('')}
    </table></div>
  </div>

  <!-- Custom roles -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Custom roles</div>
      <button class="btn btn-sm btn-primary" onclick="showCreateRoleModal()">➕ Create role</button>
    </div>
    ${customRoles.length ? `<table><tr><th>Name</th><th>Permissions</th><th></th></tr>
      ${customRoles.map(r=>`<tr>
        <td style="font-weight:600;">${r.name}</td>
        <td style="font-size:11px;color:var(--muted);">${(r.permissions||[]).join(', ')}</td>
        <td><button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;" onclick="RBAC.deleteCustomRole('${r.id}');loadView('a-rbac')">Delete</button></td>
      </tr>`).join('')}</table>`
    :'<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No custom roles. Click "Create role" to add one.</p>'}
  </div>

  <div class="two-col">
    <!-- Audit log -->
    <div class="card">
      <div class="card-hdr"><div class="card-title">📋 Audit log</div>
        <span class="badge b-blue">${RBAC.getAuditLogs().length} entries</span></div>
      ${auditLogs.length ? `<table><tr><th>Time</th><th>User</th><th>Action</th><th>Details</th></tr>
        ${auditLogs.map(l=>`<tr>
          <td style="font-size:10px;color:var(--hint);white-space:nowrap;">${l.timestamp}</td>
          <td style="font-size:11px;font-weight:500;">${l.userName}<br/><span style="font-size:10px;color:var(--hint);">${l.role}</span></td>
          <td><span class="badge b-blue" style="font-size:10px;">${l.action}</span></td>
          <td style="font-size:11px;color:var(--muted);">${l.details||'—'}</td>
        </tr>`).join('')}</table>`
      :'<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No audit entries yet. Actions will appear here as users interact with the system.</p>'}
    </div>
    <!-- Sessions -->
    <div class="card">
      <div class="card-hdr"><div class="card-title">📱 Active sessions</div></div>
      ${sessions.length ? `<table><tr><th>User</th><th>Role</th><th>Device</th><th>Login time</th></tr>
        ${sessions.map(s=>`<tr>
          <td style="font-size:12px;font-weight:500;">${s.userId}</td>
          <td><span class="badge b-blue" style="font-size:10px;">${s.role}</span></td>
          <td style="font-size:11px;">${s.device} / ${s.browser}</td>
          <td style="font-size:10px;color:var(--hint);">${s.loginAt}</td>
        </tr>`).join('')}</table>`
      :'<p style="color:var(--muted);text-align:center;padding:14px;font-size:13px;">No session data yet.</p>'}
    </div>
  </div>`;
};

function showCreateRoleModal() {
  const perms = ['fees.view','fees.record','fees.report','grades.enter','grades.view','attendance.mark','timetable.view','lms.create','lms.view','msgs.send','ann.view','ann.create','students.view','students.create','teachers.view','reports.view','reports.export','accounts.manage'];
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:16px;"><div style="font-size:18px;font-weight:600;">➕ Create custom role</div></div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">Role name</label><input class="fi" id="cr-name" placeholder="e.g. Librarian, Lab Technician"/></div>
      <div><label class="fi-label">Permissions</label>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
          ${perms.map(p=>`<label style="display:flex;align-items:center;gap:4px;font-size:12px;cursor:pointer;padding:3px 8px;background:var(--bg);border-radius:6px;border:1px solid var(--border);">
            <input type="checkbox" class="cr-perm" value="${p}"/> ${p}
          </label>`).join('')}
        </div>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveCustomRole()">Create role</button>
      </div>
    </div>`;
}

function saveCustomRole() {
  const name = document.getElementById('cr-name')?.value.trim();
  if(!name){toast('Enter a role name');return;}
  const permissions = Array.from(document.querySelectorAll('.cr-perm:checked')).map(el=>el.value);
  RBAC.saveCustomRole({name, permissions, createdBy:currentUser?.name||'Admin', createdAt:new Date().toLocaleString()});
  RBAC.log('role.create', 'Created custom role: '+name);
  toast('Role "'+name+'" created ✓');
  closeModal();
  loadView('a-rbac');
}

// ══════════════════════════════════════════════════════════════════════
// 3. LESSON PLANNING SYSTEM
// ══════════════════════════════════════════════════════════════════════
views['t-lesson-plans'] = () => {
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const plans = Curriculum.getPlans(currentUser?.id||'');
  const subj  = t.subject||'Mathematics';
  const myClasses=(t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">📖 Lesson Plans — ${subj}</div>
        <div class="page-sub">Create & manage lesson plans · 8-4-4 & CBC frameworks</div></div>
      <button class="btn btn-primary" onclick="showCreateLessonPlanModal()">➕ New lesson plan</button>
    </div>
  </div>
  <!-- Framework indicator -->
  <div style="display:flex;gap:6px;margin-bottom:16px;">
    ${['8-4-4','CBC'].map(f=>`<div style="padding:6px 14px;border-radius:20px;font-size:12px;font-weight:600;background:${f==='8-4-4'?'var(--blue)':'var(--green)'};color:white;cursor:pointer;" onclick="toast('${f} framework selected ✓')">${f}</div>`).join('')}
    <div style="font-size:12px;color:var(--muted);align-self:center;margin-left:8px;">Kenya curriculum frameworks supported</div>
  </div>
  ${plans.length ? `
  <div style="display:flex;flex-direction:column;gap:12px;">
    ${plans.map(p=>`<div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
        <div>
          <div style="font-size:14px;font-weight:600;">${p.topic}</div>
          <div style="font-size:11px;color:var(--muted);">${p.subject} · Form ${p.form} · ${p.date} · ${p.duration} min</div>
          ${p.subtopic?`<div style="font-size:12px;color:var(--hint);">Subtopic: ${p.subtopic}</div>`:''}
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <span class="badge ${p.status==='Complete'?'b-green':p.status==='Draft'?'b-amber':'b-blue'}">${p.status}</span>
          <button class="btn btn-sm btn-primary" onclick="editLessonPlan('${p.id}')">Edit</button>
          <button class="btn btn-sm" onclick="printLessonPlan('${p.id}')">🖨️</button>
        </div>
      </div>
      ${p.objectives.length?`<div style="font-size:12px;color:var(--muted);margin-bottom:6px;"><strong>Objectives:</strong> ${p.objectives.slice(0,2).join(' · ')}</div>`:''}
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        ${p.resources.map(r=>`<span class="badge b-blue" style="font-size:10px;">${r}</span>`).join('')}
        ${p.homework?`<span class="badge b-amber" style="font-size:10px;">HW: ${p.homework.slice(0,30)}</span>`:''}
      </div>
    </div>`).join('')}
  </div>` :
  `<div style="text-align:center;padding:40px;background:var(--bg);border-radius:var(--radius-lg);">
    <div style="font-size:36px;margin-bottom:12px;">📖</div>
    <div style="font-size:15px;font-weight:500;margin-bottom:4px;">No lesson plans yet</div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:16px;">Create your first lesson plan to get started</div>
    <button class="btn btn-primary" onclick="showCreateLessonPlanModal()">Create lesson plan</button>
  </div>`}`;
};

function showCreateLessonPlanModal() {
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const myClasses=(t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:14px;"><div style="font-size:18px;font-weight:600;">📖 New Lesson Plan</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
      <div><label class="fi-label">Topic *</label><input class="fi" id="lp-topic" placeholder="e.g. Quadratic Equations"/></div>
      <div><label class="fi-label">Subtopic</label><input class="fi" id="lp-subtopic" placeholder="e.g. Factorization method"/></div>
      <div><label class="fi-label">Form / Class</label>
        <select class="fi" id="lp-form">${myClasses.map(c=>`<option value="${c[0]}">Form ${c}</option>`).join('')||'<option>3</option>'}</select></div>
      <div><label class="fi-label">Date</label><input class="fi" type="date" id="lp-date" value="${new Date().toISOString().split('T')[0]}"/></div>
      <div><label class="fi-label">Duration (mins)</label><input class="fi" type="number" id="lp-duration" value="40"/></div>
      <div><label class="fi-label">Framework</label>
        <select class="fi" id="lp-fw"><option value="8-4-4">8-4-4</option><option value="CBC">CBC</option></select></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;">
      <div><label class="fi-label">Learning objectives (one per line)</label>
        <textarea class="fi" id="lp-obj" rows="3" placeholder="By end of lesson, students will be able to:&#10;1. Solve quadratic equations by factorization&#10;2. Apply formula method"></textarea></div>
      <div><label class="fi-label">Resources / materials</label>
        <input class="fi" id="lp-res" placeholder="e.g. KLB Textbook, Graph paper, Calculator"/></div>
      <div><label class="fi-label">Introduction activity</label>
        <textarea class="fi" id="lp-intro" rows="2" placeholder="How will you introduce the topic?"></textarea></div>
      <div><label class="fi-label">Development activity</label>
        <textarea class="fi" id="lp-dev" rows="3" placeholder="Main teaching activity / explanation"></textarea></div>
      <div><label class="fi-label">Conclusion</label>
        <textarea class="fi" id="lp-conc" rows="2" placeholder="Summary, Q&A, class exercise"></textarea></div>
      <div><label class="fi-label">Assessment method</label>
        <input class="fi" id="lp-assess" placeholder="e.g. Oral questions, 5-minute exercise"/></div>
      <div><label class="fi-label">Homework</label>
        <input class="fi" id="lp-hw" placeholder="e.g. KLB Exercise 4.2, questions 1–10"/></div>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveLessonPlan()">Save lesson plan</button>
    </div>`;
}

function saveLessonPlan() {
  const topic = document.getElementById('lp-topic')?.value.trim();
  if(!topic){toast('Enter a topic');return;}
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const plan = Curriculum.createLessonPlan({
    teacher: currentUser?.id||'', subject: t.subject||'',
    form: document.getElementById('lp-form')?.value||'3',
    topic, subtopic: document.getElementById('lp-subtopic')?.value.trim()||'',
    date: document.getElementById('lp-date')?.value||'',
    duration: parseInt(document.getElementById('lp-duration')?.value)||40,
    objectives: (document.getElementById('lp-obj')?.value||'').split('\n').filter(Boolean),
    resources: (document.getElementById('lp-res')?.value||'').split(',').map(s=>s.trim()).filter(Boolean),
    assessment: document.getElementById('lp-assess')?.value.trim()||'',
    homework: document.getElementById('lp-hw')?.value.trim()||'',
    framework: document.getElementById('lp-fw')?.value||'8-4-4',
  });
  // Save activities separately
  Curriculum.savePlan(currentUser?.id||'', plan.id, {
    activities:{
      introduction: document.getElementById('lp-intro')?.value.trim()||'',
      development: document.getElementById('lp-dev')?.value.trim()||'',
      conclusion: document.getElementById('lp-conc')?.value.trim()||'',
    }, status:'Complete'
  });
  RBAC.log('lesson.create', 'Created lesson plan: '+topic);
  toast('Lesson plan saved ✓');
  closeModal();
  loadView('t-lesson-plans');
}

// ══════════════════════════════════════════════════════════════════════
// 4. ACCOUNTANT / FINANCE OFFICER PORTAL
// ══════════════════════════════════════════════════════════════════════
views['ac-dash'] = () => {
  const payments = FeeManager.getAllPayments();
  const totalCollected = payments.filter(p=>p.status==='Confirmed').reduce((a,p)=>a+p.amount,0);
  const totalStudents  = DB.students.filter(s=>s.status!=='Transferred').length;
  const totalExpected  = totalStudents * 45000; // per term
  const outstanding    = Math.max(0, totalExpected - totalCollected);
  const today          = payments.filter(p=>new Date(p.date).toDateString()===new Date().toDateString());
  const todayTotal     = today.reduce((a,p)=>a+p.amount,0);
  return `<div class="page-header">
    <div><div class="page-title">💰 Finance Dashboard</div>
      <div class="page-sub">${currentUser?.name||'Accountant'} · Term 2, 2026</div></div>
  </div>
  <div class="metric-grid" style="margin-bottom:20px;">
    ${mCard('Expected (term)','KES '+Math.round(totalExpected/1000)+'k',totalStudents+' students',true)}
    ${mCard('Collected','KES '+Math.round(totalCollected/1000)+'k',Math.round(totalCollected/totalExpected*100)+'% collected',true)}
    ${mCard('Outstanding','KES '+Math.round(outstanding/1000)+'k','Follow up needed',false)}
    ${mCard("Today's receipts",'KES '+Math.round(todayTotal/1000)+'k',today.length+' payments',true)}
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-hdr"><div class="card-title">💰 Record payment</div></div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div><label class="fi-label">Student</label>
          <select class="fi" id="ac-student">
            <option value="">— Select student —</option>
            ${DB.students.filter(s=>s.status!=='Transferred').map(s=>`<option value="${s.id}">${s.name} (${s.form})</option>`).join('')}
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div><label class="fi-label">Amount (KES)</label><input class="fi" type="number" id="ac-amount" placeholder="e.g. 15000"/></div>
          <div><label class="fi-label">Method</label>
            <select class="fi" id="ac-method"><option>M-Pesa</option><option>Bank Transfer</option><option>Cash</option><option>Airtel Money</option><option>Cheque</option></select>
          </div>
          <div><label class="fi-label">Reference / Trans. No.</label><input class="fi" id="ac-ref" placeholder="e.g. QJK2HY7ABC"/></div>
          <div><label class="fi-label">Term</label>
            <select class="fi" id="ac-term"><option>Term 1 2026</option><option>Term 2 2026</option><option>Term 3 2026</option></select>
          </div>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-primary" onclick="acRecordPayment()">💰 Record & generate receipt</button>
          <button class="btn" onclick="FeeManager.exportPaymentsExcel()">📥 Export Excel</button>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-hdr"><div class="card-title">Recent payments</div></div>
      <div style="max-height:320px;overflow-y:auto;">
        ${payments.slice(0,10).map(p=>`<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:0.5px solid var(--border);">
          <div style="flex:1;">
            <div style="font-size:13px;font-weight:500;">${p.studentName||p.studentId}</div>
            <div style="font-size:11px;color:var(--muted);">${p.method} · ${p.term} · ${p.date}</div>
          </div>
          <div style="font-size:14px;font-weight:600;color:var(--green-dk);">KES ${Number(p.amount||0).toLocaleString()}</div>
          <button class="btn btn-sm" onclick="FeeManager.generateReceipt(${JSON.stringify(p).replace(/"/g,"'")})">🧾</button>
        </div>`).join('')||'<p style="color:var(--muted);text-align:center;padding:14px;">No payments yet</p>'}
      </div>
    </div>
  </div>
  <!-- Defaulters -->
  <div class="card" style="margin-top:14px;">
    <div class="card-hdr"><div class="card-title">⚠️ Fee defaulters</div>
      <button class="btn btn-sm btn-primary" onclick="bulkSMSDefaulters()">📱 Bulk SMS all defaulters</button>
    </div>
    <table><tr><th>Student</th><th>Form</th><th>Expected</th><th>Paid</th><th>Balance</th><th></th></tr>
      ${DB.students.filter(s=>s.status!=='Transferred').map(s=>{
        const sum=FeeManager.getSummary(s.id);
        return sum.balance>0?`<tr>
          <td style="font-weight:500;">${s.name}</td><td>${s.form}</td>
          <td>KES ${sum.total.toLocaleString()}</td>
          <td>KES ${sum.paid.toLocaleString()}</td>
          <td style="color:var(--red);font-weight:600;">KES ${sum.balance.toLocaleString()}</td>
          <td><button class="btn btn-sm" onclick="sendFeeReminderSMS('${s.id}','${s.name}',${sum.balance})">📱 SMS</button></td>
        </tr>`:''}).join('')||'<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:16px;">All fees cleared 🎉</td></tr>'}
    </table>
  </div>`;
};

function acRecordPayment() {
  const sid    = document.getElementById('ac-student')?.value;
  const amount = parseInt(document.getElementById('ac-amount')?.value);
  const method = document.getElementById('ac-method')?.value;
  const ref    = document.getElementById('ac-ref')?.value.trim();
  const term   = document.getElementById('ac-term')?.value;
  if(!sid){toast('Select a student');return;}
  if(!amount||amount<1){toast('Enter a valid amount');return;}
  const student= DB.students.find(s=>s.id===sid);
  const payment= FeeManager.recordPayment({studentId:sid,studentName:student?.name||sid,form:student?.form||'—',amount,method,reference:ref,term,recordedBy:currentUser?.name||'Accountant'});
  RBAC.log('fee.record', `KES ${amount} from ${student?.name||sid} via ${method}`);
  addNotification({type:'fee',title:'Payment recorded',body:`KES ${amount.toLocaleString()} from ${student?.name||sid}`,time:new Date().toLocaleString(),icon:'💰'});
  toast(`KES ${amount.toLocaleString()} recorded ✓`);
  FeeManager.generateReceipt(payment);
  loadView('ac-dash');
}

function bulkSMSDefaulters() {
  let count=0;
  DB.students.filter(s=>s.status!=='Transferred').forEach(s=>{
    const sum=FeeManager.getSummary(s.id);
    if(sum.balance>0){
      const msg=`Sunrise Academy: Dear Parent/Guardian of ${s.name}, fee balance of KES ${sum.balance.toLocaleString()} is outstanding for Term 2. Pay via M-Pesa Paybill 123456 Acc:${s.id}. Contact bursar for queries.`;
      addSMSLog({phone:s.phone||'—',message:msg,recipientName:s.parent||s.name,status:'Demo — bulk',sentAt:new Date().toLocaleString()});
      count++;
    }
  });
  RBAC.log('sms.bulk', `Bulk SMS sent to ${count} fee defaulters`);
  addNotification({type:'sms',title:'Bulk SMS sent',body:`Fee reminders sent to ${count} defaulters`,time:new Date().toLocaleString(),icon:'📱'});
  toast(`📱 SMS sent to ${count} fee defaulters ✓`);
  loadView('ac-dash');
}

function sendFeeReminderSMS(sid, name, balance) {
  const s    = DB.students.find(x=>x.id===sid)||{};
  const msg  = `Sunrise Academy: Dear Parent/Guardian of ${name}, fee balance of KES ${Number(balance).toLocaleString()} is outstanding for Term 2 2026. Pay via M-Pesa Paybill 123456 Acc:${sid}. Tel: 0700 000 000.`;
  addSMSLog({phone:s.phone||'—',message:msg,recipientName:s.parent||name,status:'Demo',sentAt:new Date().toLocaleString()});
  addNotification({type:'sms',title:'SMS sent',body:`Fee reminder to ${name}`,time:new Date().toLocaleString(),icon:'📱'});
  toast(`SMS reminder sent to ${name} ✓`);
}

// ══════════════════════════════════════════════════════════════════════
// 5. TEACHER PERFORMANCE METRICS
// ══════════════════════════════════════════════════════════════════════
views['a-teacher-perf'] = () => {
  const teachers = DB.teachers.filter(t=>t.status==='Active'&&t.subject);
  return `<div class="page-header">
    <div><div class="page-title">👩‍🏫 Teacher Performance</div>
      <div class="page-sub">Subject results · Class outcomes · Assignments published</div></div>
  </div>
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Subject performance by teacher</div></div>
    <table><tr><th>Teacher</th><th>Subject</th><th>Classes</th><th>Students</th><th>Avg. Score</th><th>Pass rate</th><th>Lessons</th><th>Performance</th></tr>
      ${teachers.map(t=>{
        const myClasses=(t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
        const students =myClasses.flatMap(cid=>DB.students.filter(s=>s.form===cid&&s.status!=='Transferred'));
        const scores   =students.map(s=>{const g=generateGrades(s.id).find(x=>x.subject===t.subject);return g?g.pct:0;});
        const avg      =scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):0;
        const pass     =scores.length?Math.round(scores.filter(s=>s>=50).length/scores.length*100):0;
        const lessons  =Curriculum.getPlans(t.staffId||t.id).length;
        const rating   =avg>=75&&pass>=80?'Excellent':avg>=65&&pass>=70?'Good':avg>=55?'Average':'Needs support';
        const rColor   =avg>=75?'b-green':avg>=65?'b-blue':avg>=55?'b-amber':'b-red';
        return`<tr>
          <td style="font-weight:500;">${t.name}</td>
          <td><span class="badge b-blue" style="font-size:10px;">${t.subject}</span></td>
          <td style="font-size:11px;">${t.classes||'—'}</td>
          <td>${students.length}</td>
          <td style="font-weight:600;color:${avg>=70?'var(--green-dk)':avg>=50?'var(--blue-dk)':'var(--red-dk)'};">${avg}%</td>
          <td><span class="badge ${pass>=70?'b-green':'b-amber'}">${pass}%</span></td>
          <td style="font-size:12px;">${lessons} plans</td>
          <td><span class="badge ${rColor}">${rating}</span></td>
        </tr>`;
      }).join('')}
    </table>
  </div>`;
};

// ══════════════════════════════════════════════════════════════════════
// 6. CUMULATIVE GRADE TRACKING — Form 1 through Form 4
// ══════════════════════════════════════════════════════════════════════
views['s-cumulative'] = () => {
  const s      = DB.students.find(x=>x.id===currentUser?.id)||DB.students[0]||{};
  const sid    = s.id||'SA/001';
  const form   = parseInt(s.form[0])||3;
  return buildCumulativeView(sid, form, s);
};

views['p-cumulative'] = () => {
  const child  = DB.students.find(x=>x.id===currentUser?.childId)||DB.students[0]||{};
  return buildCumulativeView(child.id||'SA/001', parseInt(child.form[0])||3, child);
};

function buildCumulativeView(sid, currentForm, s) {
  // Generate or retrieve historical grades for all terms from Form 1 to current
  const TERMS = [];
  for(let f=1; f<=currentForm; f++) {
    for(let t=1; t<=3; t++) {
      if(f===currentForm && t>2) break; // Only up to current term
      TERMS.push({form:f, term:t, label:`F${f}T${t}`});
    }
  }
  // Generate cumulative data (saved overrides simulated)
  const cumulativeKey = 'sa_cumulative_'+sid;
  let saved;
  try { saved = JSON.parse(localStorage.getItem(cumulativeKey)||'{}'); } catch { saved={}; }

  const termData = TERMS.map(tt => {
    const key = `${tt.form}-${tt.term}`;
    if(saved[key]) return {...tt, ...saved[key]};
    // Simulate historical data based on current GPA with realistic variation
    const seed     = (parseInt(sid.replace(/\D/g,''))||1)+tt.form*10+tt.term;
    const baseGPA  = s.gpa||3.0;
    // Earlier forms generally lower, progressing upward
    const formFactor = 1 - (currentForm-tt.form)*0.08;
    const termFactor = tt.term===1?-0.05:tt.term===2?0:0.04;
    const variation  = ((seed%7)-3)*0.1;
    const gpa        = Math.min(4.0, Math.max(0.5, parseFloat((baseGPA*formFactor+termFactor+variation).toFixed(1))));
    const mean       = Math.min(99, Math.max(35, Math.round(gpa*20)));
    const grade      = mean>=80?'A':mean>=75?'A-':mean>=70?'B+':mean>=65?'B':mean>=60?'B-':mean>=55?'C+':mean>=50?'C':mean>=45?'C-':mean>=40?'D+':'D';
    return {...tt, gpa, mean, grade, attend:Math.min(100,Math.max(60,Math.round(s.attend+(seed%11)-5)))};
  });

  // Subject-level tracking for Form 1→current
  const subjectTrend = (FORM_SUBJECTS[currentForm]||CORE_SUBJECTS).slice(0,8).map(subj=>{
    const trend = TERMS.map(tt => {
      const seed = (parseInt(sid.replace(/\D/g,''))||1)+tt.form*10+tt.term+subj.charCodeAt(0);
      const base = (s.gpa||3.0)*20;
      const fFactor = 1-(currentForm-tt.form)*0.06;
      return {label:tt.label, pct:Math.min(99,Math.max(35,Math.round(base*fFactor+((seed%9)-4))))};
    });
    return {subj, trend};
  });

  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">📈 Academic Progress — ${s.name||'Student'}</div>
        <div class="page-sub">Full journey: Form 1 Term 1 → Present · ${TERMS.length} terms tracked</div></div>
      <button class="btn btn-primary btn-sm" onclick="printCumulativeReport('${sid}')">🖨️ Print full report</button>
    </div>
  </div>

  <!-- Overall trend chart (bar) -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Mean score progression</div>
      <span class="badge b-${termData[termData.length-1]?.mean>=(termData[0]?.mean||50)?'green':'red'}">${termData[termData.length-1]?.mean>=(termData[0]?.mean||50)?'↑ Improving':'↓ Declining'}</span>
    </div>
    <div style="display:flex;align-items:flex-end;gap:6px;height:120px;padding:0 8px;overflow-x:auto;">
      ${termData.map((td,i)=>`<div style="display:flex;flex-direction:column;align-items:center;gap:3px;flex:1;min-width:36px;">
        <div style="font-size:9px;font-weight:700;color:${td.mean>=70?'var(--green-dk)':td.mean>=50?'var(--blue-dk)':'var(--red-dk)'};">${td.mean}%</div>
        <div style="width:100%;background:${td.mean>=80?'var(--green)':td.mean>=65?'var(--blue)':td.mean>=50?'var(--amber)':'var(--red)'};border-radius:4px 4px 0 0;height:${Math.max(10,td.mean*0.9)}px;transition:all .3s;"></div>
        <div style="font-size:9px;color:var(--hint);text-align:center;white-space:nowrap;">F${td.form}T${td.term}</div>
        <div style="font-size:9px;font-weight:600;color:var(--muted);">${td.grade}</div>
      </div>`).join('')}
    </div>
  </div>

  <!-- Term-by-term detailed table -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Term-by-term summary</div></div>
    <table><tr><th>Term</th><th>Mean Score</th><th>Grade</th><th>GPA</th><th>Attendance</th><th>Change</th><th>Status</th></tr>
      ${termData.map((td,i)=>{
        const prev=i>0?termData[i-1]:null;
        const change=prev?td.mean-prev.mean:0;
        const isCurrent=i===termData.length-1;
        return`<tr style="${isCurrent?'background:var(--blue-lt);':''}">
          <td style="font-weight:600;">Form ${td.form} · Term ${td.term}${isCurrent?' <span class="badge b-blue" style="font-size:9px;">Current</span>':''}</td>
          <td style="font-size:16px;font-weight:300;color:${td.mean>=70?'var(--green-dk)':td.mean>=50?'var(--blue-dk)':'var(--red-dk)'};">${td.mean}%</td>
          <td><span class="badge ${td.mean>=70?'b-green':td.mean>=50?'b-blue':'b-red'}">${td.grade}</span></td>
          <td>${td.gpa}</td>
          <td>${td.attend}%</td>
          <td style="font-weight:600;color:${change>0?'var(--green-dk)':change<0?'var(--red-dk)':'var(--muted)'};">
            ${i===0?'—':change>0?'↑ +'+change:change<0?'↓ '+change:'→ 0'}
          </td>
          <td><span class="badge ${td.mean>=60?'b-green':td.mean>=50?'b-amber':'b-red'}">${td.mean>=60?'On track':td.mean>=50?'Average':'Below avg'}</span></td>
        </tr>`;}).join('')}
    </table>
  </div>

  <!-- Subject-level trend -->
  <div class="card">
    <div class="card-hdr"><div class="card-title">Subject trends over terms</div>
      <div style="font-size:11px;color:var(--muted);">Green = improving · Red = declining</div></div>
    <div style="overflow-x:auto;">
      <table>
        <tr><th>Subject</th>${TERMS.map(t=>`<th style="font-size:10px;text-align:center;">F${t.form}T${t.term}</th>`).join('')}<th>Trend</th></tr>
        ${subjectTrend.map(({subj,trend})=>{
          const first=trend[0]?.pct||50, last=trend[trend.length-1]?.pct||50;
          const trendDir=last-first;
          return`<tr>
            <td style="font-weight:500;font-size:12px;">${subj}</td>
            ${trend.map(t=>`<td style="text-align:center;"><span style="font-size:11px;font-weight:600;color:${t.pct>=70?'var(--green-dk)':t.pct>=50?'var(--blue-dk)':'var(--red-dk)'};">${t.pct}%</span></td>`).join('')}
            <td style="font-weight:700;color:${trendDir>5?'var(--green-dk)':trendDir<-5?'var(--red-dk)':'var(--muted)'};">
              ${trendDir>5?'↑ +'+Math.round(trendDir):trendDir<-5?'↓ '+Math.round(trendDir):'→ stable'}
            </td>
          </tr>`;}).join('')}
      </table>
    </div>
  </div>`;
}

// ══════════════════════════════════════════════════════════════════════
// 7. LEAVE / SUBSTITUTION SYSTEM
// ══════════════════════════════════════════════════════════════════════
views['a-leave'] = () => {
  const leaves = (() => { try{ return JSON.parse(localStorage.getItem('sa_leaves')||'[]'); }catch{return [];} })();
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">📋 Leave & Substitution</div>
        <div class="page-sub">Manage teacher leave requests · Auto-assign substitutes</div></div>
      <button class="btn btn-primary" onclick="showLeaveModal()">➕ Apply for leave</button>
    </div>
  </div>
  <!-- Summary -->
  <div class="metric-grid" style="margin-bottom:18px;">
    ${mCard('Leave requests',leaves.length,'')}
    ${mCard('Pending',leaves.filter(l=>l.status==='Pending').length,'Awaiting approval',false)}
    ${mCard('Approved',leaves.filter(l=>l.status==='Approved').length,'',true)}
    ${mCard('Teachers away today',leaves.filter(l=>l.status==='Approved'&&new Date(l.from)<=new Date()&&new Date(l.to)>=new Date()).length,'Need substitutes',false)}
  </div>
  <!-- Leave list -->
  <div class="card">
    <div class="card-hdr"><div class="card-title">Leave requests</div></div>
    ${leaves.length ? `<table><tr><th>Teacher</th><th>From</th><th>To</th><th>Reason</th><th>Substitute</th><th>Status</th><th></th></tr>
      ${leaves.map((l,i)=>`<tr>
        <td style="font-weight:500;">${l.teacherName}</td>
        <td style="font-size:11px;">${l.from}</td>
        <td style="font-size:11px;">${l.to}</td>
        <td style="font-size:12px;color:var(--muted);">${l.reason}</td>
        <td>${l.substitute||'<span style="color:var(--amber-dk);font-size:11px;">Unassigned</span>'}</td>
        <td><span class="badge ${l.status==='Approved'?'b-green':l.status==='Rejected'?'b-red':'b-amber'}">${l.status}</span></td>
        <td><div style="display:flex;gap:4px;">
          ${l.status==='Pending'?`<button class="btn btn-sm" style="background:var(--green-lt);color:var(--green-dk);border:none;" onclick="approveLeave(${i})">✓</button>
          <button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;" onclick="rejectLeave(${i})">✗</button>
          <button class="btn btn-sm btn-primary" onclick="assignSubstitute(${i})">Assign sub</button>`:'—'}
        </div></td>
      </tr>`).join('')}
    </table>` : '<p style="color:var(--muted);text-align:center;padding:20px;">No leave requests</p>'}
  </div>`;
};

views['t-leave'] = () => {
  const tid    = currentUser?.id||'';
  const leaves = (() => { try{ return JSON.parse(localStorage.getItem('sa_leaves')||'[]').filter(l=>l.teacherId===tid); }catch{return [];} })();
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;">
      <div><div class="page-title">📋 My Leave Requests</div></div>
      <button class="btn btn-primary" onclick="showLeaveModal()">➕ Apply for leave</button>
    </div>
  </div>
  ${leaves.length ? `<div class="card"><table><tr><th>From</th><th>To</th><th>Reason</th><th>Substitute</th><th>Status</th></tr>
    ${leaves.map(l=>`<tr><td>${l.from}</td><td>${l.to}</td><td>${l.reason}</td><td>${l.substitute||'—'}</td>
      <td><span class="badge ${l.status==='Approved'?'b-green':l.status==='Rejected'?'b-red':'b-amber'}">${l.status}</span></td></tr>`).join('')}
  </table></div>` : '<div style="text-align:center;padding:30px;color:var(--muted);">No leave requests yet</div>'}`;
};

function showLeaveModal() {
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:14px;"><div style="font-size:18px;font-weight:600;">📋 Apply for leave</div></div>
    <div style="display:flex;flex-direction:column;gap:10px;">
      ${currentRole==='admin'?`<div><label class="fi-label">Teacher</label>
        <select class="fi" id="lv-teacher">
          ${DB.teachers.filter(x=>x.status==='Active').map(x=>`<option value="${x.staffId||x.id}" data-name="${x.name}">${x.name} (${x.subject})</option>`).join('')}
        </select></div>`:
        `<div style="padding:10px;background:var(--bg);border-radius:8px;font-size:13px;">Teacher: <strong>${t.name||currentUser?.name||'—'}</strong> · ${t.subject}</div>`}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <div><label class="fi-label">From date</label><input class="fi" type="date" id="lv-from"/></div>
        <div><label class="fi-label">To date</label><input class="fi" type="date" id="lv-to"/></div>
      </div>
      <div><label class="fi-label">Leave type</label>
        <select class="fi" id="lv-type">
          <option>Medical</option><option>Compassionate</option><option>Annual</option><option>Study leave</option><option>Other</option>
        </select></div>
      <div><label class="fi-label">Reason / details</label>
        <textarea class="fi" id="lv-reason" rows="3" placeholder="Briefly describe the reason..."></textarea></div>
      <div><label class="fi-label">Suggested substitute (optional)</label>
        <select class="fi" id="lv-sub">
          <option value="">— Admin will assign —</option>
          ${DB.teachers.filter(x=>x.status==='Active'&&(x.staffId||x.id)!==(currentUser?.id)).map(x=>`<option value="${x.name}">${x.name} (${x.subject})</option>`).join('')}
        </select></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="submitLeave()">Submit request</button>
      </div>
    </div>`;
}

function submitLeave() {
  const from    = document.getElementById('lv-from')?.value;
  const to      = document.getElementById('lv-to')?.value;
  const reason  = document.getElementById('lv-reason')?.value.trim();
  if(!from||!to||!reason){toast('Fill in all fields');return;}
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const selEl = document.getElementById('lv-teacher');
  const teacherId   = selEl?.value || currentUser?.id||'';
  const teacherName = selEl ? selEl.options[selEl.selectedIndex]?.getAttribute('data-name')||selEl.value : (t.name||currentUser?.name||'—');
  const leaves = (()=>{try{return JSON.parse(localStorage.getItem('sa_leaves')||'[]');}catch{return[];}})();
  leaves.unshift({
    id:'LV/'+Date.now(), teacherId, teacherName,
    type: document.getElementById('lv-type')?.value||'Other',
    from, to, reason,
    substitute: document.getElementById('lv-sub')?.value||'',
    status:'Pending', appliedAt:new Date().toLocaleString(),
  });
  localStorage.setItem('sa_leaves', JSON.stringify(leaves));
  RBAC.log('leave.apply', `${teacherName}: ${from} to ${to}`);
  addNotification({type:'general',title:'Leave request submitted',body:`${teacherName} requested leave ${from} to ${to}`,time:new Date().toLocaleString(),icon:'📋'});
  toast('Leave request submitted ✓');
  closeModal();
  loadView(currentRole==='admin'?'a-leave':'t-leave');
}

function approveLeave(idx) {
  const leaves=JSON.parse(localStorage.getItem('sa_leaves')||'[]');
  if(leaves[idx]){leaves[idx].status='Approved';leaves[idx].approvedBy=currentUser?.name||'Admin';leaves[idx].approvedAt=new Date().toLocaleString();}
  localStorage.setItem('sa_leaves',JSON.stringify(leaves));
  RBAC.log('leave.approve',leaves[idx]?.teacherName||'');
  toast('Leave approved ✓');loadView('a-leave');
}
function rejectLeave(idx) {
  const leaves=JSON.parse(localStorage.getItem('sa_leaves')||'[]');
  if(leaves[idx]){leaves[idx].status='Rejected';}
  localStorage.setItem('sa_leaves',JSON.stringify(leaves));
  toast('Leave rejected');loadView('a-leave');
}
function assignSubstitute(idx) {
  const leaves=JSON.parse(localStorage.getItem('sa_leaves')||'[]');
  const leave=leaves[idx]; if(!leave)return;
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:14px;"><div style="font-size:16px;font-weight:600;">Assign substitute for ${leave.teacherName}</div></div>
    <div><label class="fi-label">Substitute teacher</label>
      <select class="fi" id="sub-teacher">
        ${DB.teachers.filter(t=>t.status==='Active'&&(t.staffId||t.id)!==leave.teacherId).map(t=>`<option value="${t.name}">${t.name} (${t.subject})</option>`).join('')}
      </select>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="confirmSubstitute(${idx})">Assign</button>
    </div>`;
}
function confirmSubstitute(idx) {
  const leaves=JSON.parse(localStorage.getItem('sa_leaves')||'[]');
  const sub=document.getElementById('sub-teacher')?.value;
  if(leaves[idx]&&sub){leaves[idx].substitute=sub;localStorage.setItem('sa_leaves',JSON.stringify(leaves));}
  toast('Substitute assigned ✓');closeModal();loadView('a-leave');
}

// ══════════════════════════════════════════════════════════════════════
// 8. PARENT → TEACHER DIRECT MESSAGING
// ══════════════════════════════════════════════════════════════════════
views['p-message-teacher'] = () => {
  const child    = DB.students.find(s=>s.id===currentUser?.childId)||DB.students[0]||{};
  const form     = child.form||'3B';
  // Teachers who teach this child's form
  const teachers = DB.teachers.filter(t => {
    const classes=(t.classes||'').split(',').map(s=>s.trim());
    return t.status==='Active' && classes.includes(form) && t.subject;
  });
  return `<div class="page-header">
    <div><div class="page-title">💬 Message a teacher</div>
      <div class="page-sub">Direct messaging with ${child.name||'your child'}'s teachers</div></div>
  </div>
  <div class="two-col" style="align-items:start;">
    <!-- Teacher list -->
    <div class="card" style="padding:0;">
      <div style="padding:12px 16px;border-bottom:1px solid var(--border);font-size:13px;font-weight:600;">
        ${child.name||'—'}'s teachers — Form ${form}
      </div>
      ${teachers.length ? teachers.map(t=>`
        <div onclick="openParentTeacherChat('${t.staffId||t.id}','${t.name}')" style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:0.5px solid var(--border);cursor:pointer;transition:background .15s;" onmouseover="this.style.background='var(--bg)'" onmouseout="this.style.background=''">
          <div style="width:36px;height:36px;border-radius:50%;background:var(--blue-lt);color:var(--blue-dk);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;">${t.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
          <div style="flex:1;">
            <div style="font-size:13px;font-weight:500;">${t.name}</div>
            <div style="font-size:11px;color:var(--muted);">${t.subject} · ${t.classes}</div>
          </div>
          <div style="width:8px;height:8px;background:var(--green);border-radius:50%;"></div>
        </div>`).join('')
      : `<div style="padding:20px;text-align:center;color:var(--muted);font-size:13px;">No teachers found for Form ${form}</div>`}
    </div>
    <!-- Chat panel -->
    <div class="card" id="p-chat-panel" style="min-height:300px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:13px;">
      👈 Select a teacher to send a message
    </div>
  </div>`;
};

function openParentTeacherChat(teacherId, teacherName) {
  const parent = currentUser?.id||'P/001';
  const key    = 'sa_chat_'+parent+'_'+teacherId;
  let messages = JSON.parse(localStorage.getItem(key)||'[]');
  const panel  = document.getElementById('p-chat-panel');
  if(!panel)return;
  const renderMsgs = () => messages.map(m=>`
    <div style="display:flex;flex-direction:${m.from==='me'?'row-reverse':'row'};gap:8px;margin-bottom:10px;align-items:flex-end;">
      ${m.from!=='me'?`<div style="width:28px;height:28px;border-radius:50%;background:var(--blue-lt);color:var(--blue-dk);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;flex-shrink:0;">${teacherName.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>`:''}
      <div style="max-width:70%;background:${m.from==='me'?'var(--blue)':'var(--bg)'};color:${m.from==='me'?'white':'var(--text)'};border-radius:12px;padding:8px 12px;font-size:13px;">
        ${m.text}
        <div style="font-size:10px;opacity:.6;text-align:right;margin-top:2px;">${m.time}</div>
      </div>
    </div>`).join('')||'<div style="text-align:center;color:var(--muted);font-size:12px;padding:20px;">No messages yet. Start the conversation.</div>';
  panel.innerHTML=`
    <div style="display:flex;flex-direction:column;height:100%;">
      <div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px;">
        <div style="width:32px;height:32px;border-radius:50%;background:var(--blue-lt);color:var(--blue-dk);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">${teacherName.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
        <div><div style="font-size:13px;font-weight:600;">${teacherName}</div><div style="font-size:11px;color:var(--green-dk);">● Available</div></div>
      </div>
      <div id="p-chat-msgs" style="flex:1;overflow-y:auto;padding:14px;min-height:200px;">${renderMsgs()}</div>
      <div style="padding:12px;border-top:1px solid var(--border);display:flex;gap:8px;">
        <input class="fi" id="p-chat-input" placeholder="Type a message to ${teacherName}..." style="flex:1;" onkeydown="if(event.key==='Enter')sendParentTeacherMsg('${teacherId}','${teacherName}','${key}')"/>
        <button class="btn btn-primary" onclick="sendParentTeacherMsg('${teacherId}','${teacherName}','${key}')">Send</button>
      </div>
    </div>`;
  const el=document.getElementById('p-chat-msgs');if(el)el.scrollTop=el.scrollHeight;
}

function sendParentTeacherMsg(teacherId, teacherName, key) {
  const input=document.getElementById('p-chat-input');
  const text=input?.value.trim(); if(!text)return;
  const msgs=JSON.parse(localStorage.getItem(key)||'[]');
  msgs.push({from:'me',text,time:new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})});
  // Simulate teacher reply
  setTimeout(()=>{
    const replies=['Thank you for reaching out. I will look into this and get back to you soon.','Noted. I will discuss this with '+((DB.students.find(s=>s.id===currentUser?.childId)||{}).name||'your child')+' in class.','I appreciate the message. You can also schedule a parent-teacher meeting via the school office.'];
    msgs.push({from:'them',text:replies[msgs.length%replies.length],time:new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})});
    localStorage.setItem(key,JSON.stringify(msgs.slice(-100)));
    openParentTeacherChat(teacherId,teacherName);
  },1500);
  localStorage.setItem(key,JSON.stringify(msgs.slice(-100)));
  if(input)input.value='';
  // Also send to teacher's inbox
  DB.saveMessage(teacherId, currentUser?.id||'P/001', {
    subject:'Message from parent of '+(DB.students.find(s=>s.id===currentUser?.childId)||{}).name||'student',
    body:text, preview:text.slice(0,80),
  });
  openParentTeacherChat(teacherId,teacherName);
}

// ══════════════════════════════════════════════════════════════════════
// 9. AI CHATBOT for student help
// ══════════════════════════════════════════════════════════════════════
views['s-chatbot'] = () => `
  <div class="page-header">
    <div><div class="page-title">🤖 AI Study Assistant</div>
      <div class="page-sub">Ask questions · Get study help · Assignment guidance</div></div>
  </div>
  <div class="card" style="max-width:720px;">
    <div id="chatbot-msgs" style="min-height:300px;max-height:450px;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;gap:8px;align-items:flex-start;">
        <div style="width:32px;height:32px;border-radius:50%;background:var(--blue);display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;">🤖</div>
        <div style="background:var(--bg);border-radius:12px;padding:10px 14px;max-width:80%;font-size:13px;">
          <strong>Hello! I'm your AI Study Assistant.</strong><br/>
          I can help you with:<br/>
          • Explaining difficult topics<br/>
          • Suggesting study strategies<br/>
          • Answering subject questions (Maths, Science, English...)<br/>
          • Finding the right KCSE past paper questions<br/><br/>
          What would you like help with today?
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
        ${['Explain quadratic equations','How to study for KCSE','Biology revision tips','Help with essay writing','Mathematics formula sheet','Physics concepts'].map(s=>`<button class="btn btn-sm" style="font-size:11px;" onclick="sendChatbotMsg('${s}')">${s}</button>`).join('')}
      </div>
    </div>
    <div style="border-top:1px solid var(--border);padding:12px;display:flex;gap:8px;">
      <input class="fi" id="chatbot-input" placeholder="Ask a question..." style="flex:1;" onkeydown="if(event.key==='Enter')sendChatbotMsg()"/>
      <button class="btn btn-primary" onclick="sendChatbotMsg()">Send 🚀</button>
    </div>
  </div>`;

function sendChatbotMsg(presetText) {
  const input  = document.getElementById('chatbot-input');
  const text   = presetText || input?.value.trim();
  if(!text) return;
  const msgs   = document.getElementById('chatbot-msgs');
  if(!msgs) return;
  // User bubble
  msgs.innerHTML += `<div style="display:flex;flex-direction:row-reverse;gap:8px;">
    <div style="background:var(--blue);color:white;border-radius:12px;padding:8px 12px;max-width:75%;font-size:13px;">${text}</div>
  </div>`;
  if(input) input.value='';
  msgs.scrollTop=msgs.scrollHeight;
  // AI response
  const responses = buildChatbotResponse(text);
  setTimeout(()=>{
    msgs.innerHTML+=`<div style="display:flex;gap:8px;align-items:flex-start;">
      <div style="width:32px;height:32px;border-radius:50%;background:var(--blue);display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;">🤖</div>
      <div style="background:var(--bg);border-radius:12px;padding:10px 14px;max-width:80%;font-size:13px;line-height:1.7;">${responses}</div>
    </div>`;
    msgs.scrollTop=msgs.scrollHeight;
  },800);
}

function buildChatbotResponse(text) {
  const t = text.toLowerCase();
  if(t.includes('quadratic')||t.includes('equation'))
    return `<strong>Quadratic Equations</strong> are equations of the form <code>ax² + bx + c = 0</code><br/><br/>
    Methods to solve:<br/>
    1. <strong>Factorization</strong> — split the middle term<br/>
    2. <strong>Quadratic formula</strong>: x = (−b ± √(b²−4ac)) / 2a<br/>
    3. <strong>Completing the square</strong><br/><br/>
    <em>The discriminant (b²−4ac) tells you: >0 = two real roots, =0 = one root, <0 = no real roots</em>`;
  if(t.includes('study')||t.includes('revision'))
    return `<strong>KCSE Study Strategy</strong>:<br/>
    1. 📅 Make a timetable — allocate time per subject based on weakness<br/>
    2. 📝 Use past papers — KNEC has papers from 2010–2023<br/>
    3. 🔁 Active recall — test yourself, don't just re-read<br/>
    4. 🧠 Spaced repetition — review after 1 day, 3 days, 1 week<br/>
    5. 👥 Study groups — explain concepts to classmates<br/>
    6. 💤 Sleep — memory consolidates during sleep. 8 hours minimum!`;
  if(t.includes('biology'))
    return `<strong>Biology KCSE Tips</strong>:<br/>
    • Master cell biology — it comes up every year<br/>
    • Draw and label diagrams clearly (marks awarded for labels)<br/>
    • Understand processes: photosynthesis, respiration, osmosis<br/>
    • Learn classification — kingdom to species<br/>
    • Past paper topics: genetics (Punnett squares), ecology, physiology<br/>
    • Key book: KLB Biology Forms 1–4`;
  if(t.includes('essay')||t.includes('english')||t.includes('writing'))
    return `<strong>Essay Writing Tips</strong>:<br/>
    <strong>Structure:</strong> Introduction → Body paragraphs → Conclusion<br/><br/>
    • Intro: Hook + background + thesis statement<br/>
    • Body: One idea per paragraph, evidence, explanation<br/>
    • Conclusion: Restate thesis + summary + final thought<br/><br/>
    <em>For English KCSE: Read "Blossoms of the Savannah" and "A Grain of Wheat" carefully. Know characters, themes, and quotes.</em>`;
  if(t.includes('physics'))
    return `<strong>Key Physics Formulas</strong>:<br/>
    • V = IR (Ohm's Law)<br/>
    • F = ma (Newton's 2nd Law)<br/>
    • KE = ½mv² (Kinetic Energy)<br/>
    • v = u + at (SUVAT)<br/>
    • λf = c (Wave speed)<br/><br/>
    <em>Always state the formula, substitute values, show working, state units.</em>`;
  if(t.includes('formula')||t.includes('maths')||t.includes('math'))
    return `<strong>Mathematics Key Formulas</strong>:<br/>
    • Quadratic: x = (−b±√(b²−4ac))/2a<br/>
    • Circle area: A = πr²<br/>
    • Volume sphere: V = 4/3πr³<br/>
    • Log: log(ab)=log a+log b<br/>
    • Compound interest: A = P(1+r/n)^nt<br/>
    • Trigonometry: SOH-CAH-TOA<br/><br/>
    <em>Need help with a specific topic? Just ask!</em>`;
  // Default
  return `I understand you're asking about <strong>"${text}"</strong>.<br/><br/>
    Here's how I can help:<br/>
    • Ask me to explain any specific topic from your syllabus<br/>
    • Request study tips for a specific subject<br/>
    • Ask about exam techniques for KCSE<br/>
    • Request a formula or definition<br/><br/>
    <em>Try: "Explain photosynthesis" or "How to solve simultaneous equations"</em>`;
}

// ══════════════════════════════════════════════════════════════════════
// 10. ADMIN LIVE DASHBOARD (updated from DB)
// ══════════════════════════════════════════════════════════════════════
views['a-dash'] = () => {
  const classes    = DB.classes;
  const students   = DB.students;
  const teachers   = DB.teachers;
  const active     = students.filter(s=>s.status==='Active').length;
  const atRisk     = students.filter(s=>s.status==='At risk').length;
  const loans      = Library.getLoans().filter(l=>!l.returned).length;
  const overdueLib = Library.getOverdue().length;
  const unreadMsgs = Object.values(DB.users||{}).reduce((a,u)=>{
    try{ const msgs=JSON.parse(localStorage.getItem('sa_inbox_'+u.id)||'[]'); return a+msgs.filter(m=>!m.read).length; }catch{return a;}
  },0);
  const feeTotal   = FeeManager.getAllPayments().reduce((a,p)=>a+p.amount,0);
  const leaves     = (()=>{try{return JSON.parse(localStorage.getItem('sa_leaves')||'[]').filter(l=>l.status==='Approved');}catch{return[];}})().length;
  const avgAtt     = students.length?Math.round(students.reduce((a,s)=>a+s.attend,0)/students.length):0;
  const avgGPA     = students.length?parseFloat((students.reduce((a,s)=>a+s.gpa,0)/students.length).toFixed(1)):0;
  const meanScore  = Math.round(avgGPA*20);

  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">School overview — live</div>
        <div class="page-sub">${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · Term 2, 2026 · All data from database</div></div>
      <button class="btn btn-sm" onclick="loadView('a-dash')">🔄 Refresh</button>
    </div>
  </div>
  <!-- Row 1: People -->
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px;">
    ${[['👥 Students',students.length,'Active: '+active,'b-blue'],['👩‍🏫 Teachers',teachers.length,teachers.filter(t=>t.status==='Active').length+' active','b-green'],['🏫 Classes',classes.length,'8 streams','b-purple'],['⚠️ At Risk',atRisk,atRisk>0?'Need intervention':'All good',atRisk>0?'b-red':'b-green']].map(([l,v,s,b])=>`
      <div class="card" style="padding:14px;text-align:center;">
        <div style="font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">${l}</div>
        <div style="font-size:28px;font-weight:300;margin-bottom:4px;">${v}</div>
        <span class="badge ${b}" style="font-size:10px;">${s}</span>
      </div>`).join('')}
  </div>
  <!-- Row 2: Academic -->
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px;">
    ${[['📊 School Mean',meanScore+'%','Grade: '+(meanScore>=70?'B+':meanScore>=60?'B':'C+'),meanScore>=70?'b-green':'b-amber'],['✅ Avg Attendance',avgAtt+'%',avgAtt>=85?'Good standing':avgAtt>=75?'Satisfactory':'Below target',avgAtt>=85?'b-green':'b-amber'],['💳 Fees collected','KES '+(Math.round(feeTotal/1000))+'k',FeeManager.getAllPayments().length+' payments','b-blue'],['📚 Library loans',loans,overdueLib+' overdue',overdueLib>0?'b-amber':'b-green']].map(([l,v,s,b])=>`
      <div class="card" style="padding:14px;text-align:center;">
        <div style="font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">${l}</div>
        <div style="font-size:24px;font-weight:300;margin-bottom:4px;">${v}</div>
        <span class="badge ${b}" style="font-size:10px;">${s}</span>
      </div>`).join('')}
  </div>
  <!-- Row 3: Operations -->
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px;">
    ${[['📱 Unread messages',unreadMsgs,'Across all users',unreadMsgs>5?'b-amber':'b-green'],['📋 Teachers on leave',leaves,leaves>0?'Substitutes needed':'All present',leaves>0?'b-amber':'b-green'],['🧠 AI warnings',students.filter(s=>s.status==='At risk').length,'High-risk students',students.filter(s=>s.status==='At risk').length>0?'b-red':'b-green'],['📋 Audit log entries',RBAC.getAuditLogs().length,'Actions tracked today','b-blue']].map(([l,v,s,b])=>`
      <div class="card" style="padding:14px;text-align:center;">
        <div style="font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">${l}</div>
        <div style="font-size:24px;font-weight:300;margin-bottom:4px;">${v}</div>
        <span class="badge ${b}" style="font-size:10px;">${s}</span>
      </div>`).join('')}
  </div>
  <!-- Classes grid -->
  <div class="two-col">
    <div class="card"><div class="card-hdr"><div class="card-title">Classes & teachers (live)</div></div>
      <table><tr><th>Class</th><th>Class Teacher</th><th>Students</th><th>Avg GPA</th><th>Attend.</th></tr>
        ${classes.map(c=>`<tr>
          <td style="font-weight:700;">Form ${c.id}</td>
          <td style="font-size:12px;">${c.classTeacherName||'<span style="color:var(--amber-dk);">Unassigned</span>'}</td>
          <td>${DB.students.filter(s=>s.form===c.id&&s.status!=='Transferred').length}</td>
          <td><span class="badge ${c.avgGpa>=3.5?'b-green':c.avgGpa>=3.0?'b-blue':'b-amber'}">${c.avgGpa}</span></td>
          <td><span class="badge ${c.avgAttend>=90?'b-green':c.avgAttend>=80?'b-blue':'b-amber'}">${c.avgAttend}%</span></td>
        </tr>`).join('')}
      </table>
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Quick actions</div></div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${[['➕ Enrol student','a-enrol','btn-primary'],['📝 Record payment','a-fee-record',''],['📢 Post announcement','a-ann',''],['📱 Send SMS','a-sms',''],['🤖 AI Intelligence','a-ai',''],['🪪 Print ID cards','a-id-cards',''],['🔐 RBAC & Audit','a-rbac',''],['🗃️ ERD Schema','a-erd','']].map(([l,v,cls])=>`
          <button class="btn ${cls}" style="text-align:left;" onclick="loadView('${v}')">${l}</button>`).join('')}
      </div>
    </div>
  </div>`;
};


// ── CURRICULUM MAP VIEW ──────────────────────────────────────────────
views['a-curriculum'] = () => {
  const fw = Curriculum.frameworks;
  return `<div class="page-header">
    <div><div class="page-title">📚 Curriculum Framework</div>
      <div class="page-sub">Kenya 8-4-4 · CBC · Subject strands · Assessment structure</div></div>
  </div>
  <div class="two-col" style="margin-bottom:18px;">
    ${Object.entries(fw).map(([key,f])=>`<div class="card" style="border-top:4px solid ${key==='8-4-4'?'var(--blue)':'var(--green)'};">
      <div style="font-size:16px;font-weight:700;margin-bottom:4px;">${f.name}</div>
      <div style="font-size:12px;color:var(--muted);margin-bottom:12px;">${f.description}</div>
      ${key==='8-4-4'?`<div style="margin-bottom:10px;">
          <div style="font-size:11px;font-weight:600;text-transform:uppercase;color:var(--hint);margin-bottom:6px;">Assessment breakdown</div>
          ${Object.entries(f.assessment).map(([k,v])=>`<div class="prog-row" style="margin-bottom:4px;">
            <div style="width:80px;font-size:12px;">${k}</div>
            <div class="prog-track"><div class="prog-fill" style="width:${parseInt(v)}%;background:var(--blue);"></div></div>
            <div class="prog-val">${v}</div>
          </div>`).join('')}
        </div>
        <div>
          <div style="font-size:11px;font-weight:600;text-transform:uppercase;color:var(--hint);margin-bottom:6px;">Grading scale</div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;">
            ${Object.entries(f.grading).map(([g,d])=>`<span class="badge ${g.startsWith('A')?'b-green':g.startsWith('B')?'b-blue':g.startsWith('C')?'b-amber':'b-red'}" style="font-size:10px;">${g}: ≥${d.min}% (${d.points}pts)</span>`).join('')}
          </div>
        </div>`
      :`<div>
          <div style="font-size:11px;font-weight:600;text-transform:uppercase;color:var(--hint);margin-bottom:6px;">Core competencies</div>
          ${f.strands.map(s=>`<div style="padding:4px 0;border-bottom:0.5px solid var(--border);font-size:12px;">✓ ${s}</div>`).join('')}
        </div>`}
    </div>`).join('')}
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">Subject strand mapping</div></div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
      ${Object.entries(Curriculum.cbcStrands).map(([subj,strands])=>`<div style="border:1px solid var(--border);border-radius:8px;padding:10px;">
        <div style="font-size:13px;font-weight:600;margin-bottom:6px;">${subj}</div>
        ${strands.map(s=>`<div style="font-size:11px;color:var(--muted);padding:2px 0;">• ${s}</div>`).join('')}
      </div>`).join('')}
    </div>
  </div>`;
};

// ── PRINT CUMULATIVE REPORT ──────────────────────────────────────────
function printCumulativeReport(studentId) {
  const s = DB.students.find(x=>x.id===studentId)||{};
  toast('Opening cumulative report for printing...');
  const win = window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Progress Report — ${s.name}</title>
  <style>body{font-family:Arial,sans-serif;padding:28px;color:#1a1a1a;max-width:800px;margin:0 auto;}
  h1{color:#185FA5;font-size:18px;}h2{color:#185FA5;font-size:14px;border-bottom:2px solid #185FA5;padding-bottom:6px;margin-top:18px;}
  table{width:100%;border-collapse:collapse;font-size:12px;margin:10px 0;}
  th{background:#185FA5;color:white;padding:6px 8px;text-align:left;}
  td{padding:6px 8px;border-bottom:1px solid #eee;}
  .up{color:green;font-weight:700;}.dn{color:red;font-weight:700;}
  @media print{@page{margin:8mm;}}</style></head><body>
  <div style="display:flex;align-items:center;gap:16px;border-bottom:3px solid #185FA5;padding-bottom:12px;margin-bottom:18px;">
    <div style="width:50px;height:50px;background:#185FA5;border-radius:8px;display:flex;align-items:center;justify-content:center;"><svg viewBox="0 0 24 24" width="28" height="28" fill="white"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg></div>
    <div><h1>Sunrise Academy — Cumulative Progress Report</h1>
    <p style="color:#666;font-size:12px;">${s.name} · ${s.id} · Form ${s.form} · Generated ${new Date().toLocaleString()}</p></div>
  </div>
  <p style="color:#666;font-size:12px;">This report shows academic performance from Form 1 Term 1 through the current term.</p>
  <h2>Term-by-Term Performance</h2>
  <p style="color:#999;font-size:12px;font-style:italic;">Full data available on the portal. Print from the Progress Tracker page for complete chart and subject breakdown.</p>
  <h2>Student Details</h2>
  <table><tr><th>Field</th><th>Value</th></tr>
    ${[['Name',s.name||'—'],['Admission No.',s.id||'—'],['Current Form',s.form||'—'],['GPA',s.gpa||'—'],['Attendance',s.attend+'%'],['Status',s.status||'—']].map(([l,v])=>`<tr><td>${l}</td><td><strong>${v}</strong></td></tr>`).join('')}
  </table>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

// addSMSLog helper (needed by bulk SMS)
function addSMSLog(entry) {
  try {
    const logs = JSON.parse(localStorage.getItem('sa_sms_log')||'[]');
    logs.unshift(entry);
    localStorage.setItem('sa_sms_log', JSON.stringify(logs.slice(0,200)));
  } catch {}
}
