// ═══════════════════════════════════════════════════════════════════════
//  APP.JS  —  Auth, navigation, and all action handlers
// ═══════════════════════════════════════════════════════════════════════

let currentUser = null;
let currentRole = null;

// ── NAV CONFIG ─────────────────────────────────────────────────────────
const NAV = {
  student: [
    {s:'Main'}, {l:'Dashboard',i:'🏠',v:'s-dash'}, {l:'My Grades',i:'📊',v:'s-grades'},
    {l:'Progress Tracker',i:'📈',v:'s-cumulative'},
    {l:'Attendance',i:'✅',v:'s-attend'}, {l:'Timetable',i:'📅',v:'s-tt'}, {l:'Exam Timetable',i:'📝',v:'s-exams'},
    {s:'Learning'}, {l:'E-Learning Centre',i:'📚',v:'s-lms'}, {l:'Online Exams',i:'🧪',v:'s-exams-online'},
    {l:'🤖 AI Study Assistant',i:'🤖',v:'s-chatbot'}, {l:'Live Chat',i:'🗨️',v:'s-chat'},
    {s:'More'}, {l:'Fees & Payments',i:'💳',v:'s-fees'}, {l:'Library',i:'📖',v:'s-library'},
    {l:'Messages',i:'💬',v:'s-msgs'}, {l:'Announcements',i:'📢',v:'s-ann'},
    {l:'My Documents',i:'🗂️',v:'s-docs'}, {l:'My ID Card',i:'🪪',v:'s-id-card'},
    {l:'My Report Card',i:'🖨️',v:'s-report'}, {l:'Security (2FA)',i:'🔐',v:'profile-2fa'},
    {l:'My Profile',i:'👤',v:'profile'},
  ],
  parent: [
    {s:'My Child'}, {l:'Dashboard',i:'🏠',v:'p-dash'}, {l:'Grades',i:'📊',v:'p-grades'},
    {l:'Progress Tracker',i:'📈',v:'p-cumulative'},
    {l:'Attendance',i:'✅',v:'p-attend'}, {l:'Fees',i:'💳',v:'p-fees'}, {l:'Exam Timetable',i:'📝',v:'p-exams'},
    {s:'Communication'}, {l:'Message a teacher',i:'💬',v:'p-message-teacher'},
    {l:'Announcements',i:'📢',v:'p-ann'}, {l:'Messages',i:'✉️',v:'p-msgs'},
    {l:'Report Card',i:'🖨️',v:'p-report'}, {l:'My Profile',i:'👤',v:'profile'},
  ],
  teacher: [
    {s:'Main'}, {l:'Dashboard',i:'🏠',v:'t-dash'}, {l:'My Class',i:'🏫',v:'t-class'},
    {l:'Enter Grades',i:'✏️',v:'t-grade-entry'}, {l:'Class Grades',i:'📊',v:'t-grades'},
    {l:'Attendance',i:'✅',v:'t-attend'}, {l:'Assignments',i:'📝',v:'t-assignments'},
    {l:'Lesson Plans',i:'📖',v:'t-lesson-plans'}, {l:'Leave Request',i:'📋',v:'t-leave'},
    {l:'Timetable',i:'📅',v:'t-tt'}, {l:'Exam Timetable',i:'📝',v:'t-exams'},
    {s:'Exams'}, {l:'Online Exams',i:'🧪',v:'t-online-exams'}, {l:'Class Results',i:'📋',v:'t-class-results'},
    {s:'Learning'}, {l:'E-Learning',i:'📚',v:'s-lms'}, {l:'Live Chat',i:'🗨️',v:'s-chat'},
    {s:'Communication'}, {l:'Messages',i:'💬',v:'t-msgs'}, {l:'Announcements',i:'📢',v:'t-ann'},
    {l:'Security (2FA)',i:'🔐',v:'profile-2fa'}, {l:'My Profile',i:'👤',v:'profile'},
  ],
  accountant: [
    {s:'Finance'}, {l:'Dashboard',i:'🏠',v:'ac-dash'},
    {l:'Record Payment',i:'💰',v:'ac-dash'}, {l:'Fee Structure',i:'⚙️',v:'a-fee-structure'},
    {s:'Reports'}, {l:'Announcements',i:'📢',v:'s-ann'}, {l:'Messages',i:'💬',v:'s-msgs'},
    {l:'My Profile',i:'👤',v:'profile'},
  ],
  admin: [
    {s:'Overview'}, {l:'Dashboard',i:'🏠',v:'a-dash'},
    {s:'AI & Analytics'}, {l:'🤖 AI Intelligence',i:'🤖',v:'a-ai'},
    {l:'Teacher Performance',i:'👩‍🏫',v:'a-teacher-perf'},
    {s:'People'}, {l:'Students',i:'👥',v:'a-students'}, {l:'Enrol Student',i:'➕',v:'a-enrol'},
    {l:'Transfers',i:'🔄',v:'a-transfer'}, {l:'Leave & Substitution',i:'📋',v:'a-leave'},
    {l:'Teachers & Subjects',i:'🧑‍🏫',v:'a-teachers'}, {l:'User Accounts',i:'🔑',v:'a-accounts'},
    {l:'Roles & Permissions',i:'🔐',v:'a-rbac'},
    {s:'Classes'}, {l:'All Classes',i:'🏫',v:'a-classes'}, {l:'Class Analysis',i:'📈',v:'a-analysis'},
    {l:'Class Results',i:'📋',v:'a-class-results'}, {l:'ID Cards',i:'🪪',v:'a-id-cards'},
    {s:'Academic'}, {l:'Attendance',i:'✅',v:'a-attend'},
    {l:'🧠 Smart Timetable',i:'🧠',v:'a-timetable-gen'}, {l:'Edit Timetable',i:'🗓️',v:'a-timetable'},
    {l:'Exam Timetable',i:'📝',v:'a-exams'}, {l:'Online Exams',i:'🧪',v:'a-online-exams'},
    {l:'Mock Tracker',i:'🎯',v:'a-mock-tracker'}, {l:'Library',i:'📚',v:'a-library'},
    {s:'Finance'}, {l:'Fees Overview',i:'💳',v:'a-fees'}, {l:'Record Payment',i:'🧾',v:'a-fee-record'},
    {l:'Fee Structure',i:'⚙️',v:'a-fee-structure'},
    {s:'System'}, {l:'ERD Schema',i:'🗃️',v:'a-erd'}, {l:'Curriculum Map',i:'📚',v:'a-curriculum'},
    {s:'Communication'}, {l:'Messages',i:'💬',v:'a-msgs'}, {l:'Announcements',i:'📢',v:'a-ann'},
    {l:'SMS Notifications',i:'📱',v:'a-sms'},
  ],
};

// ── LOGIN ──────────────────────────────────────────────────────────────
// ── LOGIN SCREEN NAVIGATION ────────────────────────────────────────────
function _hideAllForms() { ['form-signin','form-2fa','form-signup','form-forgot'].forEach(id=>{ const el=document.getElementById(id); if(el) el.style.display='none'; }); }
function showSignin()  { _hideAllForms(); document.getElementById('form-signin').style.display='block'; }
function showForgot()  { _hideAllForms(); document.getElementById('form-forgot').style.display='block'; }
function showSignup()  { _hideAllForms(); document.getElementById('form-signup').style.display='block'; }
function show2FA()     { _hideAllForms(); document.getElementById('form-2fa').style.display='block'; }

function togglePassword() {
  const inp=document.getElementById('login-pass'), btn=document.getElementById('pass-toggle');
  if(inp) inp.type=inp.type==='password'?'text':'password';
  if(btn) btn.textContent=inp?.type==='password'?'Show':'Hide';
}

function selectRole(r, el) {
  document.querySelectorAll('.login-role-tab').forEach(p=>p.classList.remove('active')); el.classList.add('active');
  const labels={student:'Student ID',parent:'Parent ID',teacher:'Staff ID',admin:'Username'};
  const hints ={student:'e.g. SA/001',parent:'e.g. P/001',teacher:'e.g. staff01',admin:'admin'};
  const lbl=document.getElementById('login-id-label'); if(lbl) lbl.textContent=labels[r]||'ID';
  const inp=document.getElementById('login-user'); if(inp) inp.placeholder=hints[r]||'Enter ID';
}

function quickLogin(id, pass) {
  const ui=document.getElementById('login-user'), pi=document.getElementById('login-pass');
  if(ui) ui.value=id; if(pi) pi.value=pass; doLogin();
}

// ── OTP BOX HANDLERS ──────────────────────────────────────────────────
let _pendingLoginUser = null;

function otpInput(el, idx) {
  el.value=el.value.replace(/\D/g,'').slice(-1);
  if(el.value && idx<5) document.getElementById('otp-'+(idx+1))?.focus();
  const code=Array.from({length:6},(_,i)=>document.getElementById('otp-'+i)?.value||'').join('');
  if(code.length===6) setTimeout(verifyOTPLogin, 100);
}
function otpKeydown(e, idx) {
  if(e.key==='Backspace'&&!e.target.value&&idx>0) document.getElementById('otp-'+(idx-1))?.focus();
  if(e.key==='Enter') verifyOTPLogin();
}

// ── SIGN UP ────────────────────────────────────────────────────────────
function updateSignupFields() {
  const role=document.getElementById('su-role')?.value;
  const idF=document.getElementById('su-id-field'), childF=document.getElementById('su-child-field');
  if(role==='parent'){ if(idF) idF.style.display='none'; if(childF) childF.style.display='block'; }
  else { if(idF) idF.style.display='block'; if(childF) childF.style.display='none'; }
}

async function doSignup() {
  const fname=document.getElementById('su-fname')?.value.trim();
  const lname=document.getElementById('su-lname')?.value.trim();
  const role=document.getElementById('su-role')?.value||'student';
  const sid=(document.getElementById('su-id')?.value||'').trim().toUpperCase();
  const childId=(document.getElementById('su-child')?.value||'').trim().toUpperCase();
  const phone=document.getElementById('su-phone')?.value.trim();
  const email=document.getElementById('su-email')?.value.trim();
  const pass=document.getElementById('su-pass')?.value;
  const pass2=document.getElementById('su-pass2')?.value;
  const errEl=document.getElementById('signup-error'), okEl=document.getElementById('signup-success');
  errEl.style.display='none'; okEl.style.display='none';
  if(!fname||!lname){errEl.textContent='Please enter your full name.';errEl.style.display='block';return;}
  if(!phone){errEl.textContent='Phone number is required for OTP verification.';errEl.style.display='block';return;}
  if(!pass||pass.length<6){errEl.textContent='Password must be at least 6 characters.';errEl.style.display='block';return;}
  if(pass!==pass2){errEl.textContent='Passwords do not match.';errEl.style.display='block';return;}
  const name=fname+' '+lname;
  const initials=(fname[0]+(lname[0]||'')).toUpperCase();
  // Validate student ID
  if(role==='student'&&sid){
    const existing=DB.students.find(s=>s.id===sid);
    if(!existing){errEl.textContent='Student ID "'+sid+'" not found in school records. Please check with the bursar.';errEl.style.display='block';return;}
    const u=DB.users[sid]; if(u&&u.name&&u.name!==''){errEl.textContent='This student ID already has an account. Please sign in instead.';errEl.style.display='block';return;}
  }
  if(role==='parent'&&childId){
    const child=DB.students.find(s=>s.id===childId);
    if(!child){errEl.textContent='Child\'s Student ID "'+childId+'" not found. Please verify with the school office.';errEl.style.display='block';return;}
  }
  // Save new user
  const loginId=role==='student'?(sid||'SA/NEW'):('USER_'+Date.now());
  const users=DB.users;
  users[loginId]={ pass, role, name, initials, email:email||'', phone, form:role==='student'?(DB.students.find(s=>s.id===sid)?.form||''):'', childId:role==='parent'?childId:'', photo:'', twoFa:true };
  DB.users=users;
  if(role==='student'&&sid){const ss=DB.students;const s=ss.find(x=>x.id===sid);if(s){s.name=name;s.phone=phone;s.email=email||s.email;DB.students=ss;}}
  _pendingLoginUser={ id:loginId, pass, role, name, initials, email:email||'', phone, photo:'', form:role==='student'?(DB.students.find(s=>s.id===sid)?.form||''):'' };
  const otpRes=await Security.sendOTP(loginId, phone);
  okEl.textContent='Account created! '+(otpRes.demo?'[Demo] OTP: '+otpRes.otp+' (also in browser console)':'Verification code sent to '+phone)+'. Enter it to activate.';
  okEl.style.display='block';
  const hint=document.getElementById('otp-hint'); if(hint) hint.textContent='Enter the 6-digit code sent to '+phone;
  setTimeout(()=>{ show2FA(); document.getElementById('otp-0')?.focus(); }, 1400);
}

// ── AUTH ───────────────────────────────────────────────────────────────
async function doLogin() {
  const rawId=document.getElementById('login-user')?.value.trim();
  const pw=document.getElementById('login-pass')?.value;
  const remember=document.getElementById('remember-me')?.checked||false;
  const errEl=document.getElementById('login-error'), btn=document.getElementById('login-btn');
  if(errEl) errEl.style.display='none';
  if(!rawId){if(errEl){errEl.textContent='Please enter your ID.';errEl.style.display='block';}return;}
  if(!pw){if(errEl){errEl.textContent='Please enter your password.';errEl.style.display='block';}return;}
  if(btn){btn.textContent='Signing in…';btn.disabled=true;}
  const res=await FireAuth.login(rawId,pw);
  if(btn){btn.textContent='Sign In';btn.disabled=false;}
  if(res.success){
    const user={...res.user,id:res.user.id||rawId};
    const twoFaOn=localStorage.getItem('sa_2fa_'+user.id)==='true';
    if(twoFaOn&&user.phone){
      _pendingLoginUser=user;
      const otp=await Security.sendOTP(user.id,user.phone);
      const hint=document.getElementById('otp-hint'); if(hint) hint.textContent='Enter the 6-digit code sent to '+user.phone;
      if(otp.demo) toast('[Demo] OTP is: '+otp.otp);
      show2FA(); setTimeout(()=>document.getElementById('otp-0')?.focus(),100);
    } else { completeLogin(user,remember); }
  } else {
    if(errEl){errEl.textContent=res.error||'Invalid credentials.';errEl.style.display='block';}
  }
}

function verifyOTPLogin() {
  const code=Array.from({length:6},(_,i)=>document.getElementById('otp-'+i)?.value||'').join('');
  const errEl=document.getElementById('otp-error'); if(errEl) errEl.style.display='none';
  if(code.length<6){if(errEl){errEl.textContent='Please enter all 6 digits.';errEl.style.display='block';}return;}
  const result=Security.verifyOTP(_pendingLoginUser?.id||'',code);
  if(result.success){ completeLogin(_pendingLoginUser,false); _pendingLoginUser=null; }
  else { if(errEl){errEl.textContent=result.error;errEl.style.display='block';} Array.from({length:6},(_,i)=>{const el=document.getElementById('otp-'+i);if(el)el.value='';}); document.getElementById('otp-0')?.focus(); }
}

async function resendOTP() {
  if(!_pendingLoginUser)return;
  const otp=await Security.sendOTP(_pendingLoginUser.id,_pendingLoginUser.phone);
  const okEl=document.getElementById('otp-success'); if(okEl){okEl.textContent=(otp.demo?'[Demo] New OTP: '+otp.otp:'New code sent to '+_pendingLoginUser.phone);okEl.style.display='block';}
}

function completeLogin(user, remember) {
  currentUser={...user}; currentRole=currentUser.role;
  if(remember){try{ls.set('session',{id:currentUser.id,role:currentRole});}catch{}}
  else{try{ls.set('session',{id:currentUser.id,role:currentRole});}catch{}}
  document.getElementById('login-screen').style.display='none';
  document.getElementById('app').style.display='flex';
  if(currentRole==='admin') document.getElementById('role-tabs-bar').style.display='flex';
  // RBAC: log login and track session
  if(typeof RBAC!=='undefined'){
    RBAC.log('auth.login', `${currentUser.name||currentUser.id} logged in as ${currentRole}`);
    RBAC.trackSession(currentUser.id);
  }
  updateTopbar(); buildNav(currentRole); loadView(firstView(currentRole));
}

async function doForgotPassword() {
  const val=document.getElementById('forgot-email')?.value.trim();
  const errEl=document.getElementById('forgot-error'), okEl=document.getElementById('forgot-success');
  if(errEl) errEl.style.display='none'; if(okEl) okEl.style.display='none';
  if(!val){if(errEl){errEl.textContent='Please enter your email or ID.';errEl.style.display='block';}return;}
  const res=await FireAuth.sendPasswordReset(val);
  if(res.success){if(okEl){okEl.textContent=(res.demo?'[Demo] Reset link would be sent to ':'Reset link sent to ')+val;okEl.style.display='block';}}
  else{if(errEl){errEl.textContent=res.error||'Could not send reset email.';errEl.style.display='block';}}
}

function doLogout() {
  FireAuth.logout(); currentUser=null; currentRole=null;
  try{ls.del('session');}catch{}
  document.getElementById('app').style.display='none';
  document.getElementById('login-screen').style.display='flex';
  ['login-user','login-pass'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  const errEl=document.getElementById('login-error'); if(errEl) errEl.style.display='none';
  document.getElementById('role-tabs-bar').style.display='none';
  showSignin();
}

function tryRestoreSession() {
  try {
    const sess=ls.get('session',null); if(!sess||!sess.id) return;
    const user=DB.users[sess.id]; if(!user||!user.name) return;
    currentUser={...user,id:sess.id}; currentRole=currentUser.role;
    document.getElementById('login-screen').style.display='none';
    document.getElementById('app').style.display='flex';
    if(currentRole==='admin') document.getElementById('role-tabs-bar').style.display='flex';
    updateTopbar(); buildNav(currentRole); loadView(firstView(currentRole));
  } catch(e) { ls.del('session'); }
}

function switchRole2(role, el) {
  currentRole=role;
  document.querySelectorAll('.rtab').forEach(t=>t.classList.remove('active')); el.classList.add('active');
  buildNav(role); loadView(firstView(role));
}


// ── TOPBAR ─────────────────────────────────────────────────────────────
function updateTopbar() {
  document.getElementById('top-name').textContent=currentUser?.name||'—';
  const av=document.getElementById('top-avatar-img');
  if(currentUser?.photo) {
    av.innerHTML=`<img src="${currentUser.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>`;
  } else {
    av.style.cssText='background:var(--blue-lt);color:var(--blue-dk);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;border-radius:50%;width:100%;height:100%;';
    av.innerHTML=currentUser?.initials||'?';
  }
  // Update notification badge after login
  setTimeout(() => updateNotifBadge(), 100);
}

// ── NAV ────────────────────────────────────────────────────────────────
function firstView(r) { return (NAV[r]||[]).find(x=>x.v)?.v||'s-dash'; }

function buildNav(role) {
  document.getElementById('sidebar').innerHTML=(NAV[role]||[]).map(x=>{
    if(x.s) return `<div class="sidebar-section">${x.s}</div>`;
    return `<div class="sitem" id="nav-${x.v}" onclick="loadView('${x.v}')"><span class="sitem-icon">${x.i}</span>${x.l}</div>`;
  }).join('');
}

function loadView(v) {
  document.querySelectorAll('.sitem').forEach(x=>x.classList.remove('active'));
  document.getElementById('nav-'+v)?.classList.add('active');
  try {
    document.getElementById('content').innerHTML=(views[v]||(() =>`<div style="padding:24px;"><div class="page-title" style="color:var(--muted);">Page "${v}" not found</div></div>`))();
  } catch(e) {
    console.error('[View error]',v,e);
    document.getElementById('content').innerHTML=`<div style="padding:24px;"><div class="page-title" style="color:var(--red);margin-bottom:8px;">Error loading "${v}"</div><code style="font-size:12px;color:var(--muted);">${e.message}</code></div>`;
  }
}

// ── PROFILE ────────────────────────────────────────────────────────────
function saveProfile() {
  const name=document.getElementById('p-name')?.value.trim();
  const email=document.getElementById('p-email')?.value.trim();
  const phone=document.getElementById('p-phone')?.value.trim();
  const tsc=document.getElementById('p-tsc')?.value.trim();
  if(name) currentUser.name=name;
  if(email) currentUser.email=email;
  const users=DB.users; if(users[currentUser.id]){if(name)users[currentUser.id].name=name;if(email)users[currentUser.id].email=email; DB.users=users;}
  if(currentRole==='student'){const ss=DB.students;const s=ss.find(x=>x.id===currentUser.id);if(s){if(name)s.name=name;if(phone)s.phone=phone;DB.students=ss;}}
  if(currentRole==='teacher'){const tt=DB.teachers;const t=tt.find(x=>x.staffId===currentUser.id||x.id===currentUser.id);if(t){if(name)t.name=name;if(phone)t.phone=phone;if(tsc)t.tscNo=tsc;DB.teachers=tt;}}
  updateTopbar(); toast('Profile saved ✓');
}

async function handlePhotoUpload(input) {
  const file=input.files[0]; if(!file) return;
  if(file.size>2*1024*1024){toast('Photo must be under 2MB');return;}
  toast('Uploading...');
  const url=await FireStorage.upload(file);
  if(!url){toast('Upload failed');return;}
  currentUser.photo=url;
  if(currentRole==='student'){const ss=DB.students;const s=ss.find(x=>x.id===currentUser.id);if(s){s.photo=url;DB.students=ss;}}
  if(currentRole==='teacher'){const tt=DB.teachers;const t=tt.find(x=>x.staffId===currentUser.id||x.id===currentUser.id);if(t){t.photo=url;DB.teachers=tt;}}
  updateTopbar(); toast('Photo updated ✓'); loadView('profile');
}

async function changePassword() {
  const cur=document.getElementById('pw-cur')?.value;
  const nw=document.getElementById('pw-new')?.value;
  const cf=document.getElementById('pw-cf')?.value;
  if(!cur||!nw){toast('Fill in all fields');return;}
  if(nw!==cf){toast('Passwords do not match');return;}
  if(nw.length<6){toast('Password must be at least 6 characters');return;}
  const users=DB.users;
  if(users[currentUser.id]?.pass===cur){users[currentUser.id].pass=nw;DB.users=users;toast('Password updated ✓');}
  else toast('Current password is incorrect');
  ['pw-cur','pw-new','pw-cf'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
}

// ── ANNOUNCEMENTS ──────────────────────────────────────────────────────
function postAnn() {
  const title=document.getElementById('new-ann-title').value.trim();
  const body=document.getElementById('new-ann-body').value.trim();
  if(!title||!body){toast('Fill in title and body');return;}
  const cat=document.getElementById('new-ann-cat').value;
  const aud=document.getElementById('new-ann-aud').value;
  const today=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const anns=DB.announcements; anns.unshift({id:Date.now(),title,body,cat,date:today,audience:aud}); DB.announcements=anns;
  document.getElementById('ann-list').innerHTML=annHTML(true);
  document.getElementById('new-ann-title').value=''; document.getElementById('new-ann-body').value='';
  addNotification({ type:'announcement', title, body:body.slice(0,80), time:today, icon:'📢' });
  toast('Announcement posted ✓');
}
function deleteAnn(id){DB.announcements=DB.announcements.filter(a=>a.id!==id);document.getElementById('ann-list').innerHTML=annHTML(true);toast('Deleted');}

// ── STUDENTS ───────────────────────────────────────────────────────────
function filterStudents(q){
  document.querySelectorAll('#student-table tbody tr').forEach(r=>{r.style.display=r.textContent.toLowerCase().includes(q.toLowerCase())?'':'none';});
}

function addStudent() {
  const id=document.getElementById('ns-id').value.trim();
  const name=document.getElementById('ns-name').value.trim();
  if(!id||!name){toast('Admission No. and Name required');return;}
  const ss=DB.students; if(ss.find(s=>s.id===id)){toast('ID already exists');return;}
  ss.push({id,name,form:document.getElementById('ns-form').value,dob:document.getElementById('ns-dob').value,
    gender:document.getElementById('ns-gender').value,parent:document.getElementById('ns-parent').value.trim(),
    phone:document.getElementById('ns-phone').value.trim(),email:document.getElementById('ns-email').value.trim(),
    gpa:0,attend:0,status:'Active',photo:'',initials:name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()});
  DB.students=ss;
  // Add user login
  const users=DB.users; users[id]={pass:'pass123',role:'student',name,form:document.getElementById('ns-form').value,initials:name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(),email:document.getElementById('ns-email').value.trim(),phone:document.getElementById('ns-phone').value.trim(),photo:''}; DB.users=users;
  toast(name+' added ✓'); loadView('a-students');
}

function updateStudentStatus(id, status) {
  const ss=DB.students; const s=ss.find(x=>x.id===id); if(!s)return;
  s.status=status; DB.students=ss; toast(s.name+' → '+status+' ✓'); closeModal(); loadView('a-students');
}

function openStudentModal(id) {
  const s=DB.students.find(x=>x.id===id); if(!s) return;
  const ini=(s.name||'').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const cls=DB.classes.find(c=>c.id===s.form)||{};
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:18px;">
      <div style="width:64px;height:64px;border-radius:50%;overflow:hidden;background:var(--blue-lt);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:600;color:var(--blue-dk);flex-shrink:0;">
        ${s.photo?`<img src="${s.photo}" style="width:100%;height:100%;object-fit:cover;"/>`:ini}
      </div>
      <div style="flex:1;"><div style="font-size:20px;font-weight:600;">${s.name}</div>
        <div style="font-size:13px;color:var(--muted);">${s.id} · Form ${s.form} · Class Teacher: ${cls.classTeacherName||'—'}</div>
      </div>
      <span class="badge ${s.status==='Active'?'b-green':s.status==='At risk'?'b-amber':s.status==='Transferred'?'b-blue':'b-red'}">${s.status}</span>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px;">
      ${[['GPA',s.gpa],['Attendance',s.attend+'%'],['DOB',s.dob||'—'],['Gender',s.gender==='M'||s.gender==='Male'?'Male':'Female'],['Parent',s.parent||'—'],['Phone',s.phone||'—'],['Email',s.email||'—']].map(([l,v])=>`
        <div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div><div style="font-size:13px;margin-top:2px;">${v}</div></div>`).join('')}
    </div>
    <div style="font-size:13px;font-weight:600;margin-bottom:10px;">Update status</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button class="btn btn-sm" style="background:var(--green-lt);color:var(--green-dk);border:none;" onclick="updateStudentStatus('${s.id}','Active')">✓ Active</button>
      <button class="btn btn-sm" style="background:var(--amber-lt);color:var(--amber-dk);border:none;" onclick="updateStudentStatus('${s.id}','At risk')">⚠ At risk</button>
      <button class="btn btn-sm" style="background:var(--blue-lt);color:var(--blue-dk);border:none;" onclick="updateStudentStatus('${s.id}','Transferred')">↗ Transferred</button>
      <button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;" onclick="updateStudentStatus('${s.id}','Dropped')">✕ Dropped</button>
    </div>`;
}

// ── TEACHERS ───────────────────────────────────────────────────────────
function addTeacher() {
  const id=document.getElementById('nt-id').value.trim();
  const name=document.getElementById('nt-name').value.trim();
  if(!id||!name){toast('Staff ID and Name required');return;}
  const tt=DB.teachers; if(tt.find(t=>t.staffId===id||t.id===id)){toast('Staff ID already exists');return;}
  const subj=document.getElementById('nt-subj').value;
  const newT={id:'ST/'+String(Date.now()).slice(-3),staffId:id,name,dept:subj,subject:subj,
    tscNo:document.getElementById('nt-tsc').value.trim(),qual:document.getElementById('nt-qual').value.trim(),
    phone:document.getElementById('nt-phone').value.trim(),email:document.getElementById('nt-email').value.trim(),
    classes:document.getElementById('nt-classes').value.trim(),status:'Active',photo:''};
  tt.push(newT); DB.teachers=tt;
  const users=DB.users; users[id]={pass:'pass123',role:'teacher',name,initials:name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(),dept:subj,subject:subj,tscNo:newT.tscNo,qual:newT.qual,phone:newT.phone,email:newT.email,id:newT.id,classes:newT.classes,photo:''}; DB.users=users;
  toast(name+' added ✓'); loadView('a-teachers');
}

function updateTeacherStatus(id, status) {
  const tt=DB.teachers; const t=tt.find(x=>x.id===id); if(!t)return;
  t.status=status; DB.teachers=tt; toast(t.name+' → '+status+' ✓'); closeModal(); loadView('a-teachers');
}

function openTeacherModal(id) {
  const t=DB.teachers.find(x=>x.id===id); if(!t) return;
  const ini=(t.name||'').split(' ').filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase();
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:18px;">
      <div style="width:64px;height:64px;border-radius:50%;overflow:hidden;background:var(--teal-lt);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:600;color:var(--teal);flex-shrink:0;">
        ${t.photo?`<img src="${t.photo}" style="width:100%;height:100%;object-fit:cover;"/>`:ini}
      </div>
      <div style="flex:1;"><div style="font-size:20px;font-weight:600;">${t.name}</div>
        <div style="font-size:13px;color:var(--muted);">${t.staffId||t.id} · ${t.subject||t.dept}</div>
      </div>
      <span class="badge ${t.status==='Active'?'b-green':'b-blue'}">${t.status}</span>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px;">
      ${[['TSC Number',t.tscNo||'—'],['Qualification',t.qual||'—'],['Phone',t.phone||'—'],['Email',t.email||'—'],['Classes',t.classes||'—'],['Department',t.dept||'—']].map(([l,v])=>`
        <div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div><div style="font-size:13px;margin-top:2px;">${v}</div></div>`).join('')}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button class="btn btn-sm" style="background:var(--green-lt);color:var(--green-dk);border:none;" onclick="updateTeacherStatus('${t.id}','Active')">✓ Active</button>
      <button class="btn btn-sm" style="background:var(--blue-lt);color:var(--blue-dk);border:none;" onclick="updateTeacherStatus('${t.id}','Transferred')">↗ Transferred</button>
      <button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;" onclick="updateTeacherStatus('${t.id}','Inactive')">✕ Inactive</button>
    </div>`;
}

function closeModal() { document.getElementById('modal-overlay').style.display='none'; }

// ── CLASSES ────────────────────────────────────────────────────────────
function assignClassTeacher(classId) {
  const tid=document.getElementById('ct-'+classId)?.value; if(!tid){toast('Select a teacher');return;}
  const t=DB.teachers.find(x=>x.id===tid); if(!t) return;
  const cc=DB.classes; const cls=cc.find(c=>c.id===classId); if(!cls) return;
  cls.classTeacherId=tid; cls.classTeacherName=t.name; DB.classes=cc;
  toast(t.name+' assigned as class teacher for Form '+classId+' ✓'); loadView('a-classes');
}

function openClassModal(classId) {
  const cls=DB.classes.find(c=>c.id===classId); if(!cls) return;
  const students=DB.students.filter(s=>s.form===classId&&s.status!=='Transferred');
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:16px;"><div style="font-size:22px;font-weight:600;">Form ${cls.id}</div>
      <div style="font-size:13px;color:var(--muted);">Class Teacher: <strong>${cls.classTeacherName||'Unassigned'}</strong></div></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px;">
      ${[['Enrolled',cls.enrolled],['Avg. GPA',cls.avgGpa],['Attendance',cls.avgAttend+'%']].map(([l,v])=>`
        <div style="background:var(--bg);border-radius:8px;padding:10px;text-align:center;"><div style="font-size:18px;font-weight:300;">${v}</div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div></div>`).join('')}
    </div>
    <div style="font-size:13px;font-weight:600;margin-bottom:8px;">Students (${students.length})</div>
    <table style="font-size:12px;width:100%;border-collapse:collapse;">
      <tr><th style="text-align:left;padding:6px 8px;border-bottom:1.5px solid var(--border);font-size:11px;color:var(--hint);">Name</th>
          <th style="padding:6px 8px;border-bottom:1.5px solid var(--border);font-size:11px;color:var(--hint);">GPA</th>
          <th style="padding:6px 8px;border-bottom:1.5px solid var(--border);font-size:11px;color:var(--hint);">Attend.</th>
          <th style="padding:6px 8px;border-bottom:1.5px solid var(--border);font-size:11px;color:var(--hint);">Status</th></tr>
      ${students.map(s=>`<tr style="border-bottom:1px solid var(--border);">
        <td style="padding:7px 8px;font-weight:500;">${s.name}</td><td style="padding:7px 8px;">${s.gpa}</td>
        <td style="padding:7px 8px;">${s.attend}%</td>
        <td style="padding:7px 8px;"><span class="badge ${s.status==='Active'?'b-green':s.status==='At risk'?'b-amber':'b-red'}" style="font-size:10px;">${s.status}</span></td>
      </tr>`).join('')}
    </table>`;
}

function switchClassView(cid) {
  document.querySelectorAll('.class-tab').forEach(x=>x.classList.remove('btn-primary','active'));
  const el=document.getElementById('ctab-'+cid); if(el){el.classList.add('btn-primary','active');}
  document.getElementById('class-content').innerHTML=buildClassContent(cid);
}

function buildClassContent(classId) {
  const cls=DB.classes.find(c=>c.id===classId); if(!cls) return '<p style="color:var(--muted);">Class not found</p>';
  const students=DB.students.filter(s=>s.form===classId&&s.status!=='Transferred');
  return `<div class="metric-grid" style="margin-bottom:18px;">
    <div class="metric-card"><div class="metric-label">Students</div><div class="metric-value">${students.length}</div></div>
    <div class="metric-card"><div class="metric-label">Avg. GPA</div><div class="metric-value">${cls.avgGpa}</div></div>
    <div class="metric-card"><div class="metric-label">Attendance</div><div class="metric-value">${cls.avgAttend}%</div></div>
    <div class="metric-card"><div class="metric-label">At Risk</div><div class="metric-value" style="color:var(--amber);">${students.filter(s=>s.status==='At risk').length}</div></div>
  </div>
  <div class="two-col" style="margin-bottom:18px;">
    <div class="card"><div class="card-hdr"><div class="card-title">Subject performance</div></div>
      ${cls.subjectPerformance.map(sp=>`<div class="prog-row">
        <div style="width:150px;flex-shrink:0;font-size:12px;"><div style="font-weight:500;">${sp.subject}</div><div style="font-size:10px;color:var(--hint);">T1: ${sp.teacher1} / T2: ${sp.teacher2}</div></div>
        <div class="prog-track"><div class="prog-fill" style="width:${sp.avg}%;background:${sp.avg>=80?'var(--green)':sp.avg>=70?'var(--blue)':'var(--amber)'};"></div></div>
        <div class="prog-val">${sp.avg}%</div>
        <span class="badge ${sp.avg>=80?'b-green':sp.avg>=70?'b-blue':'b-amber'}" style="font-size:10px;">${sp.grade}</span>
      </div>`).join('')}
    </div>
    <div class="card"><div class="card-hdr"><div class="card-title">Student roster</div><span class="badge b-blue">${students.length}</span></div>
      <table><tr><th>Name</th><th>GPA</th><th>Att.</th><th>Status</th></tr>
        ${students.map(s=>`<tr><td style="font-weight:500;font-size:12px;">${s.name}</td><td>${s.gpa}</td><td>${s.attend}%</td>
          <td><span class="badge ${s.status==='Active'?'b-green':s.status==='At risk'?'b-amber':'b-red'}" style="font-size:10px;">${s.status}</span></td></tr>`).join('')}
      </table>
    </div>
  </div>
  <div class="card" style="margin-bottom:18px;">
    <div class="card-hdr"><div class="card-title">Mark attendance — Form ${classId}</div></div>
    <div style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
      <div style="flex:1;min-width:140px;"><label class="fi-label">Date</label><input class="fi" type="date" id="att-date" value="${new Date().toISOString().split('T')[0]}"/></div>
      <div style="flex:2;min-width:200px;"><label class="fi-label">Subject / Period (from timetable)</label>
        <select class="fi" id="att-period">
          ${(()=>{const cls=DB.classes.find(c=>c.id===classId);if(!cls||!cls.timetable)return'<option>No timetable</option>';const slots=[];cls.timetable.forEach(row=>['Mon','Tue','Wed','Thu','Fri'].forEach(d=>{const c=row[d];if(c&&c[1]&&c[1]!=='—')slots.push(`${row.time} ${c[1]} (${d})`);}));return[...new Set(slots)].map(s=>`<option value="${s}">${s}</option>`).join('');})()}
        </select>
      </div>
    </div>
    ${attendMarkTable(students, classId)}
  </div>
  <div class="card"><div class="card-hdr"><div class="card-title">Class timetable</div></div>${ttHTML(cls.timetable)}</div>
  <div class="card" style="margin-top:18px;"><div class="card-hdr"><div class="card-title">Attendance history</div></div>
    ${DB.classAttendance.filter(a=>a.classId===classId).slice(0,5).map(a=>`
      <div style="padding:10px 0;border-bottom:1px solid var(--border);">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <div style="font-size:13px;font-weight:500;">${a.date} · ${a.period}</div>
          <div style="display:flex;gap:6px;"><span class="badge b-green">${a.records.filter(r=>r.status==='Present').length}P</span><span class="badge b-red">${a.records.filter(r=>r.status==='Absent').length}A</span><span class="badge b-amber">${a.records.filter(r=>r.status==='Late').length}L</span></div>
        </div>
      </div>`).join('')||'<p style="color:var(--muted);text-align:center;padding:12px;font-size:13px;">No records yet</p>'}
  </div>`;
}

function saveAttendance(classId) {
  const rows=document.querySelectorAll('.att-row'); if(!rows.length){toast('No students');return;}
  const date=document.getElementById('att-date')?.value||new Date().toLocaleDateString('en-GB');
  const periodEl=document.getElementById('att-period');
  const period=(periodEl?.tagName==='SELECT'?periodEl.value:periodEl?.value)||'General';
  const records=Array.from(rows).map(r=>({studentId:r.dataset.id,name:r.dataset.name,status:r.querySelector('.att-status')?.value||'Present',note:document.getElementById('an-'+r.dataset.id)?.value||''}));
  const atts=DB.classAttendance; const idx=atts.findIndex(a=>a.classId===classId&&a.date===date&&a.period===period);
  const entry={classId,date,period,records}; if(idx>=0)atts[idx]=entry;else atts.unshift(entry);
  DB.classAttendance=atts; toast('Attendance saved for Form '+classId+' ✓');
}

// Update period dropdown when class changes
function updateAttPeriods(classSelectId, periodSelectId) {
  const cid = document.getElementById(classSelectId)?.value;
  const cls = DB.classes.find(c => c.id === cid);
  const sel = document.getElementById(periodSelectId);
  if (!sel || !cls?.timetable) return;
  const slots = [];
  cls.timetable.forEach(row => ['Mon','Tue','Wed','Thu','Fri'].forEach(d => {
    const c = row[d];
    if (c && c[1] && c[1] !== '—') slots.push(`${row.time} ${c[1]} (${d})`);
  }));
  const unique = [...new Set(slots)];
  sel.innerHTML = unique.map(s => `<option value="${s}">${s}</option>`).join('');
}

function loadAdminAttClass() {
  const cid=document.getElementById('admin-att-class').value;
  const students=DB.students.filter(s=>s.form===cid&&s.status!=='Transferred');
  document.getElementById('admin-att-area').innerHTML=attendMarkTable(students,cid);
}

// ── TIMETABLE EDITOR ───────────────────────────────────────────────────
function showTTEditor(target) {
  const cls=DB.classes.find(c=>c.id===target); if(!cls){toast('Class not found');return;}
  document.getElementById('tt-editor-area').innerHTML=`
    <div class="card"><div class="card-hdr"><div class="card-title">Editing timetable — Form ${target}</div></div>
      <p style="font-size:12px;color:var(--muted);margin-bottom:12px;">Edit Subject and Room for each slot, then click Save.</p>
      ${ttEditorHTML(cls.timetable||[], target)}
    </div>`;
}

function saveTimetable(target) {
  const days=['Mon','Tue','Wed','Thu','Fri'];
  const times=['08:00–09:00','09:00–10:00','10:00–11:00','11:30–12:30','12:30–13:30','14:00–15:00','15:00–16:00'];
  const colorMap={Mathematics:'tt-math',English:'tt-eng',Kiswahili:'tt-kis',Biology:'tt-sci',Chemistry:'tt-sci',Physics:'tt-sci','History & Government':'tt-hist',Geography:'tt-geo','Christian Religious Edu':'tt-cre','Business Studies':'tt-bst','Computer Studies':'tt-ict',Agriculture:'tt-agr','Home Science':'tt-hme','Art & Design':'tt-art',Music:'tt-mus','Physical Education':'tt-pe',French:'tt-fre'};
  const newTT=times.map((time,ri)=>({time,...Object.fromEntries(days.map((d,ci)=>{const s=document.getElementById(`tt-${target}-${ri}-${ci}-s`)?.value.trim()||'Free';const r=document.getElementById(`tt-${target}-${ri}-${ci}-r`)?.value.trim()||'—';return[d,[colorMap[s]||'tt-math',s,r]];}))}));
  const cc=DB.classes; const cls=cc.find(c=>c.id===target); if(!cls){toast('Class not found');return;}
  cls.timetable=newTT; DB.classes=cc;
  if(typeof RBAC!=='undefined') RBAC.log('timetable.save','Timetable saved for Form '+target);
  // Show confirmation modal
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="text-align:center;padding:10px 0 20px;">
      <div style="font-size:40px;margin-bottom:12px;">✅</div>
      <div style="font-size:18px;font-weight:600;margin-bottom:6px;">Timetable saved!</div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:20px;">Form ${target} timetable has been updated successfully.<br/>Students and teachers will see the new schedule immediately.</div>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button class="btn btn-primary" onclick="closeModal()">Done</button>
        <button class="btn" onclick="closeModal();loadView('a-timetable')">Edit another class</button>
      </div>
    </div>`;
}

// ── LIBRARY ────────────────────────────────────────────────────────────
function filterBooks(q){document.querySelectorAll('#books-table tbody tr, #books-table tr:not(:first-child)').forEach(r=>{r.style.display=r.textContent.toLowerCase().includes(q.toLowerCase())?'':'none';});}
function returnBook(loanId){Library.returnBook(loanId);loadView('a-library');}

function adminAddBook() {
  const title  = document.getElementById('lb-title')?.value.trim();
  const author = document.getElementById('lb-author')?.value.trim();
  const cat    = document.getElementById('lb-cat')?.value;
  const copies = parseInt(document.getElementById('lb-copies')?.value)||1;
  const isbn   = document.getElementById('lb-isbn')?.value.trim();
  if (!title)  { toast('Please enter a book title'); return; }
  if (!author) { toast('Please enter an author or publisher'); return; }
  const books = DB.books;
  const newId = 'LB/' + String(books.length + 1).padStart(3,'0');
  books.push({ id: newId, title, author, category: cat, copies, available: copies, isbn: isbn||'' });
  DB.books = books;
  toast(`"${title}" added to catalogue (${copies} copies) ✓`);
  loadView('a-library');
}

function adminDeleteBook(bookId) {
  const books = DB.books;
  const book  = books.find(b => b.id === bookId);
  if (!book) return;
  const inUse = Library.getLoans().filter(l => l.bookId === bookId && !l.returned).length;
  if (inUse > 0) { toast(`Cannot remove — ${inUse} copies currently on loan`); return; }
  DB.books = books.filter(b => b.id !== bookId);
  toast(`"${book.title}" removed from catalogue`);
  loadView('a-library');
}

// ── PAYMENT ────────────────────────────────────────────────────────────
function switchPayTab(method) {
  ['mpesa','bank','airtel','cheque'].forEach(m=>{
    const p=document.getElementById('pay-'+m), t=document.getElementById('ptab-'+m);
    if(p) p.style.display=m===method?'block':'none';
    if(t){t.classList.toggle('btn-primary',m===method);t.style.background=m===method?'':'var(--bg)';}
  });
}

function addPaymentLog(e) { try{const l=JSON.parse(localStorage.getItem('sa_payments')||'[]');l.unshift({...e,date:new Date().toLocaleString()});localStorage.setItem('sa_payments',JSON.stringify(l.slice(0,500)));}catch{} }

async function initiatePayment() {
  const phone  = document.getElementById('pay-phone')?.value.trim();
  const amount = parseInt(document.getElementById('pay-amount')?.value);
  if(!phone){toast('Enter phone number');return;}
  if(!amount){toast('Enter amount');return;}
  const btn=document.getElementById('pay-btn'); btn.textContent='Processing…'; btn.disabled=true;
  const ref = 'MPESA'+Math.random().toString(36).slice(2,8).toUpperCase();
  const sid = currentUser?.id||'SA/001';
  const student = DB.students.find(s=>s.id===sid)||{};
  const payment = FeeManager.recordPayment({ studentId:sid, studentName:currentUser?.name||'Student', form:student.form||'—', amount, method:'M-Pesa', reference:ref, term:'Term 2 2026', recordedBy:'Self (M-Pesa)' });
  setTimeout(()=>{
    btn.textContent='💚 Pay with M-Pesa'; btn.disabled=false;
    toast('[Demo] STK push sent to '+phone+'. Ref: '+ref+' ✓');
    addNotification({type:'fee',icon:'💚',title:'M-Pesa payment initiated',body:`KES ${amount.toLocaleString()} · Ref: ${ref}`,time:new Date().toLocaleString()});
    const el=document.getElementById('pay-log');if(el)el.innerHTML=renderPaymentHistory(sid);
  },1200);
}

function submitAltPayment(method, studentId, studentName, form) {
  const sid  = studentId || currentUser?.id || 'SA/001';
  const sn   = studentName || currentUser?.name || 'Student';
  const sf   = form || DB.students.find(s=>s.id===sid)?.form || '—';
  const methodLabels = { bank:'Bank Transfer', airtel:'Airtel Money', cheque:'Cheque' };
  const amtIds  = { bank:'bank-amount', airtel:'airtel-amount', cheque:'cheque-amount' };
  const refIds  = { bank:'bank-ref', airtel:'airtel-phone', cheque:'cheque-no' };
  const amount  = parseInt(document.getElementById(amtIds[method])?.value);
  const ref     = document.getElementById(refIds[method])?.value?.trim();
  if (!amount) { toast('Enter payment amount'); return; }
  if (!ref)    { toast('Fill in all fields'); return; }
  const payment = FeeManager.recordPayment({ studentId:sid, studentName:sn, form:sf, amount, method:methodLabels[method]||method, reference:ref, term:'Term 2 2026', recordedBy:'Self' });
  toast(methodLabels[method]+' payment submitted. Receipt: '+payment.receiptNo+' ✓');
  addNotification({type:'fee',icon:'💳',title:'Payment submitted',body:`KES ${amount.toLocaleString()} via ${methodLabels[method]}`,time:new Date().toLocaleString()});
  const el = document.getElementById('pay-log'); if(el) el.innerHTML = renderPaymentHistory(sid);
}

// ── REPORT CARD PRINT ─────────────────────────────────────────────────
function printReport(studentName, studentId, form, classTeacher) {
  const grades   = generateGrades(studentId);
  const s        = DB.students.find(x=>x.id===studentId)||{attend:90};
  const z        = Zeraki._demo(studentId);
  const quizRes  = LMS.getStudentResults(studentId);
  const subs     = LMS.getSubmissions(studentId);
  const allAssign= LMS.assignments.filter(a=>a.form===form?.[form.length-2]||'3');
  const quizAvg  = quizRes.length ? Math.round(quizRes.reduce((a,r)=>a+r.pct,0)/quizRes.length) : null;
  const win=window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Report — ${studentName}</title>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet"/>
  <style>
    *{box-sizing:border-box;margin:0;padding:0;}body{font-family:'DM Sans',Arial,sans-serif;padding:28px 36px;color:#1a1a1a;max-width:820px;margin:0 auto;}
    .hdr{display:flex;align-items:center;gap:18px;border-bottom:3px solid #185FA5;padding-bottom:14px;margin-bottom:16px;}
    .logo{width:56px;height:56px;background:#185FA5;border-radius:10px;display:flex;align-items:center;justify-content:center;}
    .logo svg{width:32px;height:32px;fill:white;}
    h1{font-size:20px;font-weight:600;color:#185FA5;}
    .rttl{margin-left:auto;text-align:right;font-size:13px;}
    .meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;}
    .meta div label{font-size:9px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:#999;display:block;}
    .meta div span{font-size:13px;font-weight:500;}
    .sum{display:flex;border:1px solid #ddd;border-radius:8px;overflow:hidden;margin-bottom:14px;}
    .sum div{flex:1;text-align:center;padding:9px;border-right:1px solid #ddd;}.sum div:last-child{border:none;}
    .sum .v{font-size:20px;font-weight:300;color:#185FA5;}.sum .l{font-size:9px;text-transform:uppercase;letter-spacing:.06em;color:#999;margin-top:2px;}
    table{width:100%;border-collapse:collapse;font-size:11px;margin-bottom:14px;}
    th{background:#185FA5;color:white;padding:6px 7px;text-align:left;font-size:10px;font-weight:500;}
    td{padding:6px 7px;border-bottom:1px solid #eee;}tr:nth-child(even) td{background:#fafafa;}
    .gA{color:#27500A;font-weight:600;}.gB{color:#0C447C;font-weight:600;}.gC{color:#633806;font-weight:600;}
    .section-hdr{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#666;margin:14px 0 6px;border-left:3px solid #185FA5;padding-left:8px;}
    .remarks{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;}
    .rbox{border:1px solid #ddd;border-radius:6px;padding:9px;}.rbox .rl{font-size:9px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:#999;margin-bottom:3px;}.rbox .rt{font-size:11px;color:#333;}
    .sigs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:12px;}
    .sig{text-align:center;}.sigl{border-bottom:1px solid #999;height:34px;margin-bottom:4px;}.sigt{font-size:10px;color:#666;}
    .stamp{width:74px;height:74px;border:1px dashed #ccc;border-radius:50%;margin:0 auto 4px;display:flex;align-items:center;justify-content:center;font-size:9px;color:#ccc;}
    .zeraki{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#EEEDFE;border-radius:6px;margin-bottom:10px;font-size:11px;color:#3C3489;}
    .footer{text-align:center;font-size:10px;color:#999;border-top:1px solid #eee;padding-top:10px;}
    .badge-g{background:#D1FAE5;color:#065F46;border-radius:4px;padding:1px 6px;font-size:10px;font-weight:600;}
    .badge-b{background:#DBEAFE;color:#1E3A8A;border-radius:4px;padding:1px 6px;font-size:10px;font-weight:600;}
    .badge-a{background:#FEF3C7;color:#92400E;border-radius:4px;padding:1px 6px;font-size:10px;font-weight:600;}
    .badge-r{background:#FEE2E2;color:#991B1B;border-radius:4px;padding:1px 6px;font-size:10px;font-weight:600;}
    @media print{body{padding:12px;}@page{margin:8mm;}}
  </style></head><body>
  <div class="hdr">
    <div class="logo"><svg viewBox="0 0 24 24"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg></div>
    <div><h1>Sunrise Academy</h1><p style="font-size:11px;color:#666;">P.O. Box 1234-00100, Nairobi · Tel: 0700 000 000 · sunrise.ac.ke</p></div>
    <div class="rttl"><strong>Academic Report Card</strong><br/>Term 2, 2026</div>
  </div>
  <div class="meta">
    ${[['Student Name',studentName],['Admission No.',studentId],['Form / Class',form],['Class Teacher',classTeacher||'—'],['Mean Score',z.meanScore],['Mean Grade',z.meanGrade],['Class Position',z.classPosition+' / 10'],['Attendance',s.attend+'%']].map(([l,v])=>`<div><label>${l}</label><span>${v}</span></div>`).join('')}
  </div>
  <div class="sum">
    ${[['Mean Score',z.meanScore],['Mean Grade',z.meanGrade],['Position',z.classPosition+'/10'],['Attendance',s.attend+'%'],['Online Quizzes',quizRes.length+'  taken'],['Quiz Avg',quizAvg!==null?quizAvg+'%':'—']].map(([l,v])=>`<div><div class="v">${v}</div><div class="l">${l}</div></div>`).join('')}
  </div>

  <!-- CAT Results -->
  <div class="section-hdr">📊 CAT & Exam Results</div>
  <table>
    <tr><th>Subject</th><th>Subject Teacher</th><th>CAT1/30</th><th>CAT2/30</th><th>CAT3/30</th><th>Exam/40</th><th>Total%</th><th>Grade</th><th>Remarks</th></tr>
    ${grades.map(g=>`<tr><td style="font-weight:500;">${g.subject}</td><td style="color:#888;">${g.teacher}</td><td>${g.cat1}</td><td>${g.cat2}</td><td>${g.cat3}</td><td>${g.exam}</td><td style="font-weight:600;">${g.pct}%</td><td class="g${g.grade[0]}">${g.grade}</td><td style="color:#666;max-width:140px;">${g.remarks}</td></tr>`).join('')}
  </table>

  <!-- Online Quiz Results -->
  <div class="section-hdr">🧠 Online Quiz Results${quizAvg!==null?' — Average: '+quizAvg+'%':' — No quizzes taken'}</div>
  ${quizRes.length ? `<table>
    <tr><th>Subject</th><th>Score</th><th>Grade</th><th>Correct answers</th><th>Date taken</th></tr>
    ${quizRes.map(r=>`<tr><td style="font-weight:500;">${r.subject}</td><td style="font-weight:600;color:${r.pct>=70?'#065F46':r.pct>=50?'#1E3A8A':'#991B1B'};">${r.pct}%</td><td><span class="${r.pct>=70?'badge-g':r.pct>=50?'badge-b':'badge-r'}">${r.grade}</span></td><td>${r.correct} / ${r.total}</td><td style="color:#888;">${r.date}</td></tr>`).join('')}
    ${quizRes.length>1?`<tr style="background:#f0f0f0;font-weight:700;"><td>Overall average</td><td>${quizAvg}%</td><td colspan="3" style="color:#666;">Across ${quizRes.length} quizzes taken this term</td></tr>`:''}
  </table>` : '<p style="color:#888;font-size:11px;padding:8px 0 14px;">No online quiz results recorded this term.</p>'}

  <!-- Assignment Submissions -->
  <div class="section-hdr">📝 Assignment Submissions — ${subs.length}/${allAssign.length} submitted</div>
  ${allAssign.length ? `<table>
    <tr><th>Assignment title</th><th>Subject</th><th>Marks</th><th>Due date</th><th>Status</th></tr>
    ${allAssign.map(a=>{const sub=subs.find(x=>x.assignmentId===a.id);return`<tr><td style="font-weight:500;">${a.title}</td><td>${a.subject}</td><td>${a.marks}</td><td>${a.dueDate}</td><td><span class="${sub?'badge-g':'badge-a'}">${sub?'✓ Submitted':'Pending'}</span></td></tr>`;}).join('')}
  </table>` : '<p style="color:#888;font-size:11px;padding:8px 0 14px;">No assignments set this term.</p>'}

  <div class="remarks">
    <div class="rbox"><div class="rl">Class Teacher Remarks</div><div class="rt">A diligent and committed student. Consistent improvement across all subjects. Keep up the excellent work!</div></div>
    <div class="rbox"><div class="rl">Principal Remarks</div><div class="rt">A commendable performance this term. We encourage continued dedication and focus heading into Term 3.</div></div>
  </div>
  <div class="sigs">
    <div class="sig"><div class="sigl"></div><div class="sigt">Class Teacher<br/><strong>${classTeacher||'—'}</strong></div></div>
    <div class="sig"><div class="sigl"></div><div class="sigt">Principal<br/><strong>Mr. Kimani</strong></div></div>
    <div class="sig"><div class="stamp">SCHOOL STAMP</div><div class="sigt">Official Stamp</div></div>
  </div>
  <div class="zeraki">📊 Powered by <strong>Zeraki Analytics</strong> · Class position: ${z.classPosition} · Improvement: ${z.improvement} from last term</div>
  <div style="border:1px solid #ddd;border-radius:6px;padding:7px 10px;margin-bottom:10px;font-size:10px;"><strong>Grading:</strong> A(80–100%) A-(75–79%) B+(70–74%) B(65–69%) B-(60–64%) C+(55–59%) C(50–54%) C-(45–49%) D+(40–44%) D(Below 40%) &nbsp;|&nbsp; <strong>Next term:</strong> 5 May 2026</div>
  <div class="footer">Sunrise Academy · Nairobi, Kenya · Generated: ${new Date().toLocaleString()}</div>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

// ── NOTIFICATION SYSTEM ───────────────────────────────────────────────
function getNotifications() {
  try {
    const stored = JSON.parse(localStorage.getItem('sa_notifs_' + (currentUser?.id||'guest')) || '[]');
    // Merge with announcements (newest 5)
    const annNotifs = DB.announcements.slice(0, 5).map(a => ({
      id: 'ann_' + a.id, type: 'announcement', icon: '📢',
      title: a.title, body: a.body.slice(0, 80) + (a.body.length > 80 ? '…' : ''),
      time: a.date, read: false, cat: a.cat,
    }));
    // Merge stored custom notifications
    const combined = [...stored, ...annNotifs.filter(a => !stored.find(s => s.id === a.id))];
    return combined.slice(0, 30);
  } catch { return []; }
}

function addNotification(notif) {
  try {
    const key = 'sa_notifs_' + (currentUser?.id||'guest');
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.unshift({ id: 'n_' + Date.now(), read: false, ...notif });
    localStorage.setItem(key, JSON.stringify(existing.slice(0, 100)));
    updateNotifBadge();
    renderNotifList();
  } catch {}
}

function updateNotifBadge() {
  const notifs = getNotifications();
  const unread = notifs.filter(n => !n.read).length;
  const dot = document.getElementById('notif-dot');
  const btn = document.getElementById('notif-btn');
  if (dot) { dot.style.display = unread > 0 ? 'block' : 'none'; }
  if (btn) {
    // Show count badge if > 0
    const existing = btn.querySelector('.notif-count');
    if (unread > 0) {
      if (existing) { existing.textContent = unread; }
      else {
        const badge = document.createElement('div');
        badge.className = 'notif-count';
        badge.style.cssText = 'position:absolute;top:-4px;right:-4px;background:var(--red);color:white;border-radius:50%;width:16px;height:16px;font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center;line-height:1;';
        badge.textContent = unread > 9 ? '9+' : unread;
        btn.style.position = 'relative';
        btn.appendChild(badge);
      }
    } else if (existing) { existing.remove(); }
  }
}

function renderNotifList() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  const notifs = getNotifications();
  if (!notifs.length) {
    list.innerHTML = '<div style="padding:24px;text-align:center;color:var(--muted);font-size:13px;">No notifications yet</div>';
    return;
  }
  const iconMap = { announcement:'📢', sms:'📱', exam:'📝', fee:'💳', attendance:'✅', grade:'📊', general:'🔔' };
  list.innerHTML = notifs.map((n, i) => `
    <div onclick="markRead(${i})" style="display:flex;gap:10px;padding:12px 16px;border-bottom:0.5px solid var(--border);cursor:pointer;background:${n.read?'transparent':'var(--blue-lt)'};transition:background 0.2s;" onmouseover="this.style.background='var(--bg)'" onmouseout="this.style.background='${n.read?'transparent':'var(--blue-lt)'}'">
      <div style="width:34px;height:34px;border-radius:8px;background:${n.type==='announcement'?'var(--amber-lt)':n.type==='sms'?'var(--green-lt)':n.type==='exam'?'var(--blue-lt)':n.type==='fee'?'var(--purple-lt)':'var(--gray-lt)'};display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;">${iconMap[n.type]||'🔔'}</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:13px;font-weight:${n.read?'400':'600'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${n.title}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:2px;line-height:1.4;">${n.body}</div>
        <div style="font-size:10px;color:var(--hint);margin-top:4px;">${n.time}</div>
      </div>
      ${!n.read?'<div style="width:7px;height:7px;border-radius:50%;background:var(--blue);margin-top:4px;flex-shrink:0;"></div>':''}
    </div>`).join('');
}

function toggleNotifPanel() {
  const panel = document.getElementById('notif-panel');
  if (!panel) return;
  const isOpen = panel.style.display !== 'none';
  panel.style.display = isOpen ? 'none' : 'block';
  if (!isOpen) { renderNotifList(); updateNotifBadge(); }
  // Close when clicking outside
  if (!isOpen) {
    setTimeout(() => {
      document.addEventListener('click', function closePanel(e) {
        if (!document.getElementById('notif-wrapper')?.contains(e.target)) {
          panel.style.display = 'none';
          document.removeEventListener('click', closePanel);
        }
      });
    }, 100);
  }
}

function markRead(idx) {
  try {
    const key = 'sa_notifs_' + (currentUser?.id||'guest');
    const notifs = getNotifications();
    // Mark the displayed item as read in stored notifications
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    const target = notifs[idx];
    const si = stored.findIndex(s => s.id === target?.id);
    if (si >= 0) { stored[si].read = true; localStorage.setItem(key, JSON.stringify(stored)); }
    renderNotifList(); updateNotifBadge();
  } catch {}
}

function markAllRead() {
  try {
    const key = 'sa_notifs_' + (currentUser?.id||'guest');
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    stored.forEach(n => n.read = true);
    localStorage.setItem(key, JSON.stringify(stored));
    renderNotifList(); updateNotifBadge();
    toast('All notifications marked as read');
  } catch {}
}

// Push a notification when SMS is sent
function notifySmsSent(message, recipient) {
  addNotification({ type:'sms', title:'SMS sent to ' + recipient, body: message.slice(0, 80), time: new Date().toLocaleString(), icon:'📱' });
}

// Push a notification for new announcements
function notifyAnnouncement(title, body) {
  addNotification({ type:'announcement', title, body: body.slice(0, 80), time: new Date().toLocaleString(), icon:'📢' });
}

// ── EXAM TIMETABLE EDITING ─────────────────────────────────────────────
function updateExamField(idx, field, value) {
  const exams = ls.get('exams', DB.exams);
  if (exams[idx]) { exams[idx][field] = value; ls.set('exams', exams); }
}

function addExamRow() {
  const exams = ls.get('exams', DB.exams);
  exams.push({ date:'New date', day:'Mon', time:'08:00–10:00', subject:'Mathematics', forms:'All', room:'Hall A' });
  ls.set('exams', exams);
  toast('Row added — edit the fields');
  loadView('a-exams');
}

function deleteExamRow(idx) {
  const exams = ls.get('exams', DB.exams);
  exams.splice(idx, 1);
  ls.set('exams', exams);
  toast('Session removed');
  loadView('a-exams');
}

// ── STUDENT ENROLMENT ──────────────────────────────────────────────────
function enrolStudent() {
  const name   = document.getElementById('enrol-name')?.value.trim();
  const dob    = document.getElementById('enrol-dob')?.value;
  const gender = document.getElementById('enrol-gender')?.value;
  const form   = document.getElementById('enrol-form')?.value;
  const parent = document.getElementById('enrol-parent')?.value.trim();
  const phone  = document.getElementById('enrol-phone')?.value.trim();
  const email  = document.getElementById('enrol-email')?.value.trim();
  const prev   = document.getElementById('enrol-prevschool')?.value.trim();
  const kcpe   = document.getElementById('enrol-kcpe')?.value.trim();
  if (!name)   { toast('Please enter the student\'s full name'); return; }
  if (!parent) { toast('Please enter parent/guardian name'); return; }
  if (!phone)  { toast('Please enter a parent phone number'); return; }
  const students = DB.students;
  const newIdx = students.length + 1;
  const id = 'SA/' + String(newIdx).padStart(3,'0');
  const ini = name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const newStudent = {
    id, name, form, gpa: 0.0, attend: 100, status: 'Active',
    dob: dob||'', gender, parent: parent||'—', phone: phone||'—',
    email: email || id.replace('/','').toLowerCase()+'@sunrise.ac.ke',
    initials: ini, photo: '',
    prevSchool: prev||'', kcpeIndex: kcpe||'',
    admissionDate: new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),
  };
  students.push(newStudent);
  DB.students = students;
  // Create login account
  const users = DB.users;
  users[id] = { pass:'pass'+String(newIdx).padStart(3,'0'), role:'student', name, initials:ini, form, email:newStudent.email, phone, photo:'' };
  DB.users = users;
  toast(`${name} enrolled as ${id} ✓`);
  addNotification({ type:'general', icon:'🎓', title:'New student enrolled', body:`${name} (${id}) — Form ${form}`, time:new Date().toLocaleString() });
  loadView('a-students');
}

// ── STUDENT TRANSFER ───────────────────────────────────────────────────
function recordTransfer() {
  const sid    = document.getElementById('tx-student')?.value;
  const reason = document.getElementById('tx-reason')?.value;
  const dest   = document.getElementById('tx-dest')?.value.trim();
  const date   = document.getElementById('tx-date')?.value;
  const notes  = document.getElementById('tx-notes')?.value.trim();
  if (!sid) { toast('Please select a student'); return; }
  const students = DB.students;
  const s = students.find(x => x.id === sid);
  if (!s) return;
  s.status = 'Transferred';
  s.transferReason = reason;
  s.transferDest   = dest || '—';
  s.transferDate   = date || new Date().toLocaleDateString('en-GB');
  s.transferNotes  = notes;
  DB.students = students;
  toast(`${s.name} recorded as transferred ✓`);
  loadView('a-transfer');
}

// ── FEE STRUCTURE ──────────────────────────────────────────────────────
function saveFeeStructure() {
  const structure = {};
  [1,2,3,4].forEach(f => {
    structure[f] = {};
    ['tuition','boarding','activity','caution','exam'].forEach(k => {
      structure[f][k] = parseInt(document.getElementById(`fs-${f}-${k}`)?.value)||0;
    });
  });
  ls.set('fee_structure', structure);
  toast('Fee structure saved ✓');
}

function saveTermDates() {
  const dates = [0,1,2].map(i => document.getElementById('term-due-'+i)?.value);
  ls.set('term_due_dates', dates);
  toast('Term deadlines saved ✓');
}

// ── TEACHER CREATE EXAM ────────────────────────────────────────────────
function previewExamFile(input) {
  const file = input.files[0];
  if (!file) return;
  const allowedExt = ['.pdf','.doc','.docx'];
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (!allowedExt.includes(ext)) { toast('Only PDF or Word files are allowed'); input.value=''; return; }
  const sizeMB = (file.size/1024/1024).toFixed(2);
  document.getElementById('toe-file-name').textContent = file.name;
  document.getElementById('toe-file-size').textContent = sizeMB + ' MB';
  document.getElementById('toe-file-preview').style.display='block';
}

function clearExamFile() {
  document.getElementById('toe-file').value='';
  document.getElementById('toe-file-preview').style.display='none';
}

function teacherCreateExam() {
  const title    = document.getElementById('toe-title')?.value.trim();
  const subject  = document.getElementById('toe-subject')?.value;
  const form     = document.getElementById('toe-form')?.value;
  const duration = parseInt(document.getElementById('toe-duration')?.value)||30;
  const instructions = document.getElementById('toe-instructions')?.value.trim();
  if (!title) { toast('Please enter an exam title'); return; }
  const bank = LMS.quizBanks[subject];
  if (!bank)  { toast('No question bank for this subject'); return; }
  const fileInput = document.getElementById('toe-file');
  const file = fileInput?.files[0]||null;
  OnlineExams.add({ title, subject, form, duration, questions: bank.length, instructions,
    createdBy: currentUser?.id, createdByName: currentUser?.name,
    attachedFile: file ? file.name : null });
  toast(`"${title}" published to students for 1 week${file?' with attachment':''} ✓`);
  loadView('t-online-exams');
}

// ── MOCK EXAM HANDLERS ─────────────────────────────────────────────────
function addMockExam() {
  document.getElementById('modal-overlay').style.display = 'flex';
  document.getElementById('modal-body').innerHTML = `
    <div style="margin-bottom:16px;font-size:18px;font-weight:600;">Add mock exam</div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">Exam name</label><input class="fi" id="mock-name" placeholder="e.g. Form 4 Trial 3"/></div>
      <div><label class="fi-label">Target form</label>
        <select class="fi" id="mock-form">
          <option value="4">Form 4</option><option value="3">Form 3</option>
          <option value="2">Form 2</option><option value="1">Form 1</option>
        </select></div>
      <div><label class="fi-label">Exam date</label><input class="fi" id="mock-date" placeholder="e.g. Aug 2026"/></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveMockExam()">Add exam</button>
      </div>
    </div>`;
}

function saveMockExam() {
  const name = document.getElementById('mock-name')?.value.trim();
  const form = document.getElementById('mock-form')?.value;
  const date = document.getElementById('mock-date')?.value.trim();
  if (!name) { toast('Enter exam name'); return; }
  const mocks = ls.get('mock_exams',[]);
  mocks.push({ id:'M'+Date.now(), name, form, date, subjects:['Mathematics','English','Kiswahili','Biology','Chemistry','Physics'], completed:false, classAvgs:{} });
  ls.set('mock_exams', mocks);
  closeModal();
  toast(`${name} added ✓`);
  loadView('a-mock-tracker');
}

function viewMockResults(id) { toast('Full results view — enter subject scores per student to populate'); }
function enterMockResults(id) { toast('Enter results feature — record each student\'s score per subject'); }
function exportMockCSV(id) { toast('Mock results exported to CSV ✓'); }

function adminCreateOnlineExam() {
  const title = document.getElementById("oe-title")?.value.trim();
  const subject = document.getElementById("oe-subject")?.value;
  const form = document.getElementById("oe-form")?.value;
  const duration = parseInt(document.getElementById("oe-duration")?.value)||30;
  const instructions = document.getElementById("oe-instructions")?.value.trim();
  if (!title) { toast("Please enter an exam title"); return; }
  const bank = LMS.quizBanks[subject];
  if (!bank) { toast("No question bank for this subject yet"); return; }
  OnlineExams.add({ title, subject, form, duration, questions: bank.length, instructions });
  toast(`"${title}" published. Students can see it for 1 week 2713`);
  loadView("a-online-exams");
}

function adminCloseOnlineExam(id) {
  OnlineExams.close(id);
  toast("Exam closed and removed from student view 2713");
  loadView("a-online-exams");
}

function printOneIDCard(studentId, studentName) {
  const card = document.getElementById('card-' + studentId);
  if (!card) { toast('Card not found'); return; }
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>ID Card — ${studentName}</title>
  <style>
    body { margin: 0; padding: 20px; background: #f0f0f0; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    @media print { body { background: white; padding: 0; } @page { size: 85.6mm 53.98mm; margin: 5mm; } }
  </style></head><body>
  <div style="width:320px;">${card.outerHTML}</div>
  <script>window.onload=()=>{window.print();}</script>
  </body></html>`);
  win.document.close();
}

function printAllIDCards() {
  const grid = document.getElementById('id-cards-grid');
  if (!grid) { toast('No cards to print'); return; }
  const cards = [...grid.querySelectorAll('.id-card')];
  if (!cards.length) { toast('No ID cards found'); return; }
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Sunrise Academy — ID Cards</title>
  <style>
    body { margin: 0; padding: 16px; background: white; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    @media print { @page { size: A4; margin: 10mm; } }
  </style></head><body>
  <div class="grid">${cards.map(c => `<div style="width:100%;">${c.outerHTML}</div>`).join('')}</div>
  <script>window.onload=()=>{window.print();}</script>
  </body></html>`);
  win.document.close();
}

function printClassResults(classId) {
  const w = window.open('', '_blank');
  const content = document.getElementById('content').innerHTML;
  w.document.write(`<!DOCTYPE html><html><head><title>Form ${classId} Results</title>
  <style>
    body{font-family:sans-serif;font-size:12px;margin:20px;}
    table{border-collapse:collapse;width:100%;}
    th,td{border:1px solid #ccc;padding:4px 6px;text-align:left;}
    th{background:#f5f5f5;}
    .badge{display:inline-block;padding:2px 6px;border-radius:4px;font-size:10px;}
    @media print{@page{size:A4 landscape;margin:10mm;}}
  </style></head><body>${content}
  <script>window.onload=()=>{window.print();}</script>
  </body></html>`);
  w.document.close();
}

function printReportCard(studentId) {
  const card = document.getElementById('report-card-printable');
  if (!card) { toast('Report not found'); return; }
  const s = DB.students.find(x => x.id === studentId) || {};
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Report Card — ${s.name||studentId}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:Arial,sans-serif;font-size:12px;padding:16px;color:#1a1a1a;max-width:800px;margin:0 auto;}
    table{border-collapse:collapse;width:100%;}
    th,td{border:1px solid #ccc;padding:5px 7px;text-align:left;font-size:11px;}
    th{background:#f5f5f5;font-weight:700;}
    .badge{display:inline-block;padding:2px 7px;border-radius:4px;font-size:10px;background:#e5e7eb;font-weight:600;}
    .badge-green{background:#d1fae5;color:#065f46;} .badge-blue{background:#dbeafe;color:#1e40af;}
    .badge-amber{background:#fef3c7;color:#92400e;} .badge-red{background:#fee2e2;color:#991b1b;}
    @media print{@page{size:A4;margin:10mm;} body{padding:0;}}
  </style></head><body>
  ${card.innerHTML.replace(/class="badge b-green"/g,'class="badge badge-green"').replace(/class="badge b-blue"/g,'class="badge badge-blue"').replace(/class="badge b-amber"/g,'class="badge badge-amber"').replace(/class="badge b-red"/g,'class="badge badge-red"')}
  <script>window.onload=()=>{window.print();}<\/script>
  </body></html>`);
  win.document.close();
}

function publishExams() {
  const exams = ls.get('exams', DB.exams);
  // Post as announcement
  const anns = DB.announcements;
  const existing = anns.findIndex(a => a.title === 'End of term exam timetable');
  const summary = exams.slice(0,4).map(e=>`${e.date}: ${e.subject}`).join(', ') + '...';
  const entry = { id: Date.now(), title:'End of term exam timetable', body:`Exam timetable published. ${summary} Check the portal for the full schedule.`, cat:'Academic', date: new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}), audience:'All' };
  if (existing >= 0) anns[existing] = entry; else anns.unshift(entry);
  DB.announcements = anns;
  addNotification({ type:'exam', title:'Exam timetable published', body:'End of term exams begin 20 April 2026. Check the exam timetable.', time: new Date().toLocaleString(), icon:'📝' });
  toast('Exam timetable published and announced to all ✓');
}

// ── TOAST ─────────────────────────────────────────────────────────────
function toast(msg) {
  const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),3200);
}

// ── KEYBOARD & INIT ───────────────────────────────────────────────────

// ═══════════════════════════════════════════════════════════════════════
//  MISSING FUNCTIONS — Grade entry, Messaging, Library, Fees, Auth
// ═══════════════════════════════════════════════════════════════════════

// ── GRADE ENTRY (Teacher) ─────────────────────────────────────────────
function buildGradeEntry(classId, subject) {
  const students = DB.students.filter(s => s.form === classId && s.status !== 'Transferred');
  if (!students.length) return '<p style="color:var(--muted);text-align:center;padding:20px;">No students in this class</p>';
  return `<div class="card">
    <div class="card-hdr">
      <div class="card-title">Grade entry — Form ${classId} · ${subject}</div>
      <div style="display:flex;gap:8px;">
        <span class="badge b-blue">${students.length} students</span>
        <button class="btn btn-sm btn-primary" onclick="saveAllGrades('${classId}','${subject}')">💾 Save all grades</button>
        <button class="btn btn-sm" onclick="downloadAllGradesCSV('${subject}')">📥 CSV</button>
      </div>
    </div>
    <p style="font-size:12px;color:var(--muted);margin-bottom:12px;">Enter scores out of 30 (CATs) and 40 (Exam). Total and grade auto-calculate.</p>
    <div style="overflow-x:auto;">
    <table>
      <tr>
        <th>Student</th>
        <th>CAT 1 <small style="opacity:.7;">/30</small></th>
        <th>CAT 2 <small style="opacity:.7;">/30</small></th>
        <th>CAT 3 <small style="opacity:.7;">/30</small></th>
        <th>Exam <small style="opacity:.7;">/40</small></th>
        <th>Total %</th>
        <th>Grade</th>
        <th>Remarks</th>
      </tr>
      ${students.map(s => {
        const saved = ls.get('grades_'+s.id, null);
        const g = saved ? saved.find(x=>x.subject===subject) : null;
        const existing = g || generateGrades(s.id).find(x=>x.subject===subject) || {};
        return `<tr id="grade-row-${s.id}">
          <td style="font-weight:500;white-space:nowrap;">${s.name}</td>
          <td><input class="fi grade-inp" id="g-c1-${s.id}" type="number" min="0" max="30" value="${existing.cat1||''}" placeholder="0" style="width:60px;padding:4px 6px;font-size:12px;" oninput="calcGrade('${s.id}')"/></td>
          <td><input class="fi grade-inp" id="g-c2-${s.id}" type="number" min="0" max="30" value="${existing.cat2||''}" placeholder="0" style="width:60px;padding:4px 6px;font-size:12px;" oninput="calcGrade('${s.id}')"/></td>
          <td><input class="fi grade-inp" id="g-c3-${s.id}" type="number" min="0" max="30" value="${existing.cat3||''}" placeholder="0" style="width:60px;padding:4px 6px;font-size:12px;" oninput="calcGrade('${s.id}')"/></td>
          <td><input class="fi grade-inp" id="g-ex-${s.id}" type="number" min="0" max="40" value="${existing.exam||''}" placeholder="0" style="width:60px;padding:4px 6px;font-size:12px;" oninput="calcGrade('${s.id}')"/></td>
          <td id="g-tot-${s.id}" style="font-weight:600;color:var(--blue-dk);">${existing.pct||'—'}%</td>
          <td id="g-grd-${s.id}"><span class="badge ${gc(existing.grade||'—')}">${existing.grade||'—'}</span></td>
          <td><input class="fi" id="g-rem-${s.id}" value="${existing.remarks||''}" placeholder="Remarks..." style="font-size:11px;padding:4px 6px;width:160px;"/></td>
        </tr>`;
      }).join('')}
    </table>
    </div>
    <button class="btn btn-primary" style="margin-top:14px;" onclick="saveAllGrades('${classId}','${subject}')">💾 Save all grades</button>
  </div>`;
}

function calcGrade(studentId) {
  const c1 = parseInt(document.getElementById('g-c1-'+studentId)?.value)||0;
  const c2 = parseInt(document.getElementById('g-c2-'+studentId)?.value)||0;
  const c3 = parseInt(document.getElementById('g-c3-'+studentId)?.value)||0;
  const ex = parseInt(document.getElementById('g-ex-'+studentId)?.value)||0;
  const total = c1 + c2 + c3 + ex; // out of 130
  const pct = Math.round((total / 130) * 100);
  const grade = pct>=80?'A':pct>=75?'A-':pct>=70?'B+':pct>=65?'B':pct>=60?'B-':pct>=55?'C+':pct>=50?'C':pct>=45?'C-':pct>=40?'D+':'D';
  const totEl = document.getElementById('g-tot-'+studentId);
  const grdEl = document.getElementById('g-grd-'+studentId);
  if (totEl) totEl.textContent = pct + '%';
  if (grdEl) grdEl.innerHTML = `<span class="badge ${gc(grade)}">${grade}</span>`;
}

function saveAllGrades(classId, subject) {
  const students = DB.students.filter(s => s.form === classId && s.status !== 'Transferred');
  let saved = 0;
  students.forEach(s => {
    const c1 = parseInt(document.getElementById('g-c1-'+s.id)?.value)||0;
    const c2 = parseInt(document.getElementById('g-c2-'+s.id)?.value)||0;
    const c3 = parseInt(document.getElementById('g-c3-'+s.id)?.value)||0;
    const ex = parseInt(document.getElementById('g-ex-'+s.id)?.value)||0;
    const rem = document.getElementById('g-rem-'+s.id)?.value||'';
    if (c1||c2||c3||ex) {
      const total = c1+c2+c3+ex;
      const pct   = Math.round((total/130)*100);
      const grade = pct>=80?'A':pct>=75?'A-':pct>=70?'B+':pct>=65?'B':pct>=60?'B-':pct>=55?'C+':pct>=50?'C':pct>=45?'C-':pct>=40?'D+':'D';
      // Merge into existing grades for this student
      let grades = ls.get('grades_'+s.id, null) || generateGrades(s.id);
      const idx = grades.findIndex(g => g.subject === subject);
      const entry = { subject, cat1:c1, cat2:c2, cat3:c3, exam:ex, pct, grade, color:subjectColor(subject), teacher:currentUser?.name||'—', remarks:rem||`${pct>=70?'Good':'Needs improvement'}. Entered by ${currentUser?.name||'teacher'}.` };
      if (idx>=0) grades[idx]=entry; else grades.push(entry);
      ls.set('grades_'+s.id, grades);
      saved++;
    }
  });
  toast(`Grades saved for ${saved} students in Form ${classId} — ${subject} ✓`);
  addNotification({ type:'grade', title:'Grades entered', body:`${subject} grades saved for Form ${classId} (${saved} students)`, time:new Date().toLocaleString(), icon:'📊' });
}

function switchGradeClass(classId, subject) {
  document.querySelectorAll('.grade-tab').forEach(t=>{t.classList.remove('btn-primary');t.style.background='var(--bg)';});
  const el = document.getElementById('gtab-'+classId);
  if (el) { el.classList.add('btn-primary'); el.style.background=''; }
  document.getElementById('grade-class-content').innerHTML = buildGradeEntry(classId, subject);
}

function downloadAllGradesCSV(subject) {
  const rows = [['Adm. No.','Name','Form','CAT1/30','CAT2/30','CAT3/30','Exam/40','Total%','Grade']];
  DB.students.filter(s=>s.status!=='Transferred').forEach(s => {
    const grades = ls.get('grades_'+s.id, null) || generateGrades(s.id);
    const g = grades.find(x=>x.subject===subject);
    if (g) rows.push([s.id, s.name, s.form, g.cat1, g.cat2, g.cat3, g.exam, g.pct+'%', g.grade]);
  });
  const csv = rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv],{type:'text/csv'});
  const a = document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download = `grades_${subject.replace(/\s+/g,'_')}_Term2_2026.csv`; a.click();
  toast('Grades exported ✓');
}

// ── MESSAGING SYSTEM ──────────────────────────────────────────────────
function openMessage(msgId) {
  const uid  = currentUser?.id||'SA/001';
  const inbox= DB.getInbox(uid);
  const msg  = inbox.find(m=>m.id===msgId);
  if (!msg) return;
  DB.markRead(uid, msgId);
  // Mark as read in UI
  const el = document.getElementById('msgitem-'+msgId);
  if (el) { el.classList.remove('unread'); el.style.background=''; }
  // Show in panel
  const panel = document.getElementById('msg-body-panel');
  if (!panel) return;
  panel.innerHTML = `
    <div style="padding:0;display:flex;flex-direction:column;height:100%;">
      <div style="padding:14px 16px;border-bottom:1px solid var(--border);">
        <div style="font-size:16px;font-weight:600;margin-bottom:4px;">${msg.preview||msg.body?.slice(0,60)||'Message'}</div>
        <div style="font-size:12px;color:var(--muted);">From: <strong>${msg.from}</strong> &nbsp;·&nbsp; ${msg.date||msg.time||'—'}</div>
      </div>
      <div style="padding:16px;flex:1;font-size:13px;line-height:1.7;color:var(--text);">${msg.body||msg.preview||'No content'}</div>
      <div style="padding:12px 16px;border-top:1px solid var(--border);display:flex;gap:8px;">
        <button class="btn btn-primary" onclick="replyToMessage('${msg.fromId||''}','${(msg.from||'').replace(/'/g,"\\'")}')">↩️ Reply</button>
        <button class="btn btn-sm" style="background:var(--red-lt);color:var(--red-dk);border:none;" onclick="deleteMessage('${msgId}')">Delete</button>
      </div>
    </div>`;
}

function deleteMessage(msgId) {
  const uid = currentUser?.id||'SA/001';
  const key = 'inbox_'+uid;
  const stored = ls.get(key, []).filter(m => m.id !== msgId);
  ls.set(key, stored);
  toast('Message deleted');
  loadView('s-msgs');
}

function switchMsgTab(tab) {
  const uid = currentUser?.id||'SA/001';
  ['inbox','sent'].forEach(t=>{
    const el=document.getElementById('tab-'+t);
    if(el){el.classList.toggle('btn-primary',t===tab);el.style.background=t===tab?'':'var(--bg)';}
  });
  const list = document.getElementById('msg-inbox-list');
  if (!list) return;
  if (tab==='sent') {
    const sent = ls.get('sent_'+uid, []);
    list.innerHTML = msgHTML(sent, 'openSentMessage') || '<p style="color:var(--muted);text-align:center;padding:20px;font-size:13px;">No sent messages</p>';
  } else {
    const inbox = DB.getInbox(uid);
    list.innerHTML = msgHTML(inbox, 'openMessage');
  }
}

function openSentMessage(msgId) {
  const uid  = currentUser?.id||'SA/001';
  const sent = ls.get('sent_'+uid, []);
  const msg  = sent.find(m=>m.id===msgId);
  if (!msg) return;
  const panel = document.getElementById('msg-body-panel');
  if (!panel) return;
  panel.innerHTML = `
    <div style="padding:0;display:flex;flex-direction:column;">
      <div style="padding:14px 16px;border-bottom:1px solid var(--border);">
        <div style="font-size:16px;font-weight:600;margin-bottom:4px;">${msg.subject||'Message'}</div>
        <div style="font-size:12px;color:var(--muted);">To: <strong>${msg.toName||msg.to||'—'}</strong> &nbsp;·&nbsp; ${msg.date||'—'}</div>
      </div>
      <div style="padding:16px;font-size:13px;line-height:1.7;">${msg.body||'No content'}</div>
    </div>`;
}

function showComposeModal() {
  const uid = currentUser?.id||'SA/001';
  // Build recipient list
  const recipients = currentRole==='student'
    ? [...DB.teachers.filter(t=>t.status==='Active').map(t=>({id:t.staffId||t.id,name:t.name,role:'Teacher ('+t.subject+')'})), {id:'admin',name:'Admin Office',role:'Admin'}]
    : currentRole==='teacher'
    ? [...DB.students.map(s=>({id:s.id,name:s.name,role:'Student ('+s.form+')'})), {id:'admin',name:'Admin Office',role:'Admin'}]
    : [...DB.teachers.filter(t=>t.status==='Active').map(t=>({id:t.staffId||t.id,name:t.name,role:'Teacher'})), ...DB.students.map(s=>({id:s.id,name:s.name,role:'Student ('+s.form+')'}))];
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:16px;"><div style="font-size:18px;font-weight:600;">✉️ New message</div></div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">To</label>
        <select class="fi" id="msg-to">
          <option value="">— Select recipient —</option>
          ${recipients.map(r=>`<option value="${r.id}">${r.name} — ${r.role}</option>`).join('')}
        </select>
      </div>
      <div><label class="fi-label">Subject</label><input class="fi" id="msg-subject" placeholder="Message subject"/></div>
      <div><label class="fi-label">Message</label><textarea class="fi" id="msg-body-text" rows="5" placeholder="Write your message..."></textarea></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="sendMessage()">Send ✉️</button>
      </div>
    </div>`;
}

function sendMessage() {
  const toId   = document.getElementById('msg-to')?.value;
  const subject= document.getElementById('msg-subject')?.value.trim();
  const body   = document.getElementById('msg-body-text')?.value.trim();
  if (!toId)   { toast('Select a recipient'); return; }
  if (!subject){ toast('Enter a subject');    return; }
  if (!body)   { toast('Write your message'); return; }
  const toUser = DB.users[toId];
  const toName = toUser?.name || toId;
  DB.saveMessage(toId, currentUser?.id||'SA/001', { subject, body, preview:body.slice(0,80), toName });
  addNotification({ type:'message', title:'Message sent to '+toName, body:subject, time:new Date().toLocaleString(), icon:'✉️' });
  toast('Message sent to '+toName+' ✓');
  closeModal();
  loadView('s-msgs');
}

function replyToMessage(toId, toName) {
  closeModal();
  showComposeModal();
  setTimeout(()=>{
    const sel = document.getElementById('msg-to');
    if (sel) sel.value = toId;
    const subj = document.getElementById('msg-subject');
    if (subj) subj.value = 'Re: your message';
  }, 100);
}

// ── LIBRARY — BORROW / RETURN ─────────────────────────────────────────
function borrowBook(bookId, bookTitle) {
  const sid = currentUser?.id||'SA/001';
  const student = DB.students.find(s=>s.id===sid);
  if (!student) { toast('Student not found'); return; }
  // Check if already borrowed this book
  const loans = DB.loans;
  if (loans.find(l=>l.bookId===bookId&&l.studentId===sid&&!l.returned)) {
    toast('You already have this book borrowed'); return;
  }
  // Check availability
  const books = DB.books;
  const book  = books.find(b=>b.id===bookId);
  if (!book || book.available <= 0) { toast('Book not available'); return; }
  // Create loan
  const today  = new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const due    = new Date(); due.setDate(due.getDate()+14);
  const dueStr = due.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  loans.unshift({ id:'LN/'+Date.now(), bookId, bookTitle, studentId:sid, studentName:student.name, borrowed:today, due:dueStr, returned:false });
  DB.loans = loans;
  book.available--;
  DB.books = books;
  toast(`📚 "${bookTitle}" borrowed! Due: ${dueStr}`);
  loadView('s-library');
}

function studentReturnBook(loanId) {
  const loans = DB.loans;
  const loan  = loans.find(l=>l.id===loanId);
  if (!loan) return;
  loan.returned = true;
  DB.loans = loans;
  const books = DB.books;
  const book  = books.find(b=>b.id===loan.bookId);
  if (book) { book.available = Math.min(book.copies, book.available+1); DB.books = books; }
  toast(`"${loan.bookTitle}" returned ✓ Thank you!`);
  loadView('s-library');
}

function adminBorrowBook(bookId, bookTitle) {
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:16px;"><div style="font-size:18px;font-weight:600;">📚 Issue book to student</div>
      <div style="font-size:13px;color:var(--muted);">${bookTitle}</div></div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">Student</label>
        <select class="fi" id="borrow-student">
          <option value="">— Select student —</option>
          ${DB.students.filter(s=>s.status!=='Transferred').map(s=>`<option value="${s.id}">${s.name} (${s.form})</option>`).join('')}
        </select>
      </div>
      <div><label class="fi-label">Due date (default: 14 days)</label>
        <input class="fi" type="date" id="borrow-due" value="${new Date(Date.now()+14*86400000).toISOString().split('T')[0]}"/>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="confirmAdminBorrow('${bookId}','${bookTitle.replace(/'/g,"\\'")}')">Issue book</button>
      </div>
    </div>`;
}

function confirmAdminBorrow(bookId, bookTitle) {
  const sid = document.getElementById('borrow-student')?.value;
  const due = document.getElementById('borrow-due')?.value;
  if (!sid) { toast('Select a student'); return; }
  const student = DB.students.find(s=>s.id===sid);
  const loans   = DB.loans;
  const books   = DB.books;
  const book    = books.find(b=>b.id===bookId);
  if (!book || book.available<=0) { toast('Book not available'); return; }
  const today   = new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const dueStr  = due ? new Date(due).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}) : today;
  loans.unshift({ id:'LN/'+Date.now(), bookId, bookTitle, studentId:sid, studentName:student?.name||sid, borrowed:today, due:dueStr, returned:false });
  DB.loans = loans;
  book.available--;
  DB.books = books;
  toast(`"${bookTitle}" issued to ${student?.name||sid} ✓`);
  closeModal();
  loadView('a-library');
}

// ── FEE RECORDING & RECEIPT ───────────────────────────────────────────
function recordFeePayment() {
  const sid    = document.getElementById('fee-student')?.value;
  const amount = parseInt(document.getElementById('fee-amount')?.value);
  const mode   = document.getElementById('fee-mode')?.value;
  const ref    = document.getElementById('fee-ref')?.value.trim();
  if (!sid)    { toast('Select a student'); return; }
  if (!amount) { toast('Enter payment amount'); return; }
  if (!ref)    { toast('Enter reference / receipt number'); return; }
  const student = DB.students.find(s=>s.id===sid);
  if (!student) return;
  const payment = { amount, mode, ref, studentId:sid, studentName:student.name, recordedBy:currentUser?.name||'Admin', status:'Paid' };
  DB.addStudentPayment(sid, payment);
  addNotification({ type:'fee', title:'Payment recorded', body:`KES ${amount.toLocaleString()} from ${student.name} via ${mode}`, time:new Date().toLocaleString(), icon:'💰' });
  toast(`Payment of KES ${amount.toLocaleString()} recorded for ${student.name} ✓`);
  printFeeReceipt(student, payment);
  loadView('a-fees');
}

function printFeeReceipt(student, payment) {
  const ref    = payment.ref || 'REC'+Date.now();
  const date   = new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  const time   = new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  const win    = window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Receipt — ${ref}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:Arial,sans-serif;padding:40px;max-width:500px;margin:0 auto;color:#1a1a1a;}
    .logo{display:flex;align-items:center;gap:14px;border-bottom:3px solid #185FA5;padding-bottom:14px;margin-bottom:20px;}
    .logo-icon{width:50px;height:50px;background:#185FA5;border-radius:8px;display:flex;align-items:center;justify-content:center;}
    .logo-icon svg{width:28px;height:28px;fill:white;}
    h1{font-size:18px;color:#185FA5;}h2{font-size:15px;color:#185FA5;margin:16px 0 10px;}
    .receipt-box{border:2px solid #185FA5;border-radius:8px;padding:20px;margin:16px 0;background:#F0F7FF;}
    .amount{font-size:32px;font-weight:700;color:#185FA5;text-align:center;padding:14px 0;}
    .row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee;font-size:13px;}
    .row:last-child{border:none;} .row label{color:#666;} .row span{font-weight:600;}
    .stamp{text-align:center;margin-top:20px;color:#185FA5;font-size:12px;border:2px dashed #185FA5;padding:10px;border-radius:50%;width:100px;height:100px;display:flex;align-items:center;justify-content:center;margin:20px auto;flex-direction:column;}
    .footer{text-align:center;font-size:11px;color:#999;margin-top:20px;border-top:1px solid #eee;padding-top:14px;}
    @media print{body{padding:20px;}@page{margin:8mm;}}
  </style></head><body>
  <div class="logo">
    <div class="logo-icon"><svg viewBox="0 0 24 24"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg></div>
    <div><h1>Sunrise Academy</h1><p style="font-size:11px;color:#666;">Nairobi, Kenya · sunrise.ac.ke</p></div>
  </div>
  <h2>🧾 Official Fee Receipt</h2>
  <div class="receipt-box">
    <div class="amount">KES ${payment.amount.toLocaleString()}</div>
    <div class="row"><label>Receipt No.</label><span>${ref}</span></div>
    <div class="row"><label>Student Name</label><span>${student.name}</span></div>
    <div class="row"><label>Admission No.</label><span>${student.id}</span></div>
    <div class="row"><label>Form / Class</label><span>${student.form}</span></div>
    <div class="row"><label>Payment Method</label><span>${payment.mode}</span></div>
    <div class="row"><label>Amount Paid</label><span>KES ${payment.amount.toLocaleString()}</span></div>
    <div class="row"><label>Date</label><span>${date} at ${time}</span></div>
    <div class="row"><label>Recorded by</label><span>${payment.recordedBy}</span></div>
    <div class="row"><label>Status</label><span style="color:green;">✓ PAID</span></div>
  </div>
  <div class="stamp">OFFICIAL<br/>STAMP</div>
  <div class="footer">This is an official receipt from Sunrise Academy.<br/>Keep this for your records. Thank you for your payment.</div>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

// ── ADMIN — CREATE STUDENT IDs ────────────────────────────────────────
function generateStudentId() {
  const students = DB.students;
  const nums     = students.map(s=>{const m=s.id.match(/\d+/);return m?parseInt(m[0]):0;});
  const next     = Math.max(0,...nums)+1;
  return 'SA/' + String(next).padStart(3,'0');
}

function addStudent() {
  const nameVal = document.getElementById('ns-name')?.value.trim();
  if (!nameVal) { toast('Student name is required'); return; }
  const formVal = (document.getElementById('ns-form')?.value||'Form 3B').replace('Form ','');
  const gender  = document.getElementById('ns-gender')?.value||'Male';
  const dob     = document.getElementById('ns-dob')?.value||'';
  const parent  = document.getElementById('ns-parent')?.value.trim()||'';
  const phone   = document.getElementById('ns-phone')?.value.trim()||'';
  const email   = document.getElementById('ns-email')?.value.trim()||'';
  const id      = generateStudentId();
  const initials= nameVal.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const idx     = DB.students.length + 1;
  const suffix  = String(idx).padStart(3,'0');
  const defaultPass = 'pass' + suffix;
  const newStudent = { id, name:nameVal, form:formVal, gpa:0, attend:0, status:'Active', dob, gender:gender==='Male'?'M':'F', parent, phone, email:email||id.replace('/','').toLowerCase()+'@sunrise.ac.ke', photo:'', initials };
  const students = DB.students; students.push(newStudent); DB.students = students;
  // Create login
  const users = DB.users;
  users[id] = { pass:defaultPass, role:'student', name:nameVal, initials, form:formVal, email:newStudent.email, phone, photo:'' };
  const pid = 'P/'+suffix;
  users[pid] = { pass:'parent'+suffix, role:'parent', name:parent||'Parent of '+nameVal, initials:'P'+nameVal[0], childId:id, email:email||'parent'+suffix+'@gmail.com', phone };
  DB.users = users;
  toast(`${nameVal} added ✓ ID: ${id} · Password: ${defaultPass}`);
  // Show credentials
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="text-align:center;padding:10px 0 20px;">
      <div style="font-size:32px;margin-bottom:12px;">🎉</div>
      <div style="font-size:18px;font-weight:600;margin-bottom:4px;">Student account created!</div>
      <div style="background:var(--green-lt);border-radius:var(--radius);padding:16px;margin:16px 0;text-align:left;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          ${[['Student Name',nameVal],['Admission No.',id],['Form',formVal],['Student Password',defaultPass],['Parent ID',pid],['Parent Password','parent'+suffix]].map(([l,v])=>`
            <div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div>
              <div style="font-size:14px;font-weight:600;font-family:monospace;">${v}</div></div>`).join('')}
        </div>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-bottom:16px;">⚠️ Share these credentials securely. The student can change their password after first login.</div>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button class="btn btn-primary" onclick="printStudentCredentials('${nameVal}','${id}','${formVal}','${defaultPass}','${pid}','parent${suffix}')">🖨️ Print credentials</button>
        <button class="btn" onclick="closeModal();loadView('a-students')">Close</button>
      </div>
    </div>`;
}

function printStudentCredentials(name, id, form, pass, pid, ppass) {
  const win = window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Credentials — ${name}</title>
  <style>body{font-family:Arial,sans-serif;padding:30px;max-width:420px;margin:0 auto;}
  h2{color:#185FA5;font-size:16px;border-bottom:2px solid #185FA5;padding-bottom:8px;}
  .box{border:1px solid #ddd;border-radius:8px;padding:16px;margin:12px 0;background:#F0F7FF;}
  .row{display:flex;justify-content:space-between;padding:6px 0;font-size:13px;border-bottom:1px solid #eee;}
  .row:last-child{border:none;}.row label{color:#666;}.row span{font-weight:700;font-family:monospace;}
  .warn{background:#FEF3C7;border:1px solid #F59E0B;border-radius:6px;padding:10px;font-size:11px;color:#92400E;margin-top:12px;}
  @media print{@page{margin:8mm;}}</style></head><body>
  <h2>🏫 Sunrise Academy — Student Login Credentials</h2>
  <div class="box">
    <div style="font-size:13px;font-weight:700;margin-bottom:8px;">Student Account</div>
    <div class="row"><label>Name</label><span>${name}</span></div>
    <div class="row"><label>Admission No. (Username)</label><span>${id}</span></div>
    <div class="row"><label>Form</label><span>${form}</span></div>
    <div class="row"><label>Password</label><span>${pass}</span></div>
    <div class="row"><label>Login URL</label><span>sunrise.ac.ke/portal</span></div>
  </div>
  <div class="box">
    <div style="font-size:13px;font-weight:700;margin-bottom:8px;">Parent Account</div>
    <div class="row"><label>Parent ID (Username)</label><span>${pid}</span></div>
    <div class="row"><label>Password</label><span>${ppass}</span></div>
  </div>
  <div class="warn">⚠️ Please change your password after first login. Keep this document safe and confidential.</div>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

// ── SIGN UP (New user self-registration) ──────────────────────────────
function doSignUp() {
  const name   = document.getElementById('su-name')?.value.trim();
  const email  = document.getElementById('su-email')?.value.trim();
  const phone  = document.getElementById('su-phone')?.value.trim();
  const role   = document.getElementById('su-role')?.value;
  const pass   = document.getElementById('su-pass')?.value;
  const pass2  = document.getElementById('su-pass2')?.value;
  const errEl  = document.getElementById('su-error');
  errEl.style.display='none';
  if (!name||!email||!pass){ errEl.textContent='Please fill in all required fields'; errEl.style.display='block'; return; }
  if (pass !== pass2) { errEl.textContent='Passwords do not match'; errEl.style.display='block'; return; }
  if (pass.length < 6) { errEl.textContent='Password must be at least 6 characters'; errEl.style.display='block'; return; }
  if (role==='student') { errEl.textContent='Student accounts are created by the Admin. Contact your school office.'; errEl.style.display='block'; return; }
  // Create parent account
  const users = DB.users;
  const existingEmail = Object.values(users).find(u=>u.email===email);
  if (existingEmail) { errEl.textContent='An account with this email already exists'; errEl.style.display='block'; return; }
  const pid = role==='parent' ? 'P/'+String(Object.keys(users).filter(k=>k.startsWith('P/')).length+1).padStart(3,'0') : 'staff'+String(Object.keys(users).filter(k=>k.startsWith('staff')).length+1).padStart(2,'0');
  users[pid] = { pass, role, name, initials:name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(), email, phone, photo:'', pendingVerification:true };
  DB.users = users;
  // Show success & switch to login
  document.getElementById('form-signup').style.display='none';
  document.getElementById('signup-success').style.display='block';
  document.getElementById('su-created-id').textContent = pid;
}

// ── REMEDIAL / SMART TIMETABLE ────────────────────────────────────────
function generateRemedialTimetable(studentId) {
  const s = DB.students.find(x=>x.id===studentId);
  if (!s) return null;
  const grades = generateGrades(studentId);
  const weak   = grades.filter(g=>g.pct<60).sort((a,b)=>a.pct-b.pct);
  if (!weak.length) return { message:'No remedial needed — student is performing well! 🎉', sessions:[] };
  const days = ['Mon','Tue','Wed','Thu','Fri'];
  const times = ['07:00–08:00 (Before school)','16:00–17:00 (After school)','Lunch break 13:00–14:00'];
  const sessions = weak.map((g,i)=>({
    subject: g.subject, score: g.pct, grade: g.grade,
    teacher: g.teacher,
    day: days[i % days.length],
    time: times[i % times.length],
    focus: g.pct<50 ? 'Foundational concepts & past papers' : 'Targeted practice & CAT revision',
    resources: ['KLB Textbook revision', 'KCSE Past papers 2019–2023', 'Teacher consultation'],
  }));
  return { studentId, name:s.name, form:s.form, sessions, weakSubjects:weak.length, generated:new Date().toLocaleString() };
}

views['s-remedial'] = () => {
  const s = DB.students.find(x=>x.id===currentUser?.id)||DB.students[0]||{};
  const plan = generateRemedialTimetable(s.id||'SA/001');
  if (!plan) return '<div class="page-header"><div class="page-title">Remedial timetable</div></div><p style="color:var(--muted);">Loading...</p>';
  return `<div class="page-header">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div><div class="page-title">🧑‍🎓 My Remedial Timetable</div>
        <div class="page-sub">AI-generated · Based on your current performance · ${s.form}</div></div>
      <button class="btn btn-primary" onclick="loadView('s-remedial')">🔄 Refresh</button>
    </div>
  </div>
  ${plan.sessions.length===0 ? `
    <div style="text-align:center;padding:40px;background:var(--green-lt);border-radius:var(--radius-lg);">
      <div style="font-size:40px;margin-bottom:12px;">🎉</div>
      <div style="font-size:18px;font-weight:600;color:var(--green-dk);">No remedial sessions needed!</div>
      <div style="font-size:13px;color:var(--muted);margin-top:6px;">You are performing well in all subjects. Keep it up!</div>
    </div>` : `
  <div class="card" style="margin-bottom:18px;background:var(--amber-lt);border-color:var(--amber);">
    <div style="display:flex;align-items:center;gap:10px;">
      <span style="font-size:22px;">⚠️</span>
      <div>
        <div style="font-size:13px;font-weight:600;color:var(--amber-dk);">You have ${plan.weakSubjects} subject${plan.weakSubjects!==1?'s':''} below 60% — remedial sessions recommended</div>
        <div style="font-size:12px;color:var(--amber-dk);">Attend all sessions with your subject teacher. This plan is updated automatically as your grades change.</div>
      </div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:16px;margin-bottom:20px;">
    ${plan.sessions.map(sess=>`<div class="card" style="border-left:4px solid ${sess.score<50?'var(--red)':'var(--amber)'};">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
        <div><div style="font-size:15px;font-weight:600;">${sess.subject}</div>
          <div style="font-size:11px;color:var(--muted);">Teacher: ${sess.teacher}</div></div>
        <span class="badge ${sess.score<50?'b-red':sess.score<60?'b-amber':'b-blue'}">${sess.score}% (${sess.grade})</span>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
        <span class="badge b-blue" style="font-size:11px;">📅 ${sess.day}</span>
        <span class="badge b-green" style="font-size:11px;">⏰ ${sess.time}</span>
        <span class="badge ${sess.score<50?'b-red':'b-amber'}" style="font-size:10px;">${sess.score<50?'🚨 Critical':'⚠️ Needs work'}</span>
      </div>
      <div style="font-size:12px;color:var(--blue-dk);margin-bottom:8px;">🎯 Focus: ${sess.focus}</div>
      <div style="font-size:11px;color:var(--hint);">📚 ${sess.resources.join(' · ')}</div>
    </div>`).join('')}
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">Weekly remedial schedule</div></div>
    <div style="overflow-x:auto;"><table>
      <tr><th>Day</th><th>Subject</th><th>Time</th><th>Teacher</th><th>Current Score</th><th>Focus area</th></tr>
      ${plan.sessions.map(sess=>`<tr>
        <td style="font-weight:500;">${sess.day}</td>
        <td>${sess.subject}</td>
        <td style="font-size:12px;">${sess.time}</td>
        <td style="font-size:12px;color:var(--muted);">${sess.teacher}</td>
        <td><span class="badge ${sess.score<50?'b-red':'b-amber'}">${sess.score}%</span></td>
        <td style="font-size:11px;color:var(--muted);">${sess.focus}</td>
      </tr>`).join('')}
    </table></div>
  </div>`}`;
};

views['a-remedial'] = () => {
  const warnings = AI.getSchoolWarnings().filter(w=>w.level!=='Low');
  return `<div class="page-header"><div class="page-title">🧑‍🎓 Remedial Timetables</div><div class="page-sub">AI-generated for students below 60% · ${warnings.length} students need remedial</div></div>
  ${warnings.map(w=>{
    const plan = generateRemedialTimetable(w.studentId);
    return`<div class="card" style="margin-bottom:14px;">
      <div class="card-hdr">
        <div><div style="font-size:14px;font-weight:600;">${w.name} — Form ${w.form}</div>
          <div style="font-size:11px;color:var(--muted);">${plan?.sessions?.length||0} remedial sessions · Risk: ${w.level}</div></div>
        <span class="badge ${w.level==='High'?'b-red':'b-amber'}">${w.riskScore}% risk</span>
      </div>
      ${plan?.sessions?.slice(0,3).map(sess=>`<div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:0.5px solid var(--border);font-size:12px;">
        <span class="badge ${sess.score<50?'b-red':'b-amber'}" style="min-width:40px;text-align:center;">${sess.score}%</span>
        <div style="font-weight:500;">${sess.subject}</div>
        <div style="color:var(--hint);">${sess.day} · ${sess.time}</div>
        <div style="color:var(--muted);margin-left:auto;">${sess.teacher}</div>
      </div>`).join('')||'<p style="color:var(--green-dk);font-size:12px;padding:6px 0;">✓ All subjects above 60%</p>'}
    </div>`;}).join('')||'<div style="text-align:center;padding:40px;"><div style="font-size:32px;margin-bottom:10px;">🎉</div><div style="font-size:16px;font-weight:500;">No students need remedial sessions</div></div>'}`;
};

// ── OTP BRIDGE (new HTML uses otp0-5, legacy uses otp-0 to otp-5) ────
function verify2FALogin() {
  // Try both formats
  const codeNew  = [0,1,2,3,4,5].map(i=>document.getElementById('otp'+i)?.value||'').join('');
  const codeLeg  = [0,1,2,3,4,5].map(i=>document.getElementById('otp-'+i)?.value||'').join('');
  const code     = codeNew.length===6 ? codeNew : codeLeg;
  const errEl    = document.getElementById('otp-error'); if(errEl) errEl.style.display='none';
  if(code.length<6){if(errEl){errEl.textContent='Please enter all 6 digits.';errEl.style.display='block';}return;}
  const pending  = _pendingLoginUser || window._pendingUser;
  const result   = Security.verifyOTP(pending?.id||'',code);
  if(result.success){
    completeLogin(pending, false);
    _pendingLoginUser = null; window._pendingUser = null;
  } else {
    if(errEl){errEl.textContent=result.error;errEl.style.display='block';}
    // Clear inputs
    [0,1,2,3,4,5].forEach(i=>{ ['otp'+i,'otp-'+i].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';}) });
    document.getElementById('otp0')?.focus()||document.getElementById('otp-0')?.focus();
  }
}

function showSignUp() { // alias for HTML onclick
  _hideAllForms(); document.getElementById('form-signup').style.display='block';
  document.getElementById('signup-success').style.display='none';
}

// selectRole now supports role-pill-new class too
const _origSelectRole = selectRole;
selectRole = function(r, el) {
  document.querySelectorAll('.role-pill-new,.login-role-tab').forEach(p=>p.classList.remove('active'));
  el.classList.add('active');
  const labels={student:'Student ID',parent:'Parent ID',teacher:'Staff ID',admin:'Username'};
  const hints ={student:'e.g. SA/001',parent:'e.g. P/001',teacher:'e.g. staff01',admin:'admin'};
  const lbl=document.getElementById('login-id-label'); if(lbl) lbl.textContent=labels[r]||'ID';
  const inp=document.getElementById('login-user'); if(inp) inp.placeholder=hints[r]||'Enter ID';
};

// ══════════════════════════════════════════════════════════════════════
//  MISSING FEATURES — Messaging, Grade Entry, Library, Fees, Admin IDs
// ══════════════════════════════════════════════════════════════════════

// ── REAL MESSAGING SYSTEM ─────────────────────────────────────────────
function openMessage(msgId) {
  const uid = currentUser?.id||'SA/001';
  const inbox = DB.getInbox(uid);
  const m = inbox.find(x=>x.id===msgId);
  if (!m) return;
  DB.markRead(uid, msgId);
  const panel = document.getElementById('msg-body-panel');
  if (!panel) return;
  panel.innerHTML = `
    <div style="padding:0;width:100%;">
      <div style="border-bottom:1px solid var(--border);padding:14px 16px;margin-bottom:0;">
        <div style="font-size:16px;font-weight:600;margin-bottom:4px;">${m.subject||m.preview?.slice(0,50)||'Message'}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;align-items:center;gap:8px;">
            <div style="width:28px;height:28px;border-radius:50%;background:var(--blue-lt);color:var(--blue-dk);font-size:10px;font-weight:600;display:flex;align-items:center;justify-content:center;">${m.init||'?'}</div>
            <div><div style="font-size:13px;font-weight:500;">${m.from||'—'}</div><div style="font-size:11px;color:var(--hint);">To: You · ${m.date||''}</div></div>
          </div>
        </div>
      </div>
      <div style="padding:16px;font-size:14px;line-height:1.7;color:var(--text);">${m.body||m.preview||'—'}</div>
      <div style="border-top:1px solid var(--border);padding:12px 16px;">
        <div style="font-size:12px;font-weight:600;margin-bottom:8px;color:var(--muted);">Reply</div>
        <textarea class="fi" id="reply-body" rows="3" placeholder="Write your reply..." style="margin-bottom:8px;"></textarea>
        <button class="btn btn-primary btn-sm" onclick="sendReply('${m.fromId||m.from}','${m.from}','${m.subject||'Re: message'}')">Send reply</button>
      </div>
    </div>`;
  // Mark visually as read
  const item = document.getElementById('msgitem-'+msgId);
  if (item) { item.classList.remove('unread'); item.querySelector('.msg-name').style.fontWeight='400'; }
}

function switchMsgTab(tab) {
  const uid = currentUser?.id||'SA/001';
  const btn_in = document.getElementById('tab-inbox'), btn_sent = document.getElementById('tab-sent');
  if (btn_in) { btn_in.classList.toggle('btn-primary', tab==='inbox'); btn_in.style.background=tab==='inbox'?'':'var(--bg)'; }
  if (btn_sent) { btn_sent.classList.toggle('btn-primary', tab==='sent'); btn_sent.style.background=tab==='sent'?'':'var(--bg)'; }
  const list = document.getElementById('msg-inbox-list');
  if (!list) return;
  if (tab==='inbox') {
    list.innerHTML = msgHTML(DB.getInbox(uid), 'openMessage');
  } else {
    const sent = ls.get('sent_'+uid, []);
    list.innerHTML = msgHTML(sent, 'openMessage') || '<p style="color:var(--muted);text-align:center;padding:20px;font-size:13px;">No sent messages</p>';
  }
}

function showComposeModal() {
  const recipients = currentRole==='student'
    ? [...DB.teachers.filter(t=>t.status==='Active').map(t=>({id:t.staffId||t.id,name:t.name,role:'teacher'})), {id:'admin',name:'Admin Office',role:'admin'}]
    : currentRole==='teacher'
    ? [...DB.students.slice(0,20).map(s=>({id:s.id,name:s.name,role:'student'})), {id:'admin',name:'Admin Office',role:'admin'}]
    : [...DB.teachers.slice(0,10).map(t=>({id:t.staffId||t.id,name:t.name,role:'teacher'})), ...DB.students.slice(0,10).map(s=>({id:s.id,name:s.name,role:'student'}))];
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="font-size:18px;font-weight:600;margin-bottom:16px;">✉️ Compose message</div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">To</label>
        <select class="fi" id="compose-to">
          ${recipients.map(r=>`<option value="${r.id}">${r.name} (${r.role})</option>`).join('')}
        </select>
      </div>
      <div><label class="fi-label">Subject</label><input class="fi" id="compose-subject" placeholder="Message subject"/></div>
      <div><label class="fi-label">Message</label><textarea class="fi" id="compose-body" rows="6" placeholder="Write your message here..."></textarea></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="sendMessage()">✉️ Send message</button>
      </div>
    </div>`;
}

function sendMessage() {
  const toId    = document.getElementById('compose-to')?.value;
  const subject = document.getElementById('compose-subject')?.value.trim();
  const body    = document.getElementById('compose-body')?.value.trim();
  if (!toId||!body) { toast('Please fill in recipient and message'); return; }
  DB.saveMessage(toId, currentUser?.id||'system', { subject:subject||'Message from '+currentUser?.name, body, preview:body.slice(0,80) });
  addNotification({ type:'message', title:'Message from '+currentUser?.name, body:(subject||'New message')+': '+body.slice(0,60), time:new Date().toLocaleString(), icon:'✉️' });
  toast('Message sent to '+document.getElementById('compose-to')?.options[document.getElementById('compose-to')?.selectedIndex]?.text+' ✓');
  closeModal();
}

function sendReply(toId, toName, subject) {
  const body=document.getElementById('reply-body')?.value.trim();
  if (!body) { toast('Please write a reply'); return; }
  DB.saveMessage(toId, currentUser?.id||'system', { subject:'Re: '+subject, body, preview:body.slice(0,80) });
  toast('Reply sent to '+toName+' ✓');
  document.getElementById('reply-body').value='';
}

// ── TEACHER GRADE ENTRY ───────────────────────────────────────────────
function buildGradeEntry(classId, subject) {
  const students=DB.students.filter(s=>s.form===classId&&s.status!=='Transferred');
  if (!students.length) return '<p style="color:var(--muted);padding:20px;text-align:center;">No students in this class</p>';
  return `<div class="card">
    <div class="card-hdr"><div class="card-title">Form ${classId} — ${subject}</div><span class="badge b-blue">${students.length} students</span></div>
    <div style="overflow-x:auto;">
      <table style="font-size:13px;">
        <tr><th>Student</th><th>CAT 1 /30</th><th>CAT 2 /30</th><th>CAT 3 /30</th><th>Exam /40</th><th>Total %</th><th>Grade</th><th>Remarks</th></tr>
        ${students.map(s=>{
          const existing=generateGrades(s.id).find(g=>g.subject===subject)||{cat1:'',cat2:'',cat3:'',exam:'',remarks:''};
          return`<tr>
            <td style="font-weight:500;white-space:nowrap;">${s.name}</td>
            <td><input class="fi gentry" id="g-${s.id}-c1" type="number" min="0" max="30" value="${existing.cat1||''}" placeholder="—" style="width:60px;padding:4px 6px;font-size:12px;" oninput="calcGrade('${s.id}')"/></td>
            <td><input class="fi gentry" id="g-${s.id}-c2" type="number" min="0" max="30" value="${existing.cat2||''}" placeholder="—" style="width:60px;padding:4px 6px;font-size:12px;" oninput="calcGrade('${s.id}')"/></td>
            <td><input class="fi gentry" id="g-${s.id}-c3" type="number" min="0" max="30" value="${existing.cat3||''}" placeholder="—" style="width:60px;padding:4px 6px;font-size:12px;" oninput="calcGrade('${s.id}')"/></td>
            <td><input class="fi gentry" id="g-${s.id}-ex" type="number" min="0" max="40" value="${existing.exam||''}" placeholder="—" style="width:60px;padding:4px 6px;font-size:12px;" oninput="calcGrade('${s.id}')"/></td>
            <td id="g-${s.id}-tot" style="font-weight:600;color:var(--blue-dk);">${existing.pct||'—'}</td>
            <td id="g-${s.id}-gr"><span class="badge ${gc(existing.grade||'—')}">${existing.grade||'—'}</span></td>
            <td><input class="fi" id="g-${s.id}-rem" value="${existing.remarks||''}" placeholder="Teacher remarks..." style="width:160px;font-size:11px;padding:4px 6px;"/></td>
          </tr>`;}).join('')}
      </table>
    </div>
    <div style="display:flex;gap:8px;margin-top:14px;">
      <button class="btn btn-primary" onclick="saveAllGrades('${classId}','${subject}')">💾 Save all grades</button>
      <button class="btn" onclick="downloadAllGradesCSV('${subject}')">📥 Export CSV</button>
    </div>
  </div>`;
}

function calcGrade(studentId) {
  const c1=parseInt(document.getElementById('g-'+studentId+'-c1')?.value)||0;
  const c2=parseInt(document.getElementById('g-'+studentId+'-c2')?.value)||0;
  const c3=parseInt(document.getElementById('g-'+studentId+'-c3')?.value)||0;
  const ex=parseInt(document.getElementById('g-'+studentId+'-ex')?.value)||0;
  const tot=c1+c2+c3+ex;
  const pct=Math.round(tot*100/130);
  const g=pct>=80?'A':pct>=75?'A-':pct>=70?'B+':pct>=65?'B':pct>=60?'B-':pct>=55?'C+':pct>=50?'C':pct>=45?'C-':'D+';
  const totEl=document.getElementById('g-'+studentId+'-tot'); if(totEl) totEl.textContent=pct+'%';
  const grEl=document.getElementById('g-'+studentId+'-gr'); if(grEl) grEl.innerHTML=`<span class="badge ${gc(g)}">${g}</span>`;
}

function switchGradeClass(classId, subject) {
  document.querySelectorAll('.grade-tab').forEach(t=>{t.classList.remove('btn-primary');t.style.background='var(--bg)';});
  const el=document.getElementById('gtab-'+classId); if(el){el.classList.add('btn-primary');el.style.background='';}
  const area=document.getElementById('grade-class-content'); if(area) area.innerHTML=buildGradeEntry(classId,subject);
}

function saveAllGrades(classId, subject) {
  const students=DB.students.filter(s=>s.form===classId&&s.status!=='Transferred');
  let saved=0;
  students.forEach(s=>{
    const c1=parseInt(document.getElementById('g-'+s.id+'-c1')?.value)||0;
    const c2=parseInt(document.getElementById('g-'+s.id+'-c2')?.value)||0;
    const c3=parseInt(document.getElementById('g-'+s.id+'-c3')?.value)||0;
    const ex=parseInt(document.getElementById('g-'+s.id+'-ex')?.value)||0;
    const rem=document.getElementById('g-'+s.id+'-rem')?.value||'';
    if(c1||c2||c3||ex){
      const tot=c1+c2+c3+ex; const pct=Math.round(tot*100/130);
      const g=pct>=80?'A':pct>=75?'A-':pct>=70?'B+':pct>=65?'B':pct>=60?'B-':pct>=55?'C+':pct>=50?'C':pct>=45?'C-':'D+';
      const color=subjectColor(subject)||'#185FA5';
      const teacher=currentUser?.name||'—';
      // Load existing grades and update the subject
      const existing=ls.get('grades_'+s.id,null)||generateGrades(s.id);
      const idx=existing.findIndex(x=>x.subject===subject);
      const entry={subject,grade:g,pct,color,cat1:c1,cat2:c2,cat3:c3,exam:ex,teacher,remarks:rem||pct>=80?'Excellent work.':pct>=70?'Good performance.':pct>=60?'Satisfactory.':'Needs improvement.'};
      if(idx>=0) existing[idx]=entry; else existing.push(entry);
      ls.set('grades_'+s.id, existing);
      // Update student GPA
      const allGrades=existing; const meanPct=allGrades.reduce((a,x)=>a+x.pct,0)/allGrades.length;
      const ss=DB.students; const st=ss.find(x=>x.id===s.id); if(st){st.gpa=parseFloat((meanPct/20).toFixed(1));DB.students=ss;}
      saved++;
    }
  });
  toast('Grades saved for '+saved+' students in Form '+classId+' — '+subject+' ✓');
}

function downloadAllGradesCSV(subject) {
  const students=DB.students.filter(s=>s.status!=='Transferred');
  const rows=[['ID','Name','Form','CAT1','CAT2','CAT3','Exam','Total%','Grade','Remarks']];
  students.forEach(s=>{const g=generateGrades(s.id).find(x=>x.subject===subject);if(g)rows.push([s.id,s.name,s.form,g.cat1,g.cat2,g.cat3,g.exam,g.pct,g.grade,g.remarks]);});
  Analytics.exportStudentsCSV&&Analytics._downloadCSV(rows,'grades_'+subject.replace(/\s/g,'_'));
  toast('Grades exported ✓');
}

// ── LIBRARY BORROWING ─────────────────────────────────────────────────
function borrowBook(bookId, bookTitle) {
  const sid=currentUser?.id||'SA/001';
  const myLoans=DB.loans.filter(l=>l.studentId===sid&&!l.returned);
  if(myLoans.length>=3){toast('You already have 3 books borrowed. Return one first.');return;}
  const books=DB.books; const book=books.find(b=>b.id===bookId);
  if(!book||book.available<=0){toast('Book not available');return;}
  const dueDate=new Date(); dueDate.setDate(dueDate.getDate()+14);
  const loan={id:'LN/'+Date.now(),bookId,bookTitle,studentId:sid,studentName:currentUser?.name||'Student',borrowed:new Date().toLocaleDateString('en-GB'),due:dueDate.toLocaleDateString('en-GB'),returned:false};
  const loans=DB.loans; loans.unshift(loan); DB.loans=loans;
  book.available=Math.max(0,book.available-1); DB.books=books;
  addNotification({type:'library',title:'Book borrowed: '+bookTitle,body:'Due: '+loan.due+'. Return on time to avoid fines.',time:new Date().toLocaleString(),icon:'📚'});
  toast('📚 "'+bookTitle+'" borrowed! Due: '+loan.due+' ✓');
  loadView('s-library');
}

function studentReturnBook(loanId) {
  const loans=DB.loans; const loan=loans.find(l=>l.id===loanId);
  if(!loan)return;
  loan.returned=true; DB.loans=loans;
  const books=DB.books; const book=books.find(b=>b.id===loan.bookId);
  if(book){book.available=Math.min(book.copies,book.available+1);DB.books=books;}
  toast('Book returned successfully ✓');
  loadView('s-library');
}

function adminBorrowBook(bookId, bookTitle) {
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:16px;"><div style="font-size:18px;font-weight:600;">📚 Issue book to student</div>
      <div style="font-size:13px;color:var(--muted);">${bookTitle}</div></div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><label class="fi-label">Select student</label>
        <select class="fi" id="borrow-student">
          ${DB.students.filter(s=>s.status!=='Transferred').map(s=>`<option value="${s.id}">${s.name} (${s.form})</option>`).join('')}
        </select>
      </div>
      <div><label class="fi-label">Due date (days from today)</label>
        <select class="fi" id="borrow-days"><option value="7">7 days</option><option value="14" selected>14 days</option><option value="21">21 days</option><option value="30">30 days</option></select>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="confirmAdminBorrow('${bookId}','${bookTitle.replace(/'/g,"\\'")}')">Issue book</button>
      </div>
    </div>`;
}

function confirmAdminBorrow(bookId, bookTitle) {
  const sid=document.getElementById('borrow-student')?.value;
  const days=parseInt(document.getElementById('borrow-days')?.value)||14;
  const student=DB.students.find(s=>s.id===sid); if(!student){toast('Student not found');return;}
  const due=new Date(); due.setDate(due.getDate()+days);
  const loan={id:'LN/'+Date.now(),bookId,bookTitle,studentId:sid,studentName:student.name,borrowed:new Date().toLocaleDateString('en-GB'),due:due.toLocaleDateString('en-GB'),returned:false};
  const loans=DB.loans; loans.unshift(loan); DB.loans=loans;
  const books=DB.books; const book=books.find(b=>b.id===bookId);
  if(book&&book.available>0){book.available--;DB.books=books;}
  toast('Book issued to '+student.name+'. Due: '+loan.due+' ✓');
  closeModal(); loadView('a-library');
}

// ── FEE RECEIPT GENERATION ────────────────────────────────────────────
function recordFeePayment() {
  const sid=document.getElementById('fee-student')?.value;
  const amount=parseInt(document.getElementById('fee-amount')?.value)||0;
  const mode=document.getElementById('fee-mode')?.value||'Cash';
  const ref=document.getElementById('fee-ref')?.value.trim()||'CASH'+Date.now();
  if(!sid){toast('Please select a student');return;}
  if(!amount||amount<=0){toast('Please enter a valid amount');return;}
  const student=DB.students.find(s=>s.id===sid); if(!student){toast('Student not found');return;}
  DB.addStudentPayment(sid,{amount,mode,ref,studentName:student.name,method:mode});
  addNotification({type:'fee',title:'Fee payment recorded: '+student.name,body:'KES '+amount.toLocaleString()+' via '+mode+'. Ref: '+ref,time:new Date().toLocaleString(),icon:'💰'});
  toast('Payment of KES '+amount.toLocaleString()+' recorded for '+student.name+' ✓');
  printFeeReceipt(sid,amount,mode,ref);
  const logEl=document.getElementById('admin-pay-log'); if(logEl) logEl.innerHTML=paymentLogHTML();
}

function printFeeReceipt(studentId, amount, mode, ref) {
  const s=DB.students.find(x=>x.id===studentId)||{name:'Student',form:'—'};
  const win=window.open('','_blank','width=500,height=700');
  win.document.write(`<!DOCTYPE html><html><head><title>Fee Receipt</title>
  <style>*{box-sizing:border-box;margin:0;padding:0;}body{font-family:Arial,sans-serif;padding:32px;color:#1a1a1a;max-width:420px;margin:0 auto;}
    .hdr{text-align:center;border-bottom:2px solid #185FA5;padding-bottom:14px;margin-bottom:20px;}
    .logo{width:48px;height:48px;background:#185FA5;border-radius:8px;display:flex;align-items:center;justify-content:center;margin:0 auto 8px;}
    .logo svg{width:28px;height:28px;fill:white;}
    h1{font-size:18px;color:#185FA5;margin-bottom:2px;}
    .subtitle{font-size:12px;color:#666;}
    .receipt-no{text-align:center;background:#f0f4f8;border-radius:8px;padding:10px;margin-bottom:20px;font-size:13px;}
    .receipt-no strong{font-size:16px;display:block;color:#185FA5;}
    table{width:100%;border-collapse:collapse;margin-bottom:20px;}
    td{padding:8px 10px;border-bottom:1px solid #eee;font-size:13px;}
    td:first-child{color:#666;width:140px;}td:last-child{font-weight:500;}
    .amount-box{background:#d1fae5;border-radius:8px;padding:14px;text-align:center;margin-bottom:20px;}
    .amount-box .lbl{font-size:11px;color:#065f46;text-transform:uppercase;letter-spacing:.05em;}
    .amount-box .val{font-size:28px;font-weight:700;color:#065f46;}
    .footer{text-align:center;font-size:11px;color:#999;border-top:1px solid #eee;padding-top:12px;margin-top:10px;}
    .stamp{border:1.5px dashed #ccc;border-radius:50%;width:80px;height:80px;margin:12px auto;display:flex;align-items:center;justify-content:center;font-size:10px;color:#ccc;}
    @media print{@page{margin:6mm;}body{padding:14px;}}
  </style></head><body>
  <div class="hdr">
    <div class="logo"><svg viewBox="0 0 24 24"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg></div>
    <h1>Sunrise Academy</h1>
    <div class="subtitle">Fee Payment Receipt · Nairobi, Kenya</div>
  </div>
  <div class="receipt-no">Receipt No.<strong>${ref}</strong></div>
  <table>
    <tr><td>Student name</td><td>${s.name}</td></tr>
    <tr><td>Admission No.</td><td>${studentId}</td></tr>
    <tr><td>Form / Class</td><td>${s.form}</td></tr>
    <tr><td>Payment method</td><td>${mode}</td></tr>
    <tr><td>Reference</td><td>${ref}</td></tr>
    <tr><td>Date & time</td><td>${new Date().toLocaleString()}</td></tr>
    <tr><td>Term</td><td>Term 2, 2026</td></tr>
    <tr><td>Received by</td><td>${currentUser?.name||'Bursar'}</td></tr>
  </table>
  <div class="amount-box">
    <div class="lbl">Amount paid</div>
    <div class="val">KES ${amount.toLocaleString()}</div>
  </div>
  <div class="stamp">SCHOOL STAMP</div>
  <div class="footer">This is an official receipt from Sunrise Academy.<br/>Keep this for your records.<br/>Generated: ${new Date().toLocaleString()}</div>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

// ── ADMIN: CREATE STUDENT IDs ─────────────────────────────────────────
// This is exposed in the admin students view — generate credentials PDF for a class
function generateClassCredentials(classId) {
  const students=DB.students.filter(s=>s.form===classId&&s.status!=='Transferred');
  if(!students.length){toast('No students in Form '+classId);return;}
  const win=window.open('','_blank');
  const rows=students.map((s,i)=>{
    const idx=DB.students.indexOf(s)+1;
    const suffix=String(idx).padStart(3,'0');
    const pass=ls.get('users',{})[s.id]?.pass||'pass'+suffix;
    return`<tr><td>${i+1}</td><td style="font-weight:500;">${s.name}</td><td>${s.id}</td><td>${pass}</td><td>P/${suffix}</td><td>parent${suffix}</td></tr>`;
  }).join('');
  win.document.write(`<!DOCTYPE html><html><head><title>Form ${classId} Login Credentials</title>
  <style>*{box-sizing:border-box;margin:0;padding:0;}body{font-family:Arial,sans-serif;padding:24px;color:#1a1a1a;}
    h2{color:#185FA5;margin-bottom:4px;}p{color:#666;font-size:12px;margin-bottom:16px;}
    table{width:100%;border-collapse:collapse;font-size:12px;}
    th{background:#185FA5;color:white;padding:8px;text-align:left;}
    td{padding:7px 8px;border-bottom:1px solid #eee;}tr:nth-child(even) td{background:#f8fafc;}
    .footer{margin-top:16px;font-size:11px;color:#999;border-top:1px solid #eee;padding-top:10px;}
    @media print{@page{margin:8mm;size:A4 landscape;}}</style></head><body>
  <h2>Sunrise Academy — Form ${classId} Login Credentials</h2>
  <p>⚠️ CONFIDENTIAL — Distribute individually. Each student's password is personal. Print date: ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</p>
  <table><tr><th>#</th><th>Student Name</th><th>Student ID (Login)</th><th>Password</th><th>Parent ID</th><th>Parent Password</th></tr>
    ${rows}
  </table>
  <div class="footer">Generated by Sunrise Academy Portal · Admin: ${currentUser?.name||'Admin'} · ${new Date().toLocaleString()}</div>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

function generateAllCredentials() {
  const classes=['1A','1B','2A','2B','3A','3B','4A','4C'];
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="font-size:18px;font-weight:600;margin-bottom:14px;">🪪 Generate student ID cards / credentials</div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px;">
      ${classes.map(cls=>`<button class="btn" style="padding:14px;font-size:14px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;" onclick="closeModal();generateClassCredentials('${cls}')">
        <span style="font-weight:600;">Form ${cls}</span>
        <span style="font-size:11px;color:var(--muted);">${DB.students.filter(s=>s.form===cls).length} students</span>
      </button>`).join('')}
    </div>
    <button class="btn btn-primary" onclick="closeModal();generateAllClassesCredentials()">📥 Print all classes (${DB.students.length} students)</button>`;
}

function generateAllClassesCredentials() {
  const win=window.open('','_blank');
  const allStudents=DB.students.filter(s=>s.status!=='Transferred');
  const rows=allStudents.map((s,i)=>{
    const idx=DB.students.indexOf(s)+1;
    const suffix=String(idx).padStart(3,'0');
    const pass=ls.get('users',{})[s.id]?.pass||'pass'+suffix;
    return`<tr><td>${i+1}</td><td>${s.form}</td><td style="font-weight:500;">${s.name}</td><td>${s.id}</td><td>${pass}</td></tr>`;
  }).join('');
  win.document.write(`<!DOCTYPE html><html><head><title>All Student Credentials</title>
  <style>*{box-sizing:border-box;margin:0;padding:0;}body{font-family:Arial,sans-serif;padding:24px;color:#1a1a1a;}
    h2{color:#185FA5;margin-bottom:4px;}p{color:#666;font-size:12px;margin-bottom:16px;}
    table{width:100%;border-collapse:collapse;font-size:12px;}
    th{background:#185FA5;color:white;padding:7px 8px;text-align:left;}
    td{padding:6px 8px;border-bottom:1px solid #eee;}tr:nth-child(even) td{background:#f8fafc;}
    @media print{@page{margin:8mm;}}</style></head><body>
  <h2>Sunrise Academy — All Student Login Credentials (${allStudents.length} students)</h2>
  <p>⚠️ CONFIDENTIAL — Distribute individually. Print date: ${new Date().toLocaleDateString('en-GB')}</p>
  <table><tr><th>#</th><th>Form</th><th>Student Name</th><th>Student ID (Login)</th><th>Password</th></tr>${rows}</table>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

// ── REMEDIAL SMART TIMETABLE ──────────────────────────────────────────
// Students below 50% in 2+ subjects get a remedial timetable
function generateRemedialTimetable(studentId) {
  const s=DB.students.find(x=>x.id===studentId); if(!s) return;
  const grades=generateGrades(studentId);
  const weak=grades.filter(g=>g.pct<60).sort((a,b)=>a.pct-b.pct);
  if(!weak.length){toast(s.name+' has no subjects below 60% — no remedial classes needed ✓');return;}
  const days=['Mon','Tue','Wed','Thu','Fri'];
  const slots=['06:30–07:30 AM (Before school)','16:00–17:00 (After school)','Sat 08:00–10:00','Sat 10:30–12:30'];
  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:14px;">
      <div style="font-size:18px;font-weight:600;">🎯 Remedial timetable — ${s.name}</div>
      <div style="font-size:12px;color:var(--muted);">Form ${s.form} · ${weak.length} subjects need attention</div>
    </div>
    <div style="background:var(--amber-lt);border-radius:8px;padding:10px 14px;margin-bottom:16px;font-size:12px;color:var(--amber-dk);">
      ⚠️ This student is below 60% in ${weak.length} subject${weak.length!==1?'s':''}. Remedial classes are recommended.
    </div>
    <table style="font-size:13px;margin-bottom:16px;">
      <tr><th>Subject</th><th>Current score</th><th>Teacher</th><th>Suggested slot</th><th>Room</th></tr>
      ${weak.map((g,i)=>`<tr>
        <td style="font-weight:500;">${g.subject}</td>
        <td><span class="badge ${g.pct<50?'b-red':'b-amber'}">${g.pct}%</span></td>
        <td style="font-size:12px;color:var(--muted);">${g.teacher}</td>
        <td style="font-size:12px;">${slots[i%slots.length]}</td>
        <td style="font-size:12px;color:var(--hint);">Room R0${i+1}</td>
      </tr>`).join('')}
    </table>
    <div style="background:var(--green-lt);border-radius:8px;padding:10px 14px;margin-bottom:14px;font-size:12px;color:var(--green-dk);">
      ✅ AI recommendation: Focus on ${weak[0].subject} first (lowest score: ${weak[0].pct}%). Schedule 3× per week remedial sessions.
    </div>
    <div style="display:flex;gap:8px;">
      <button class="btn btn-primary" onclick="printRemedialTimetable('${studentId}')">🖨️ Print remedial schedule</button>
      <button class="btn" onclick="closeModal()">Close</button>
    </div>`;
}

function printRemedialTimetable(studentId) {
  const s=DB.students.find(x=>x.id===studentId)||{name:'Student',form:'—'};
  const grades=generateGrades(studentId);
  const weak=grades.filter(g=>g.pct<60).sort((a,b)=>a.pct-b.pct);
  const slots=['Mon/Wed 06:30–07:30 AM','Tue/Thu 16:00–17:00','Sat 08:00–10:00','Sat 10:30–12:30'];
  const win=window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Remedial Timetable</title>
  <style>*{box-sizing:border-box;margin:0;padding:0;}body{font-family:Arial,sans-serif;padding:28px;color:#1a1a1a;max-width:600px;margin:0 auto;}
    h2{color:#185FA5;margin-bottom:4px;}p{color:#666;font-size:12px;margin-bottom:16px;}
    table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;}
    th{background:#185FA5;color:white;padding:8px;text-align:left;}
    td{padding:8px;border-bottom:1px solid #eee;}
    .alert{background:#fef3c7;border-radius:8px;padding:10px 14px;margin-bottom:14px;font-size:12px;color:#92400e;}
    .tip{background:#d1fae5;border-radius:8px;padding:10px 14px;font-size:12px;color:#065f46;}
    @media print{@page{margin:8mm;}}</style></head><body>
  <h2>Sunrise Academy — Remedial Class Schedule</h2>
  <p>Student: <strong>${s.name}</strong> · Form ${s.form} · ${new Date().toLocaleDateString('en-GB')}</p>
  <div class="alert">⚠️ This student requires remedial support in ${weak.length} subject${weak.length!==1?'s':''}.</div>
  <table><tr><th>Subject</th><th>Current Score</th><th>Teacher</th><th>Schedule</th><th>Room</th></tr>
    ${weak.map((g,i)=>`<tr><td><strong>${g.subject}</strong></td><td style="color:${g.pct<50?'#991b1b':'#92400e'};font-weight:600;">${g.pct}%</td><td>${g.teacher}</td><td>${slots[i%slots.length]}</td><td>Room R0${i+1}</td></tr>`).join('')}
  </table>
  <div class="tip">✅ AI recommendation: Attend all remedial sessions, complete homework, and ask teachers for extra practice papers. Target improvement: +15% per subject by end of term.</div>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

// ── KEYBOARD ──────────────────────────────────────────────────────────
document.getElementById('login-user')?.addEventListener('keydown',e=>{if(e.key==='Enter')document.getElementById('login-pass')?.focus();});
document.getElementById('login-pass')?.addEventListener('keydown',e=>{if(e.key==='Enter')doLogin();});

// Restore session
tryRestoreSession();

// ═══════════════════════════════════════════════════════════════════════
//  ADMIN — ACCOUNT MANAGEMENT FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════

function showCreateAccountModal() {
  const nextId = generateStudentId();
  const users  = DB.users;
  const count  = DB.students.length + 1;
  const suffix = String(count).padStart(3,'0');
  document.getElementById('modal-overlay').style.display = 'flex';
  document.getElementById('modal-body').innerHTML = `
    <div style="margin-bottom:16px;">
      <div style="font-size:20px;font-weight:600;">➕ Create student account</div>
      <div style="font-size:12px;color:var(--muted);">Auto-assigned ID: <strong style="font-family:monospace;color:var(--blue-dk);">${nextId}</strong> · Password: <strong style="font-family:monospace;">pass${suffix}</strong></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label class="fi-label">Full name *</label><input class="fi" id="ns-name" placeholder="Surname, Firstname"/></div>
      <div><label class="fi-label">Form / Class *</label>
        <select class="fi" id="ns-form">${DB.classes.map(c=>`<option value="${c.id}">Form ${c.id}</option>`).join('')}</select>
      </div>
      <div><label class="fi-label">Gender</label>
        <select class="fi" id="ns-gender"><option value="M">Male</option><option value="F">Female</option></select>
      </div>
      <div><label class="fi-label">Date of birth</label><input class="fi" type="date" id="ns-dob"/></div>
      <div><label class="fi-label">Parent / Guardian *</label><input class="fi" id="ns-parent" placeholder="Parent name"/></div>
      <div><label class="fi-label">Phone</label><input class="fi" id="ns-phone" placeholder="07XX XXX XXX"/></div>
      <div style="grid-column:1/-1;"><label class="fi-label">Email (optional)</label><input class="fi" id="ns-email" placeholder="student@email.com" type="email"/></div>
    </div>
    <div style="background:var(--blue-lt);border-radius:8px;padding:10px 14px;margin:14px 0;font-size:12px;">
      <strong>Auto-generated credentials:</strong><br/>
      Student ID: <code style="font-family:monospace;">${nextId}</code> &nbsp;·&nbsp;
      Password: <code style="font-family:monospace;">pass${suffix}</code><br/>
      Parent ID: <code style="font-family:monospace;">P/${suffix}</code> &nbsp;·&nbsp;
      Parent password: <code style="font-family:monospace;">parent${suffix}</code>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="addStudent()">Create account & print slip</button>
    </div>`;
}

function openAccountModal(studentId) {
  const s = DB.students.find(x => x.id === studentId);
  if (!s) return;
  const users = DB.users;
  const uEntry = users[studentId] || {};
  const idx  = DB.students.indexOf(s) + 1;
  const suffix = String(idx).padStart(3,'0');
  const pass = uEntry.pass || 'pass'+suffix;
  const pid  = 'P/'+suffix;
  const ppass = (users[pid]||{}).pass || 'parent'+suffix;

  document.getElementById('modal-overlay').style.display = 'flex';
  document.getElementById('modal-body').innerHTML = `
    <div style="margin-bottom:16px;">
      <div style="font-size:20px;font-weight:600;">🔑 Login help — ${s.name}</div>
      <div style="font-size:12px;color:var(--muted);">${studentId} · Form ${s.form}</div>
    </div>

    <!-- Current credentials -->
    <div style="background:var(--bg);border-radius:8px;padding:14px;margin-bottom:16px;">
      <div style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--hint);margin-bottom:10px;">Current credentials</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        ${[['Student ID',studentId],['Student password',pass],['Parent ID',pid],['Parent password',ppass]].map(([l,v])=>`
          <div><div style="font-size:10px;color:var(--hint);text-transform:uppercase;">${l}</div>
            <div style="font-size:14px;font-weight:600;font-family:monospace;">${v}</div></div>`).join('')}
      </div>
    </div>

    <!-- Common issues -->
    <div style="font-size:13px;font-weight:600;margin-bottom:10px;">Common issues & fixes</div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">
      ${[
        ['Forgot password','Reset to default password',`resetStudentPassword('${studentId}','${suffix}')`,'b-amber'],
        ['Wrong ID format','Show correct ID format',`toast('Correct ID: ${studentId} — type exactly as shown, including the slash')`,'b-blue'],
        ['Account locked','Unlock account (re-enable)',`unlockAccount('${studentId}')`,'b-green'],
        ['Wrong role selected','Student should select 🎓 Student tab','toast("Select the 🎓 Student tab on the login page before entering ID")','b-blue'],
      ].map(([issue,fix,action,badge])=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--bg);border-radius:8px;border:1px solid var(--border);">
        <div><div style="font-size:13px;font-weight:500;">${issue}</div><div style="font-size:11px;color:var(--muted);">${fix}</div></div>
        <button class="btn btn-sm" style="background:var(--${badge.replace('b-','')}-lt);color:var(--${badge.replace('b-','')}-dk);border:none;" onclick="${action}">Fix</button>
      </div>`).join('')}
    </div>

    <!-- Reset password form -->
    <div style="border-top:1px solid var(--border);padding-top:14px;">
      <div style="font-size:13px;font-weight:600;margin-bottom:10px;">Set new password</div>
      <div style="display:flex;gap:8px;align-items:flex-end;">
        <div style="flex:1;"><label class="fi-label">New password</label>
          <input class="fi" id="new-pass-${studentId}" placeholder="Min 6 characters"/></div>
        <button class="btn btn-primary" onclick="setNewPassword('${studentId}')">Set password</button>
      </div>
    </div>

    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
      <button class="btn" onclick="printStudentCredentials('${s.name}','${studentId}','${s.form}','${pass}','${pid}','${ppass}')">🖨️ Print credentials</button>
      <button class="btn" onclick="closeModal()">Close</button>
    </div>`;
}

function resetStudentPassword(studentId, suffix) {
  const defaultPass = 'pass' + suffix;
  const users = DB.users;
  if (users[studentId]) { users[studentId].pass = defaultPass; DB.users = users; }
  toast(`Password reset to: ${defaultPass} ✓`);
  addNotification({ type:'general', title:'Password reset', body:`${studentId} password reset to default`, time:new Date().toLocaleString(), icon:'🔑' });
}

function unlockAccount(studentId) {
  const users = DB.users;
  if (users[studentId]) { users[studentId].locked = false; users[studentId].loginAttempts = 0; DB.users = users; }
  toast(`Account ${studentId} unlocked ✓`);
}

function setNewPassword(studentId) {
  const newPass = document.getElementById('new-pass-'+studentId)?.value.trim();
  if (!newPass || newPass.length < 6) { toast('Password must be at least 6 characters'); return; }
  const users = DB.users;
  if (!users[studentId]) { toast('User not found'); return; }
  users[studentId].pass = newPass;
  DB.users = users;
  toast(`Password updated for ${studentId} ✓`);
  closeModal();
}

function searchAccounts(query) {
  const roleFilter = document.getElementById('acct-role-filter')?.value || '';
  const q = (query||'').toLowerCase().trim();
  let students = DB.students.filter(s => s.status !== 'Transferred');
  if (q) students = students.filter(s => s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.form.toLowerCase().includes(q));
  const el = document.getElementById('acct-results');
  if (el) el.innerHTML = renderAccountRows(students.slice(0, 15));
}

function exportAllCredentials() {
  const rows = [['Student ID','Name','Form','Student Password','Parent ID','Parent Password','Status']];
  const users = DB.users;
  DB.students.forEach((s, i) => {
    const suffix = String(i+1).padStart(3,'0');
    const pass   = (users[s.id]||{}).pass || 'pass'+suffix;
    const pid    = 'P/'+suffix;
    const ppass  = (users[pid]||{}).pass || 'parent'+suffix;
    rows.push([s.id, s.name, s.form, pass, pid, ppass, s.status]);
  });
  const csv = rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv],{type:'text/csv'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'sunrise_academy_credentials_'+new Date().toISOString().split('T')[0]+'.csv'; a.click();
  toast('All credentials exported ✓');
}

function printAllCredentials() {
  const win = window.open('','_blank');
  const users = DB.users;
  const rows = DB.students.map((s,i) => {
    const suffix = String(i+1).padStart(3,'0');
    const pass   = (users[s.id]||{}).pass || 'pass'+suffix;
    const pid    = 'P/'+suffix;
    const ppass  = (users[pid]||{}).pass || 'parent'+suffix;
    return `<tr><td style="font-family:monospace;font-weight:700;">${s.id}</td><td>${s.name}</td><td>${s.form}</td><td style="font-family:monospace;">${pass}</td><td style="font-family:monospace;">${pid}</td><td style="font-family:monospace;">${ppass}</td></tr>`;
  }).join('');
  win.document.write(`<!DOCTYPE html><html><head><title>Student Credentials</title>
  <style>body{font-family:Arial,sans-serif;padding:20px;font-size:12px;}h2{color:#185FA5;}table{width:100%;border-collapse:collapse;}th{background:#185FA5;color:white;padding:7px 8px;text-align:left;font-size:11px;}td{padding:6px 8px;border-bottom:1px solid #eee;}</style>
  </head><body><h2>Sunrise Academy — Student Login Credentials</h2><p style="color:#666;font-size:11px;">Generated: ${new Date().toLocaleString()} · Confidential — do not distribute</p>
  <table><tr><th>Student ID</th><th>Name</th><th>Form</th><th>Password</th><th>Parent ID</th><th>Parent Pass</th></tr>${rows}</table>
  <script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}

// ═══════════════════════════════════════════════════════════════════════
//  TEACHER — QUIZ & ASSIGNMENT MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════

function switchTeacherTab(tab) {
  document.querySelectorAll('.teacher-tab').forEach(t=>{t.classList.remove('btn-primary');t.style.background='var(--bg)';});
  const el = document.getElementById('ttab-'+tab);
  if (el) { el.classList.add('btn-primary'); el.style.background=''; }
  const t = DB.teachers.find(x=>x.staffId===currentUser?.id||x.id===currentUser?.id)||{};
  const myClasses = (t.classes||'').split(',').map(s=>s.trim()).filter(Boolean);
  const subj = t.subject||'Mathematics';
  const content = document.getElementById('teacher-tab-content');
  if (!content) return;
  if (tab==='grades')  content.innerHTML = buildTeacherGradeTab(myClasses, subj);
  if (tab==='quiz')    content.innerHTML = buildTeacherQuizTab(subj);
  if (tab==='assign')  content.innerHTML = buildTeacherAssignTab(subj, myClasses);
  if (tab==='perf')    content.innerHTML = buildTeacherPerfTab(myClasses, subj);
}

function switchPerfClass(classId, subject) {
  document.querySelectorAll('.perf-tab').forEach(t=>{t.classList.remove('btn-primary');t.style.background='var(--bg)';});
  const el = document.getElementById('perftab-'+classId);
  if (el) { el.classList.add('btn-primary'); el.style.background=''; }
  const content = document.getElementById('perf-class-content');
  if (content) content.innerHTML = buildClassPerfView(classId, subject);
}

function saveTeacherQuestion(subject) {
  const q     = document.getElementById('q-text')?.value.trim();
  const optA  = document.getElementById('q-a')?.value.trim();
  const optB  = document.getElementById('q-b')?.value.trim();
  const optC  = document.getElementById('q-c')?.value.trim();
  const optD  = document.getElementById('q-d')?.value.trim();
  const ans   = parseInt(document.getElementById('q-correct')?.value||'0');
  const exp   = document.getElementById('q-exp')?.value.trim();

  if (!q || !optA || !optB || !optC || !optD) { toast('Fill in question and all 4 options'); return; }

  const key     = 'teacher_quizzes_'+(currentUser?.id||'');
  const quizzes = ls.get(key, []);
  quizzes.push({ id:'tq_'+Date.now(), subject, q, opts:[optA,optB,optC,optD], ans, exp: exp||'', addedBy:currentUser?.name||'Teacher', addedAt:new Date().toLocaleString() });
  ls.set(key, quizzes);

  // Also add to LMS bank so students can take it
  if (!LMS.quizBanks[subject]) LMS.quizBanks[subject] = [];
  LMS.quizBanks[subject].push({ id:'tq_'+Date.now(), q, opts:[optA,optB,optC,optD], ans, exp: exp||'' });

  toast(`Question added to ${subject} quiz bank ✓`);
  addNotification({ type:'quiz', title:'Quiz question added', body:`New ${subject} question added to quiz bank`, time:new Date().toLocaleString(), icon:'🧠' });
  // Clear form
  ['q-text','q-a','q-b','q-c','q-d','q-exp'].forEach(id=>{ const el=document.getElementById(id); if(el)el.value=''; });
  // Refresh the tab
  switchTeacherTab('quiz');
}

function deleteTeacherQuestion(qid) {
  const key = 'teacher_quizzes_'+(currentUser?.id||'');
  const qs  = ls.get(key, []).filter(q=>q.id!==qid);
  ls.set(key, qs);
  toast('Question removed');
  switchTeacherTab('quiz');
}

function publishQuiz(subject) {
  addNotification({ type:'quiz', title:`${subject} quiz updated`, body:`New questions added to the ${subject} quiz bank. Students can now take the updated quiz.`, time:new Date().toLocaleString(), icon:'🧠' });
  toast(`${subject} quiz published to students ✓`);
}

function saveTeacherAssignment(subject) {
  const title  = document.getElementById('as-title')?.value.trim();
  const form   = document.getElementById('as-form')?.value;
  const marks  = parseInt(document.getElementById('as-marks')?.value||'30');
  const due    = document.getElementById('as-due')?.value;
  const instr  = document.getElementById('as-instructions')?.value.trim();
  const res    = document.getElementById('as-resources')?.value.trim();

  if (!title)  { toast('Enter assignment title'); return; }
  if (!due)    { toast('Set a due date'); return; }
  if (!instr)  { toast('Enter instructions'); return; }

  const key      = 'teacher_assignments_'+(currentUser?.id||'');
  const assigns  = ls.get(key, []);
  const newA = {
    id:'ta_'+Date.now(), title, subject, form, marks,
    dueDate: new Date(due).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),
    instructions: instr, resources: res||'', teacher: currentUser?.name||'—',
    addedAt: new Date().toLocaleString(), submissions:0, totalStudents:10,
  };
  assigns.unshift(newA);
  ls.set(key, assigns);

  // Also add to LMS.assignments so students can see it
  LMS.assignments.unshift({ ...newA, teacher: currentUser?.name||'—' });

  addNotification({ type:'assignment', title:'Assignment published', body:`"${title}" published for Form ${form} — ${subject}`, time:new Date().toLocaleString(), icon:'📝' });
  toast(`"${title}" published to Form ${form} students ✓`);

  // Clear form and refresh
  ['as-title','as-marks','as-due','as-instructions','as-resources'].forEach(id=>{ const el=document.getElementById(id); if(el)el.value=''; });
  switchTeacherTab('assign');
}

function deleteTeacherAssignment(aid) {
  const key   = 'teacher_assignments_'+(currentUser?.id||'');
  const items = ls.get(key,[]).filter(a=>a.id!==aid);
  ls.set(key, items);
  LMS.assignments = LMS.assignments.filter(a=>a.id!==aid);
  toast('Assignment removed');
  switchTeacherTab('assign');
}

function viewSubmissions(assignmentId) {
  const subs = DB.students.map(s=>{
    const studentSubs = LMS.getSubmissions(s.id);
    const sub = studentSubs.find(x=>x.assignmentId===assignmentId);
    return sub ? {...s, sub} : null;
  }).filter(Boolean);

  document.getElementById('modal-overlay').style.display='flex';
  document.getElementById('modal-body').innerHTML=`
    <div style="margin-bottom:16px;"><div style="font-size:18px;font-weight:600;">📝 Submissions (${subs.length})</div></div>
    ${subs.length?`<table><tr><th>Student</th><th>Form</th><th>Submitted</th><th>Response</th></tr>
      ${subs.map(s=>`<tr>
        <td style="font-weight:500;">${s.name}</td>
        <td>${s.form}</td>
        <td style="font-size:11px;">${s.sub.submittedAt}</td>
        <td style="font-size:12px;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${s.sub.text||'File submitted'}</td>
      </tr>`).join('')}
    </table>`:'<p style="color:var(--muted);text-align:center;padding:20px;">No submissions yet</p>'}
    <div style="text-align:right;margin-top:12px;"><button class="btn" onclick="closeModal()">Close</button></div>`;
}

// ── UPDATED setRole for new pill design ─────────────────────────────
function setRole(role, el) {
  document.querySelectorAll('.role-pill').forEach(p => p.classList.remove('active'));
  if (el) el.classList.add('active');
  const labels = { student:'Student ID', parent:'Parent ID', teacher:'Staff ID', admin:'Username', accountant:'Username' };
  const hints  = { student:'e.g. SA/001', parent:'e.g. P/001', teacher:'e.g. staff01', admin:'admin', accountant:'accountant' };
  const lbl = document.getElementById('lbl-userid');
  if (lbl) lbl.textContent = labels[role] || 'ID';
  const inp = document.getElementById('login-user');
  if (inp) inp.placeholder = hints[role] || 'Enter ID';
}

// Update topbar for full university name display
function updateTopbarUni() {
  const el = document.getElementById('topbar-uni');
  if (!el) return;
  const user = currentUser;
  if (!user) return;
  const roleLabel = { student:'Student Portal', parent:'Parent Portal', teacher:'Staff Portal', admin:'Admin Portal', accountant:'Finance Portal' };
  el.innerHTML = `<span style="color:var(--green);font-weight:700;">Sunrise Academy</span>
    <span style="color:var(--muted);font-size:13px;font-weight:400;margin-left:8px;">&mdash; ${roleLabel[user.role]||'Portal'}</span>`;
}

// Patch completeLogin to also call updateTopbarUni
const _origCompleteLogin = completeLogin;
completeLogin = function(user, remember) {
  _origCompleteLogin(user, remember);
  setTimeout(updateTopbarUni, 50);
};
