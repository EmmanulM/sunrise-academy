// ═══════════════════════════════════════════════════════════════════════
//  VIEWS_FULL.JS  —  Fixed overrides for broken views
//  Only overrides what was broken. Leaves working views alone.
// ═══════════════════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════════════════
// 1. STUDENT DASHBOARD  (was crashing on DB.feeStatements)
// ══════════════════════════════════════════════════════════════════════
views['s-dash'] = () => {
  const sid = currentUser?.id || 'SA/001';
  const s   = DB.students.find(x => x.id === sid) || {};

  // ── grades ──────────────────────────────────────────────────────────
  const grades = typeof generateGrades === 'function' ? generateGrades(sid) : [];
  const mean   = grades.length ? Math.round(grades.reduce((a,g)=>a+g.pct,0)/grades.length) : 0;
  const meanGrade = mean>=80?'A':mean>=75?'A-':mean>=70?'B+':mean>=65?'B':mean>=60?'B-':mean>=55?'C+':mean>=50?'C':'D+';

  // ── fees — use DB.getStudentFees, NOT DB.feeStatements ───────────────
  const feeRows = (typeof DB.getStudentFees === 'function')
    ? DB.getStudentFees(sid)
    : (DB.fees || []);
  const balance = feeRows.reduce((a,f) => a + Math.max(0,(f.amount||0)-(f.paid||0)), 0);

  // ── time greeting ────────────────────────────────────────────────────
  const hour  = new Date().getHours();
  const greeting = hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';
  const firstName = (s.name||'Student').split(' ').slice(-1)[0];
  const pos   = Math.min(30, Math.max(1, Math.round((4.0-(s.gpa||3.0))*5)+1));

  // ── today's timetable ────────────────────────────────────────────────
  const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const today    = dayNames[new Date().getDay()];
  const cls      = DB.classes.find(c => c.id === s.form) || {};
  const todaySlots = (cls.timetable||[]).map(slot => {
    const d = slot[today];
    if (!d || !Array.isArray(d) || !d[1] || d[1]==='Free') return null;
    return { time: (slot.time||'').split('–')[0], subject:d[1], room:d[2]||'' };
  }).filter(Boolean).slice(0,5);

  // ── pending assignments ──────────────────────────────────────────────
  const formNum = (s.form||'3')[0];
  const pending = (typeof LMS!=='undefined'?(LMS.assignments||[]):[])
    .filter(a => !a.submitted && (!a.form || a.form===formNum))
    .slice(0,3);

  // ── announcements ────────────────────────────────────────────────────
  const anns = (DB.announcements||[]).slice(0,3);

  return `
  <div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
      <div>
        <div class="page-title">${greeting}, ${firstName} 👋</div>
        <div class="page-sub">${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · Term 2, 2026</div>
      </div>
      <div style="font-size:12px;background:var(--green-lt);color:var(--green-dk);font-weight:600;padding:5px 14px;border-radius:99px;border:1px solid #bbf7cc;">
        Form ${s.form||'—'} · ${s.id||'—'} · ${s.status||'Active'}
      </div>
    </div>
  </div>

  <!-- Welcome banner -->
  <div class="card-welcome" style="margin-bottom:20px;">
    <div>
      <h2>Welcome back, ${firstName}!</h2>
      <p>Term 2 academic summary. You are ranked <strong>#${pos}</strong> in Form ${s.form||'—'}.
      ${mean>=70?'Excellent performance — keep it up!':mean>=50?'Good progress. Push harder!':'Focus on improving weaker subjects.'}</p>
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" onclick="loadView('s-grades')">📊 My Grades</button>
        <button class="btn btn-sm" onclick="loadView('s-cumulative')">📈 Progress Tracker</button>
        <button class="btn btn-sm" onclick="loadView('s-exams-online')">🧪 Online Exams</button>
        <button class="btn btn-sm" onclick="loadView('s-lms')">📚 E-Learning</button>
      </div>
    </div>
    <div class="card-welcome-illustration">🎓</div>
  </div>

  <!-- KPI row -->
  <div class="metric-grid">
    ${mCard('Mean Score', mean+'%', meanGrade+' · Term 2', mean>=60)}
    ${mCard('GPA', (+(s.gpa||0)).toFixed(1), (s.gpa||0)>=3.0?'Good standing':'Needs work', (s.gpa||0)>=3.0)}
    ${mCard('Attendance', (s.attend||0)+'%', (s.attend||0)>=85?'✓ Good':'⚠ Below target', (s.attend||0)>=85)}
    ${mCard('Fee Balance', balance>0?'KES '+balance.toLocaleString():'All Cleared', balance===0?'Fully paid ✓':'Outstanding', balance===0)}
  </div>

  <div class="two-col" style="align-items:start;">
    <!-- LEFT -->
    <div>
      <!-- Subject bars -->
      <div class="card">
        <div class="card-hdr">
          <div class="card-title">📊 Subject Performance</div>
          <span class="table-view-all" onclick="loadView('s-grades')">View all →</span>
        </div>
        ${grades.length ? grades.slice(0,7).map(g=>`
          <div class="prog-row">
            <div style="font-size:12px;font-weight:500;width:115px;flex-shrink:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${g.subject}">${g.subject}</div>
            <div class="prog-track">
              <div class="prog-fill" style="width:${g.pct}%;background:${g.pct>=70?'var(--green)':g.pct>=50?'var(--blue)':'var(--amber)'}"></div>
            </div>
            <div class="prog-val">${g.pct}%</div>
            <span class="badge ${g.pct>=70?'b-green':g.pct>=50?'b-blue':'b-amber'}" style="font-size:10px;min-width:28px;text-align:center;">${g.grade}</span>
          </div>`).join('')
        : '<p style="color:var(--muted);font-size:13px;padding:8px 0;">No grades recorded yet.</p>'}
      </div>

      <!-- Pending assignments -->
      <div class="card">
        <div class="card-hdr">
          <div class="card-title">📝 Pending Assignments</div>
          <span class="table-view-all" onclick="loadView('s-lms')">View all →</span>
        </div>
        ${pending.length ? pending.map(a=>`
          <div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border);">
            <div style="width:36px;height:36px;background:var(--amber-lt);border-radius:var(--r-sm);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;">📝</div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${a.title}</div>
              <div style="font-size:11px;color:var(--muted);">${a.subject} · Due ${a.dueDate} · ${a.marks} marks</div>
            </div>
            <button class="btn btn-sm btn-primary" style="flex-shrink:0;" onclick="loadView('s-lms')">Open</button>
          </div>`).join('')
        : `<div style="text-align:center;padding:20px;color:var(--muted);font-size:13px;">🎉 No pending assignments!</div>`}
      </div>
    </div>

    <!-- RIGHT -->
    <div>
      <!-- Today's timetable -->
      <div class="card">
        <div class="card-hdr">
          <div class="card-title">📅 Today — ${today}</div>
          <span class="table-view-all" onclick="loadView('s-tt')">Full timetable →</span>
        </div>
        ${todaySlots.length ? todaySlots.map(slot=>`
          <div style="display:flex;gap:10px;padding:9px 0;border-bottom:1px solid var(--border);align-items:center;">
            <div style="font-size:10px;color:var(--hint);width:60px;flex-shrink:0;">${slot.time}</div>
            <div style="padding:4px 10px;border-radius:6px;font-size:12px;font-weight:600;background:var(--green-lt);color:var(--green-dk);flex:1;">${slot.subject}</div>
            <div style="font-size:11px;color:var(--hint);">${slot.room}</div>
          </div>`).join('')
        : `<div style="text-align:center;padding:20px;color:var(--muted);font-size:13px;">No classes today${today==='Saturday'||today==='Sunday'?' (Weekend)':''}</div>`}
      </div>

      <!-- Announcements -->
      <div class="card">
        <div class="card-hdr">
          <div class="card-title">📢 Announcements</div>
          <span class="table-view-all" onclick="loadView('s-ann')">View all →</span>
        </div>
        ${anns.map(a=>`
          <div class="ann-item" style="cursor:pointer;" onclick="loadView('s-ann')">
            <div class="ann-title">${a.title}</div>
            <div class="ann-body">${(a.body||'').slice(0,80)}…</div>
            <div class="ann-meta">${a.date||''} · ${a.cat||a.category||'General'}</div>
          </div>`).join('')}
      </div>

      <!-- Fee balance card -->
      <div class="${balance>0?'card-finance-blue':'card-finance-green'}" style="border-radius:var(--r-lg);padding:20px 22px;">
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="font-size:28px;">💳</div>
          <div style="flex:1;">
            <div style="font-size:11px;opacity:.75;text-transform:uppercase;letter-spacing:.06em;font-weight:600;">Fee Balance</div>
            <div style="font-size:22px;font-weight:800;line-height:1.2;">KES ${balance.toLocaleString()}</div>
            <div style="font-size:11px;opacity:.75;">${balance>0?'Outstanding · Pay via M-Pesa Paybill 123456':'All fees cleared ✓'}</div>
          </div>
          <button onclick="loadView('s-fees')"
            style="background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,.3);color:white;padding:8px 12px;border-radius:var(--r-sm);font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;"
            onmouseover="this.style.background='rgba(255,255,255,0.32)'"
            onmouseout="this.style.background='rgba(255,255,255,0.2)'">View →</button>
        </div>
      </div>
    </div>
  </div>`;
};

// ══════════════════════════════════════════════════════════════════════
// 2. PROGRESS TRACKER  (was crashing on undefined s.form)
// ══════════════════════════════════════════════════════════════════════
views['s-cumulative'] = () => {
  const sid  = currentUser?.id || 'SA/001';
  const s    = DB.students.find(x => x.id === sid) || DB.students[0] || {};
  if (!s.id) return '<div class="card"><p style="color:var(--muted);padding:20px;text-align:center;">Student not found.</p></div>';
  const form = parseInt((s.form||'3')[0]) || 3;
  return _buildCumulativeView(sid, form, s);
};

views['p-cumulative'] = () => {
  const cid  = currentUser?.childId || '';
  const s    = (cid ? DB.students.find(x => x.id === cid) : null) || DB.students[0] || {};
  const form = parseInt((s.form||'3')[0]) || 3;
  return _buildCumulativeView(s.id||'SA/001', form, s);
};

function _buildCumulativeView(sid, currentForm, s) {
  // Build term list: Form 1 T1 → current form T2
  const TERMS = [];
  for (let f = 1; f <= currentForm; f++) {
    const maxT = (f === currentForm) ? 2 : 3;
    for (let t = 1; t <= maxT; t++) {
      TERMS.push({ form:f, term:t, label:`F${f}T${t}` });
    }
  }

  // Generate per-term data from GPA with realistic variation
  const baseGPA = +(s.gpa||3.0);
  const seedBase = parseInt((sid||'1').replace(/\D/g,'')) || 1;

  const termData = TERMS.map((tt, i) => {
    const saved = (() => {
      try {
        const d = JSON.parse(localStorage.getItem('sa_cumulative_'+sid)||'{}');
        return d[`${tt.form}-${tt.term}`] || null;
      } catch { return null; }
    })();
    if (saved) return { ...tt, ...saved };

    const seed       = seedBase + tt.form*10 + tt.term;
    const formFactor = 1 - (currentForm - tt.form) * 0.07;
    const termFactor = tt.term===1 ? -0.04 : tt.term===2 ? 0 : 0.03;
    const variation  = ((seed % 7) - 3) * 0.08;
    const gpa   = +Math.min(4.0, Math.max(0.5, baseGPA*formFactor+termFactor+variation)).toFixed(1);
    const mean  = Math.min(99, Math.max(35, Math.round(gpa*20)));
    const grade = mean>=80?'A':mean>=75?'A-':mean>=70?'B+':mean>=65?'B':mean>=60?'B-':mean>=55?'C+':mean>=50?'C':mean>=45?'C-':'D+';
    const attend= Math.min(100, Math.max(60, Math.round((s.attend||88)+(seed%11)-5)));
    return { ...tt, gpa, mean, grade, attend };
  });

  // Subject trends
  const subjects = (FORM_SUBJECTS[currentForm] || CORE_SUBJECTS || []).slice(0,8);
  const subjectTrend = subjects.map(subj => {
    const trend = TERMS.map(tt => {
      const seed = seedBase + tt.form*10 + tt.term + (subj.charCodeAt(0)||0);
      const base = baseGPA * 20;
      const ff   = 1 - (currentForm - tt.form) * 0.06;
      return { label: tt.label, pct: Math.min(99, Math.max(35, Math.round(base*ff+((seed%9)-4)))) };
    });
    const first = trend[0]?.pct || 50;
    const last  = trend[trend.length-1]?.pct || 50;
    return { subj, trend, dir: last - first };
  });

  const firstMean = termData[0]?.mean || 50;
  const lastMean  = termData[termData.length-1]?.mean || 50;
  const improving = lastMean >= firstMean;

  return `
  <div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
      <div>
        <div class="page-title">📈 Academic Progress — ${s.name||'Student'}</div>
        <div class="page-sub">Form 1 Term 1 → Present · ${TERMS.length} terms tracked</div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="printCumulativeReport('${sid}')">🖨️ Print Report</button>
    </div>
  </div>

  <!-- Bar chart -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr">
      <div class="card-title">Mean score progression</div>
      <span class="badge ${improving?'b-green':'b-red'}">${improving?'↑ Improving':'↓ Declining'}</span>
    </div>
    <div style="display:flex;align-items:flex-end;gap:5px;height:130px;padding:0 4px 4px;overflow-x:auto;">
      ${termData.map(td => `
        <div style="display:flex;flex-direction:column;align-items:center;gap:2px;flex:1;min-width:32px;">
          <div style="font-size:9px;font-weight:700;color:${td.mean>=70?'var(--green-dk)':td.mean>=50?'var(--blue-dk)':'var(--red-dk)'};">${td.mean}%</div>
          <div style="width:100%;background:${td.mean>=80?'var(--green)':td.mean>=65?'var(--blue)':td.mean>=50?'var(--amber)':'var(--red)'};border-radius:4px 4px 0 0;height:${Math.max(8, Math.round(td.mean*0.85))}px;transition:height .3s;"></div>
          <div style="font-size:9px;color:var(--hint);white-space:nowrap;">F${td.form}T${td.term}</div>
          <div style="font-size:9px;font-weight:600;">${td.grade}</div>
        </div>`).join('')}
    </div>
  </div>

  <!-- Term summary table -->
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Term-by-term summary</div></div>
    <div style="overflow-x:auto;">
      <table style="font-size:13px;">
        <tr><th>Term</th><th>Mean Score</th><th>Grade</th><th>GPA</th><th>Attendance</th><th>Change</th><th>Status</th></tr>
        ${termData.map((td,i) => {
          const prev   = termData[i-1];
          const change = prev ? td.mean - prev.mean : 0;
          const isCur  = i === termData.length - 1;
          return `<tr style="${isCur?'background:var(--green-lt);font-weight:600;':''}">
            <td>Form ${td.form} · Term ${td.term}${isCur?' <span class="badge b-green" style="font-size:9px;">Current</span>':''}</td>
            <td style="font-size:16px;font-weight:300;color:${td.mean>=70?'var(--green-dk)':td.mean>=50?'var(--blue-dk)':'var(--red-dk)'};">${td.mean}%</td>
            <td><span class="badge ${td.mean>=70?'b-green':td.mean>=50?'b-blue':'b-red'}">${td.grade}</span></td>
            <td>${td.gpa}</td>
            <td>${td.attend}%</td>
            <td style="font-weight:700;color:${change>0?'var(--green-dk)':change<0?'var(--red-dk)':'var(--muted)'};">
              ${i===0?'—':change>0?'↑ +'+change:change<0?'↓ '+change:'→ 0'}
            </td>
            <td><span class="badge ${td.mean>=60?'b-green':td.mean>=50?'b-amber':'b-red'}" style="font-size:11px;">
              ${td.mean>=60?'On track':td.mean>=50?'Average':'Below avg'}
            </span></td>
          </tr>`;
        }).join('')}
      </table>
    </div>
  </div>

  <!-- Subject trend table -->
  <div class="card">
    <div class="card-hdr">
      <div class="card-title">Subject trends across all terms</div>
      <div style="font-size:11px;color:var(--muted);">↑ Green = improving &nbsp;·&nbsp; ↓ Red = declining</div>
    </div>
    <div style="overflow-x:auto;">
      <table style="font-size:12px;">
        <tr>
          <th style="min-width:130px;">Subject</th>
          ${TERMS.map(t=>`<th style="text-align:center;min-width:36px;font-size:10px;">F${t.form}T${t.term}</th>`).join('')}
          <th>Trend</th>
        </tr>
        ${subjectTrend.map(({subj,trend,dir}) => `
          <tr>
            <td style="font-weight:600;">${subj}</td>
            ${trend.map(t=>`<td style="text-align:center;"><span style="font-size:11px;font-weight:600;color:${t.pct>=70?'var(--green-dk)':t.pct>=50?'var(--blue-dk)':'var(--red-dk)'};">${t.pct}%</span></td>`).join('')}
            <td style="font-weight:700;white-space:nowrap;color:${dir>5?'var(--green-dk)':dir<-5?'var(--red-dk)':'var(--muted)'};">
              ${dir>5?'↑ +'+Math.round(dir):dir<-5?'↓ '+Math.round(dir):'→ stable'}
            </td>
          </tr>`).join('')}
      </table>
    </div>
  </div>`;
}

// ══════════════════════════════════════════════════════════════════════
// 3. ONLINE EXAMS  (do NOT redefine - the original in views.js works)
//    Just add a printCumulativeReport stub and profile fixes below
// ══════════════════════════════════════════════════════════════════════

function printCumulativeReport(studentId) {
  const el = document.querySelector('#content');
  if (!el) return;
  const win = window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Progress Report</title>
  <style>*{box-sizing:border-box;margin:0;padding:0;}body{font-family:Arial,sans-serif;padding:20px;font-size:12px;color:#1a1a1a;}
  table{width:100%;border-collapse:collapse;}th{background:#1a7a3c;color:white;padding:7px 10px;text-align:left;font-size:11px;}
  td{padding:6px 10px;border-bottom:1px solid #e5e7eb;}@page{size:A4;margin:10mm;}@media print{body{padding:0;}}</style>
  </head><body>${el.innerHTML}<script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

// ══════════════════════════════════════════════════════════════════════
// 4. PROFILE  (complete edit + photo upload)
// ══════════════════════════════════════════════════════════════════════
views['profile'] = () => {
  const u  = currentUser || {};
  const s  = currentRole==='student' ? DB.students.find(x=>x.id===u.id)||{} : {};
  const t  = currentRole==='teacher' ? DB.teachers.find(x=>x.staffId===u.id||x.id===u.id)||{} : {};
  const ph = ls.get('profile_photo_'+(u.id||''), '');
  const ini= (u.name||'').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()||'?';
  const roleLabel = {student:'Student',teacher:'Teaching Staff',admin:'Administrator',parent:'Parent/Guardian',accountant:'Finance Officer'}[currentRole]||'User';

  return `
  <div class="page-header">
    <div class="page-title">My Profile</div>
    <div class="page-sub">Manage your account, security &amp; preferences</div>
  </div>

  <div class="two-col" style="align-items:start;">
    <div>
      <div class="card" style="text-align:center;padding:32px 24px 24px;">
        <div style="position:relative;display:inline-block;margin-bottom:16px;">
          <div id="profile-avatar" style="width:96px;height:96px;border-radius:50%;background:var(--green-lt);color:var(--green-dk);display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:700;border:3px solid var(--green);margin:0 auto;overflow:hidden;">
            ${ph?`<img src="${ph}" style="width:100%;height:100%;object-fit:cover;"/>`:`<span>${ini}</span>`}
          </div>
          <label for="photo-upload" style="position:absolute;bottom:0;right:0;width:28px;height:28px;background:var(--green);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;border:2px solid white;" title="Change photo">
            <span style="color:white;font-size:13px;">📷</span>
          </label>
          <input type="file" id="photo-upload" accept="image/*" style="display:none;" onchange="uploadProfilePhoto(event)"/>
        </div>
        <div style="font-size:18px;font-weight:700;margin-bottom:4px;">${u.name||'—'}</div>
        <div style="margin-bottom:8px;"><span class="badge b-green">${roleLabel}</span></div>
        <div style="font-size:12px;color:var(--muted);font-family:monospace;">${u.id||'—'}</div>
        ${currentRole==='student'?`<div style="font-size:12px;color:var(--hint);margin-top:4px;">Form ${s.form||'—'} · ${s.status||'Active'}</div>`:''}
        ${currentRole==='teacher'?`<div style="font-size:12px;color:var(--hint);margin-top:4px;">${t.subject||'—'} · TSC ${t.tscNo||'—'}</div>`:''}
      </div>

      <div class="card">
        <div class="card-hdr"><div class="card-title">🔐 Security</div></div>
        ${[
          ['🔑 Change password','showChangePasswordModal()'],
          ['📱 Two-factor auth',"loadView('profile-2fa')"],
          ['📋 Login history','showLoginHistory()'],
        ].map(([l,fn])=>`
          <div onclick="${fn}" style="display:flex;align-items:center;gap:10px;padding:11px 8px;border-bottom:1px solid var(--border);cursor:pointer;border-radius:6px;transition:background .15s;" onmouseover="this.style.background='var(--green-lt)'" onmouseout="this.style.background=''">
            <span style="font-size:15px;">${l.split(' ')[0]}</span>
            <span style="font-size:13px;font-weight:500;flex:1;">${l.split(' ').slice(1).join(' ')}</span>
            <span style="color:var(--hint);">›</span>
          </div>`).join('')}
        <div style="padding-top:12px;">
          <button class="btn btn-sm" style="width:100%;background:var(--red-lt);color:var(--red);border-color:var(--red-lt);" onclick="confirmLogout()">Sign out</button>
        </div>
      </div>
    </div>

    <div>
      <div class="card">
        <div class="card-hdr">
          <div class="card-title">Personal information</div>
          <button class="btn btn-primary btn-sm" onclick="saveProfileChanges()">💾 Save</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
          <div style="grid-column:1/-1;"><label class="fi-label">Full name</label>
            <input class="fi" id="prof-name" value="${u.name||''}"/></div>
          <div><label class="fi-label">Email</label>
            <input class="fi" id="prof-email" type="email" value="${u.email||''}"/></div>
          <div><label class="fi-label">Phone</label>
            <input class="fi" id="prof-phone" type="tel" value="${u.phone||''}"/></div>
          ${currentRole==='student'?`
          <div><label class="fi-label">Date of birth</label>
            <input class="fi" id="prof-dob" type="date" value="${s.dob||''}"/></div>
          <div><label class="fi-label">Gender</label>
            <select class="fi" id="prof-gender">
              <option value="M" ${s.gender==='M'?'selected':''}>Male</option>
              <option value="F" ${s.gender==='F'?'selected':''}>Female</option>
            </select></div>
          <div style="grid-column:1/-1;"><label class="fi-label">Parent / Guardian</label>
            <input class="fi" id="prof-parent" value="${s.parent||''}"/></div>`:''}
          ${currentRole==='teacher'?`
          <div><label class="fi-label">Department</label>
            <input class="fi" id="prof-dept" value="${t.dept||''}"/></div>
          <div><label class="fi-label">Qualification</label>
            <input class="fi" id="prof-qual" value="${t.qual||t.qualification||''}"/></div>`:''}
        </div>
        <div id="prof-save-msg" style="display:none;margin-top:10px;"></div>
      </div>

      <div class="card">
        <div class="card-hdr"><div class="card-title">⚙️ Preferences</div></div>
        ${[
          ['Email notifications','pref-email',true],
          ['SMS alerts for fees','pref-sms',true],
          ['Grade update alerts','pref-grades',true],
          ['Announcement push','pref-ann',false],
        ].map(([l,id,def])=>{
          const on=ls.get(id,def);
          return `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
            <span style="font-size:13px;font-weight:500;">${l}</span>
            <div onclick="togglePref('${id}')" id="${id}-toggle" style="width:44px;height:24px;border-radius:99px;background:${on?'var(--green)':'#d1d5db'};cursor:pointer;position:relative;transition:background .2s;flex-shrink:0;">
              <div id="${id}-thumb" style="width:20px;height:20px;background:white;border-radius:50%;position:absolute;top:2px;left:${on?'22':'2'}px;transition:left .2s;box-shadow:0 1px 3px rgba(0,0,0,.2);"></div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>`;
};

function uploadProfilePhoto(event) {
  const file = event.target.files[0]; if (!file) return;
  if (file.size > 2*1024*1024) { toast('Image must be under 2MB'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    const d = e.target.result;
    ls.set('profile_photo_'+(currentUser?.id||''), d);
    const av = document.getElementById('profile-avatar');
    if (av) av.innerHTML = `<img src="${d}" style="width:100%;height:100%;object-fit:cover;"/>`;
    const top = document.getElementById('top-avatar-img');
    if (top) top.innerHTML = `<img src="${d}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>`;
    toast('Photo updated ✓');
  };
  reader.readAsDataURL(file);
}

function saveProfileChanges() {
  const name = document.getElementById('prof-name')?.value.trim();
  if (!name) { toast('Name cannot be empty'); return; }
  if (currentUser) {
    currentUser.name  = name;
    currentUser.email = document.getElementById('prof-email')?.value.trim()||currentUser.email;
    currentUser.phone = document.getElementById('prof-phone')?.value.trim()||currentUser.phone;
    const users = DB.users;
    if (users[currentUser.id]) {
      users[currentUser.id].name  = name;
      users[currentUser.id].email = currentUser.email;
      users[currentUser.id].phone = currentUser.phone;
      DB.users = users;
    }
  }
  if (currentRole==='student') {
    const students = DB.students;
    const idx = students.findIndex(s=>s.id===currentUser?.id);
    if (idx>=0) {
      const par = document.getElementById('prof-parent')?.value.trim();
      const dob = document.getElementById('prof-dob')?.value;
      const gen = document.getElementById('prof-gender')?.value;
      if (par) students[idx].parent = par;
      if (dob) students[idx].dob    = dob;
      if (gen) students[idx].gender = gen;
      DB.students = students;
    }
  }
  if (typeof RBAC!=='undefined') RBAC.log('profile.update','Profile updated');
  toast('Profile saved ✓');
  if (typeof updateTopbar==='function') updateTopbar();
  const msg = document.getElementById('prof-save-msg');
  if (msg) { msg.style.display='block'; msg.innerHTML='<span class="badge b-green">✓ Saved</span>'; setTimeout(()=>msg.style.display='none',3000); }
}

function togglePref(id) {
  const curr = ls.get(id, true);
  ls.set(id, !curr);
  const tog = document.getElementById(id+'-toggle');
  const thm = document.getElementById(id+'-thumb');
  if (tog) tog.style.background  = !curr?'var(--green)':'#d1d5db';
  if (thm) thm.style.left = !curr?'22px':'2px';
  toast('Preference saved ✓');
}

function showChangePasswordModal() {
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:14px;font-size:18px;font-weight:700;">🔑 Change password</div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">Current password</label><input class="fi" type="password" id="cp-cur" placeholder="Enter current password"/></div>
      <div><label class="fi-label">New password</label><input class="fi" type="password" id="cp-new" placeholder="Min 6 characters"/></div>
      <div><label class="fi-label">Confirm new password</label><input class="fi" type="password" id="cp-con" placeholder="Repeat new password"/></div>
      <div id="cp-err" style="display:none;color:var(--red);font-size:12px;background:var(--red-lt);padding:8px 12px;border-radius:var(--r-sm);"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="doChangePassword()">Update</button>
      </div>
    </div>`;
}

function doChangePassword() {
  const cur=document.getElementById('cp-cur')?.value,nw=document.getElementById('cp-new')?.value,con=document.getElementById('cp-con')?.value;
  const err=document.getElementById('cp-err');
  if(!cur||!nw){err.style.display='block';err.textContent='Fill in all fields';return;}
  if(nw.length<6){err.style.display='block';err.textContent='Password must be at least 6 characters';return;}
  if(nw!==con){err.style.display='block';err.textContent='Passwords do not match';return;}
  const users=DB.users,u=users[currentUser?.id];
  if(u&&u.pass!==cur){err.style.display='block';err.textContent='Current password is incorrect';return;}
  if(u){u.pass=nw;DB.users=users;}
  if(typeof RBAC!=='undefined')RBAC.log('security.password','Password changed');
  toast('Password updated ✓');closeModal();
}

function showLoginHistory() {
  const logs = typeof RBAC!=='undefined' ? RBAC.getAuditLogs().filter(l=>l.action==='auth.login').slice(0,15) : [];
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:14px;font-size:18px;font-weight:700;">📋 Login history</div>
    ${logs.length?`<table><tr><th>Date/Time</th><th>Device</th></tr>
      ${logs.map(l=>`<tr><td style="font-size:12px;">${l.timestamp}</td><td style="font-size:11px;color:var(--hint);">${(l.device||'').slice(0,50)}</td></tr>`).join('')}</table>`
    :'<p style="color:var(--muted);text-align:center;padding:20px;">No login history yet.</p>'}
    <div style="text-align:right;margin-top:12px;"><button class="btn" onclick="closeModal()">Close</button></div>`;
}

function confirmLogout() {
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="text-align:center;padding:10px 0 20px;">
      <div style="font-size:40px;margin-bottom:12px;">🚪</div>
      <div style="font-size:18px;font-weight:700;margin-bottom:8px;">Sign out?</div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:20px;">You will be returned to the login page.</div>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn" style="background:var(--red);color:white;border-color:var(--red);" onclick="doLogout()">Sign out</button>
      </div>
    </div>`;
}

// ══════════════════════════════════════════════════════════════════════
// 5. REPORT CARD  (with print-to-PDF)
// ══════════════════════════════════════════════════════════════════════
views['s-report'] = () => {
  const sid    = currentRole==='parent'?(currentUser?.childId||'SA/001'):(currentUser?.id||'SA/001');
  const s      = DB.students.find(x=>x.id===sid)||{};
  const year   = new Date().getFullYear();
  const grades = typeof generateGrades==='function' ? generateGrades(sid) : [];
  const mean   = grades.length ? Math.round(grades.reduce((a,g)=>a+g.pct,0)/grades.length) : 0;
  const meanGrade = mean>=80?'A':mean>=75?'A-':mean>=70?'B+':mean>=65?'B':mean>=60?'B-':mean>=55?'C+':mean>=50?'C':'D+';
  const cls    = DB.classes.find(c=>c.id===s.form)||{};
  const pos    = Math.min(30,Math.max(1,Math.round((4.0-(s.gpa||3))*5)+1));

  return `
  <div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
      <div><div class="page-title">🖨️ Report Card</div><div class="page-sub">Term 2, ${year} · Form ${s.form||'—'}</div></div>
      <button class="btn btn-primary" onclick="printReportCard('${sid}')">🖨️ Print / Save PDF</button>
    </div>
  </div>

  <div id="report-card-printable" style="max-width:820px;">
    <div style="background:linear-gradient(135deg,var(--green-dk),var(--green));color:white;border-radius:var(--r-lg) var(--r-lg) 0 0;padding:24px 28px;display:flex;align-items:center;gap:18px;">
      <div style="width:58px;height:58px;background:white;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
        <svg viewBox="0 0 24 24" width="32" height="32" fill="var(--green)"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg>
      </div>
      <div>
        <div style="font-size:20px;font-weight:700;font-family:var(--serif);">Sunrise Academy</div>
        <div style="font-size:12px;opacity:.85;">P.O. Box 1234-00100, Nairobi · Tel: 0700 000 000</div>
        <div style="font-size:13px;font-weight:600;margin-top:4px;">STUDENT ACADEMIC REPORT — TERM 2, ${year}</div>
      </div>
    </div>

    <div style="background:#f8fafc;border:1px solid var(--border);border-top:none;padding:14px 28px;">
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">
        ${[['Name',s.name||'—'],['Adm. No.',s.id||'—'],['Form','Form '+(s.form||'—')],['Class Teacher',cls.classTeacherName||'—'],
           ['Mean Score',mean+'%'],['Mean Grade',meanGrade],['Position','#'+pos],['Attendance',(s.attend||0)+'%']].map(([l,v])=>`
          <div><div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--hint);">${l}</div>
          <div style="font-size:13px;font-weight:700;">${v}</div></div>`).join('')}
      </div>
    </div>

    <div class="card" style="border-radius:0;border-top:none;padding:18px 28px;">
      <table style="font-size:12px;">
        <tr style="background:var(--green);">
          <th style="color:white;background:transparent;">Subject</th>
          <th style="color:white;background:transparent;text-align:center;">CAT1/30</th>
          <th style="color:white;background:transparent;text-align:center;">CAT2/30</th>
          <th style="color:white;background:transparent;text-align:center;">CAT3/30</th>
          <th style="color:white;background:transparent;text-align:center;">Exam/40</th>
          <th style="color:white;background:transparent;text-align:center;">Total%</th>
          <th style="color:white;background:transparent;text-align:center;">Grade</th>
          <th style="color:white;background:transparent;">Remarks</th>
        </tr>
        ${grades.map((g,i)=>`
          <tr style="${i%2===0?'background:#f9fafb;':''}">
            <td style="font-weight:600;">${g.subject}</td>
            <td style="text-align:center;">${g.cat1||'—'}</td>
            <td style="text-align:center;">${g.cat2||'—'}</td>
            <td style="text-align:center;">${g.cat3||'—'}</td>
            <td style="text-align:center;">${g.exam||'—'}</td>
            <td style="text-align:center;font-weight:700;color:${g.pct>=70?'var(--green-dk)':g.pct>=50?'var(--blue-dk)':'var(--red-dk)'};">${g.pct}%</td>
            <td style="text-align:center;font-weight:800;color:${g.pct>=70?'var(--green-dk)':g.pct>=50?'var(--blue-dk)':'var(--red-dk)'};">${g.grade}</td>
            <td style="font-size:11px;color:var(--muted);">${g.remarks||'—'}</td>
          </tr>`).join('')}
        <tr style="background:var(--green-lt);border-top:2px solid var(--green);">
          <td style="font-weight:800;">MEAN</td><td colspan="4"></td>
          <td style="text-align:center;font-size:16px;font-weight:800;color:var(--green-dk);">${mean}%</td>
          <td style="text-align:center;font-size:16px;font-weight:800;">${meanGrade}</td><td></td>
        </tr>
      </table>
    </div>

    <div style="border:1px solid var(--border);border-top:none;border-radius:0 0 var(--r-lg) var(--r-lg);padding:16px 28px;background:white;">
      <div class="two-col" style="margin-bottom:14px;">
        <div>
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--hint);margin-bottom:6px;">Class Teacher's Remarks</div>
          <div style="min-height:52px;padding:10px;background:var(--bg);border-radius:var(--r-sm);font-size:13px;color:var(--muted);border:1px dashed var(--border);">
            ${mean>=70?'Excellent performance this term. Keep it up!':mean>=60?'Good work. Maintain consistency.':mean>=50?'Satisfactory. Extra effort needed.':'Below expectation. Must improve significantly.'}
          </div>
        </div>
        <div>
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--hint);margin-bottom:6px;">Principal's Remarks</div>
          <div style="min-height:52px;padding:10px;background:var(--bg);border-radius:var(--r-sm);font-size:13px;color:var(--muted);border:1px dashed var(--border);">
            ${mean>=60?'A commendable performance. We are proud.':'We encourage this student to work harder and seek support.'}
          </div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;">
        ${[['Class Teacher',cls.classTeacherName||'—'],['Principal','Mr. Kimani'],['Parent/Guardian','___________']].map(([r,n])=>`
          <div style="text-align:center;">
            <div style="border-top:1px solid var(--text);padding-top:6px;margin-top:36px;">
              <div style="font-size:12px;font-weight:600;">${n}</div>
              <div style="font-size:10px;color:var(--hint);">${r}</div>
            </div>
          </div>`).join('')}
      </div>
    </div>
  </div>`;
};

function printReportCard(studentId) {
  const el = document.getElementById('report-card-printable'); if (!el) return;
  const win = window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Report Card</title>
  <style>*{box-sizing:border-box;margin:0;padding:0;}body{font-family:Arial,sans-serif;padding:16px;color:#1a1a1a;font-size:12px;}
  table{width:100%;border-collapse:collapse;}th{background:#1a7a3c;color:white;padding:7px 10px;text-align:left;font-size:11px;}
  td{padding:6px 10px;border-bottom:1px solid #e5e7eb;}tr:nth-child(even) td{background:#f9fafb;}
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
  @page{size:A4;margin:8mm;}@media print{body{padding:0;}}</style>
  </head><body>${el.innerHTML}<script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
  if (typeof RBAC!=='undefined') RBAC.log('report.print','Printed for '+studentId);
}

// ══════════════════════════════════════════════════════════════════════
// 6. KCSE MOCK TRACKER
// ══════════════════════════════════════════════════════════════════════
views['a-mock-tracker'] = () => {
  const mocks = ls.get('mock_exams',[
    {id:'M001',name:'Form 4 Trial 1',form:'4',date:'Feb 2026',subjects:['Mathematics','English','Kiswahili','Biology','Chemistry','Physics','History & Government','Geography'],completed:true,classAvgs:{'4A':{mean:52,grade:'C+'},'4C':{mean:48,grade:'C'}}},
    {id:'M002',name:'Form 4 Trial 2',form:'4',date:'Jun 2026',subjects:['Mathematics','English','Kiswahili','Biology','Chemistry','Physics'],completed:false,classAvgs:{}},
  ]);
  const f4 = DB.students.filter(s=>s.form==='4A'||s.form==='4C');
  const avgMean = f4.length ? Math.round(f4.reduce((a,s)=>a+(s.gpa*20),0)/f4.length) : 0;
  const pred = avgMean>=70?'B+':avgMean>=60?'B':avgMean>=50?'C+':avgMean>=40?'C':'D+';

  return `
  <div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
      <div><div class="page-title">🎯 Mock / KCSE Tracker</div>
        <div class="page-sub">Enter mock scores · Track Form 4 · Predict KCSE grades</div></div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-primary" onclick="addMockExam()">➕ Add mock exam</button>
        <button class="btn" onclick="exportKCSEPrediction()">📥 Export CSV</button>
      </div>
    </div>
  </div>

  <div class="metric-grid">
    ${mCard('Form 4 students',f4.length,f4.filter(s=>s.status==='Active').length+' active',true)}
    ${mCard('Mocks done',mocks.filter(m=>m.completed).length+'/'+mocks.length,'',mocks.some(m=>m.completed))}
    ${mCard('School mean',avgMean+'%','Form 4 average',avgMean>=50)}
    ${mCard('Predicted KCSE',pred,'Based on GPA',avgMean>=60)}
  </div>

  ${mocks.map(m=>{
    const saved=ls.get('mock_scores_'+m.id,{});
    const hasScores=Object.keys(saved).length>0;
    const subAvgs=m.subjects.map(subj=>{
      const vals=f4.map(s=>(saved[s.id]||{})[subj]||0).filter(v=>v>0);
      return {subj, avg:vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):0};
    });
    return `<div class="card" style="margin-bottom:14px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
        <div>
          <div style="font-size:16px;font-weight:700;">${m.name}</div>
          <div style="font-size:12px;color:var(--muted);">Form ${m.form} · ${m.date} · ${m.subjects.length} subjects · ${f4.length} students</div>
        </div>
        <span class="badge ${m.completed?'b-green':'b-amber'}">${m.completed?'✓ Done':'Upcoming'}</span>
      </div>
      ${hasScores?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px;">
        ${subAvgs.map(({subj,avg})=>`<div style="display:flex;align-items:center;gap:6px;">
          <div style="font-size:11px;width:110px;flex-shrink:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${subj}</div>
          <div style="flex:1;height:6px;background:var(--border);border-radius:99px;overflow:hidden;">
            <div style="width:${avg}%;height:100%;background:${avg>=70?'var(--green)':avg>=50?'var(--blue)':'var(--amber)'};border-radius:99px;"></div>
          </div>
          <span style="font-size:11px;font-weight:700;width:30px;">${avg||'—'}${avg?'%':''}</span>
        </div>`).join('')}
      </div>`:'<p style="color:var(--muted);font-size:13px;margin-bottom:10px;">No scores entered yet.</p>'}
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-sm btn-primary" onclick="enterMockScores('${m.id}')">✏️ ${hasScores?'Edit':'Enter'} scores</button>
        ${hasScores?`<button class="btn btn-sm" onclick="viewMockLeaderboard('${m.id}')">🏆 Leaderboard</button>`:''}
        <button class="btn btn-sm" onclick="exportMockCSV('${m.id}')">📥 CSV</button>
        <button class="btn btn-sm" style="color:var(--red);border-color:var(--red-lt);" onclick="deleteMock('${m.id}')">🗑 Delete</button>
      </div>
    </div>`;
  }).join('')}

  <div class="card">
    <div class="card-hdr">
      <div class="card-title">📊 KCSE Prediction — Form 4 (${f4.length} students)</div>
      <button class="btn btn-sm" onclick="exportKCSEPrediction()">📥 Export</button>
    </div>
    <div style="overflow-x:auto;">
      <table>
        <tr><th>Student</th><th>Class</th><th>GPA</th><th>Mock Mean</th><th>Predicted</th><th>Points</th><th>Status</th><th></th></tr>
        ${f4.map(s=>{
          const m2=Math.min(99,Math.round((s.gpa||0)*20));
          const g=m2>=80?'A':m2>=75?'A-':m2>=70?'B+':m2>=65?'B':m2>=60?'B-':m2>=55?'C+':m2>=50?'C':'D+';
          const pts=m2>=80?12:m2>=75?11:m2>=70?10:m2>=65?9:m2>=60?8:m2>=55?7:m2>=50?6:5;
          const st=m2>=60?'On track':m2>=50?'Needs boost':'At risk';
          return`<tr>
            <td style="font-weight:600;">${s.name}</td>
            <td>Form ${s.form}</td>
            <td><span class="badge b-blue">${s.gpa}</span></td>
            <td style="font-weight:700;">${m2}%</td>
            <td><span class="badge ${m2>=70?'b-green':m2>=50?'b-blue':'b-red'}" style="font-size:13px;font-weight:800;">${g}</span></td>
            <td style="font-weight:700;">${pts}</td>
            <td><span class="badge ${st==='On track'?'b-green':st.includes('boost')?'b-amber':'b-red'}" style="font-size:10px;">${st}</span></td>
            <td><button class="btn btn-sm" onclick="openStudentModal('${s.id}')">View</button></td>
          </tr>`;
        }).join('')}
      </table>
    </div>
  </div>`;
};

function enterMockScores(mockId) {
  const mocks=ls.get('mock_exams',[]);
  const mock=mocks.find(m=>m.id===mockId); if(!mock)return;
  const f4=DB.students.filter(s=>s.form==='4A'||s.form==='4C');
  const saved=ls.get('mock_scores_'+mockId,{});
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').style.maxWidth='760px';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:12px;">
      <div style="font-size:18px;font-weight:700;">✏️ Enter scores — ${mock.name}</div>
      <div style="font-size:12px;color:var(--muted);">Score out of 100 per subject. Leave blank to skip.</div>
    </div>
    <div style="overflow-x:auto;max-height:55vh;overflow-y:auto;">
      <table style="font-size:12px;min-width:700px;">
        <tr>
          <th style="position:sticky;left:0;background:#f8fafc;min-width:150px;z-index:2;">Student</th>
          ${mock.subjects.map(s=>`<th style="text-align:center;min-width:68px;">${s.split(' ')[0].slice(0,8)}</th>`).join('')}
          <th style="min-width:52px;">Mean</th>
        </tr>
        ${f4.map(s=>`<tr>
          <td style="font-weight:600;position:sticky;left:0;background:white;z-index:1;">${s.name}<br/>
            <span style="font-size:10px;color:var(--hint);">Form ${s.form}</span></td>
          ${mock.subjects.map(subj=>{
            const fid='ms_'+s.id.replace(/\W/g,'')+'_'+subj.replace(/\W/g,'');
            const val=(saved[s.id]||{})[subj]||'';
            return`<td style="text-align:center;"><input type="number" min="0" max="100" id="${fid}" value="${val}" placeholder="—"
              oninput="updateMockMean('${s.id}',${JSON.stringify(mock.subjects)})"
              style="width:52px;text-align:center;padding:4px;border:1px solid var(--border);border-radius:4px;font-size:12px;"/></td>`;
          }).join('')}
          <td id="mmean_${s.id.replace(/\W/g,'')}" style="font-weight:700;text-align:center;">—</td>
        </tr>`).join('')}
      </table>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveMockScores('${mockId}',${JSON.stringify(mock.subjects)})">💾 Save scores</button>
    </div>`;
  f4.forEach(s=>updateMockMean(s.id, mock.subjects));
}

function updateMockMean(sid, subjects) {
  const safeId = sid.replace(/\W/g,'');
  const scores = subjects.map(subj => {
    const fid = 'ms_'+safeId+'_'+subj.replace(/\W/g,'');
    return parseInt(document.getElementById(fid)?.value||'0')||0;
  });
  const valid = scores.filter(x=>x>0);
  const mean  = valid.length ? Math.round(valid.reduce((a,b)=>a+b,0)/valid.length) : 0;
  const el    = document.getElementById('mmean_'+safeId);
  if (el) { el.textContent=valid.length?mean+'%':'—'; el.style.color=mean>=70?'var(--green-dk)':mean>=50?'var(--blue-dk)':'var(--red-dk)'; }
}

function saveMockScores(mockId, subjects) {
  const f4=DB.students.filter(s=>s.form==='4A'||s.form==='4C');
  const out={};
  f4.forEach(s=>{
    out[s.id]={};
    subjects.forEach(subj=>{
      const fid='ms_'+s.id.replace(/\W/g,'')+'_'+subj.replace(/\W/g,'');
      const v=parseInt(document.getElementById(fid)?.value||'0');
      if(v>0) out[s.id][subj]=v;
    });
  });
  ls.set('mock_scores_'+mockId,out);
  const mocks=ls.get('mock_exams',[]);
  const idx=mocks.findIndex(m=>m.id===mockId);
  if(idx>=0){mocks[idx].completed=true;ls.set('mock_exams',mocks);}
  if(typeof RBAC!=='undefined')RBAC.log('mock.save','Scores saved: '+mockId);
  toast('Mock scores saved ✓');closeModal();loadView('a-mock-tracker');
}

function viewMockLeaderboard(mockId) {
  const mock=ls.get('mock_exams',[]).find(m=>m.id===mockId);
  const saved=ls.get('mock_scores_'+mockId,{});
  const f4=DB.students.filter(s=>s.form==='4A'||s.form==='4C');
  const ranked=f4.map(s=>{
    const vals=Object.values(saved[s.id]||{}).filter(v=>v>0);
    const mean=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):0;
    const grade=mean>=80?'A':mean>=75?'A-':mean>=70?'B+':mean>=65?'B':mean>=60?'B-':mean>=55?'C+':mean>=50?'C':'D+';
    return{...s,mean,grade};
  }).sort((a,b)=>b.mean-a.mean);
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:14px;font-size:18px;font-weight:700;">🏆 Leaderboard — ${mock?.name||'Mock'}</div>
    <table><tr><th>#</th><th>Student</th><th>Class</th><th>Mean</th><th>Grade</th></tr>
      ${ranked.map((s,i)=>`<tr style="${i<3?'background:'+['#FFF9C4','#F3F4F6','#FEF3E2'][i]+';':''}">
        <td style="font-weight:800;color:${['#B7791F','#718096','#C05621','inherit'][Math.min(i,3)]}">${i+1}</td>
        <td style="font-weight:600;">${s.name}</td><td>Form ${s.form}</td>
        <td style="font-weight:700;">${s.mean}%</td>
        <td><span class="badge ${s.mean>=70?'b-green':s.mean>=50?'b-blue':'b-red'}">${s.grade}</span></td>
      </tr>`).join('')}
    </table>
    <div style="text-align:right;margin-top:12px;"><button class="btn" onclick="closeModal()">Close</button></div>`;
}

function addMockExam() {
  const subjNames=(typeof SUBJECTS!=='undefined'?SUBJECTS:[]).map(s=>s.name||s).filter(Boolean).slice(0,14);
  const defaults=['Mathematics','English','Kiswahili','Biology','Chemistry','Physics'];
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:14px;font-size:18px;font-weight:700;">➕ Create mock exam</div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">Exam name *</label><input class="fi" id="mx-name" placeholder="e.g. Form 4 Trial 3"/></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div><label class="fi-label">Form</label><select class="fi" id="mx-form"><option value="4">Form 4</option><option value="3">Form 3</option></select></div>
        <div><label class="fi-label">Date</label><input class="fi" type="date" id="mx-date" value="${new Date().toISOString().split('T')[0]}"/></div>
      </div>
      <div><label class="fi-label">Subjects</label>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
          ${subjNames.map(s=>`<label style="display:flex;align-items:center;gap:4px;font-size:12px;padding:3px 8px;background:var(--bg);border-radius:6px;border:1px solid var(--border);cursor:pointer;">
            <input type="checkbox" class="mx-subj" value="${s}" ${defaults.includes(s)?'checked':''}/> ${s}
          </label>`).join('')}
        </div>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveMockExam()">Create</button>
      </div>
    </div>`;
}

function saveMockExam() {
  const name=document.getElementById('mx-name')?.value.trim();
  if(!name){toast('Enter exam name');return;}
  const subjects=Array.from(document.querySelectorAll('.mx-subj:checked')).map(el=>el.value);
  if(!subjects.length){toast('Select at least one subject');return;}
  const mocks=ls.get('mock_exams',[]);
  const dv=document.getElementById('mx-date')?.value;
  mocks.push({id:'M'+Date.now(),name,form:document.getElementById('mx-form')?.value||'4',subjects,completed:false,classAvgs:{},
    date:dv?new Date(dv).toLocaleDateString('en-GB',{month:'short',year:'numeric'}):'TBD'});
  ls.set('mock_exams',mocks);toast('Created ✓');closeModal();loadView('a-mock-tracker');
}

function deleteMock(mockId) {
  if(!confirm('Delete this mock exam and all scores?'))return;
  ls.set('mock_exams',ls.get('mock_exams',[]).filter(m=>m.id!==mockId));
  try{localStorage.removeItem('mock_scores_'+mockId);}catch{}
  toast('Deleted');loadView('a-mock-tracker');
}

function exportMockCSV(mockId) {
  const mock=ls.get('mock_exams',[]).find(m=>m.id===mockId);
  const saved=ls.get('mock_scores_'+mockId,{});
  const f4=DB.students.filter(s=>s.form==='4A'||s.form==='4C');
  const rows=[['Student','Form',...(mock?.subjects||[]),'Mean','Grade']];
  f4.forEach(s=>{
    const sc=(mock?.subjects||[]).map(subj=>(saved[s.id]||{})[subj]||'');
    const valid=sc.filter(v=>v!=='');
    const mean=valid.length?Math.round(valid.reduce((a,b)=>a+Number(b),0)/valid.length):'';
    const g=mean?(mean>=80?'A':mean>=70?'B+':mean>=60?'B':mean>=50?'C+':'C'):'';
    rows.push([s.name,s.form,...sc,mean,g]);
  });
  const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.download=(mock?.name||'mock')+'.csv';a.click();toast('Exported ✓');
}

function exportKCSEPrediction() {
  const f4=DB.students.filter(s=>s.form==='4A'||s.form==='4C');
  const rows=[['Student','Form','GPA','Mean%','Grade','Points','Status']];
  f4.forEach(s=>{
    const m=Math.min(99,Math.round((s.gpa||0)*20));
    const g=m>=80?'A':m>=75?'A-':m>=70?'B+':m>=65?'B':m>=60?'B-':m>=55?'C+':m>=50?'C':'D+';
    const pts=m>=80?12:m>=75?11:m>=70?10:m>=65?9:m>=60?8:m>=55?7:m>=50?6:5;
    rows.push([s.name,s.form,s.gpa,m+'%',g,pts,m>=60?'On track':m>=50?'Needs boost':'At risk']);
  });
  const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.download='kcse_prediction.csv';a.click();toast('Exported ✓');
}
