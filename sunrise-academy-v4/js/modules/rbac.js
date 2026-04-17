// ═══════════════════════════════════════════════════════════════════════
//  RBAC.JS — Role-Based Access Control + Audit Logs + Session Tracking
// ═══════════════════════════════════════════════════════════════════════

const RBAC = {
  // Permission definitions per role
  permissions: {
    admin: ['*'], // all permissions
    accountant: ['fees.view','fees.record','fees.report','fees.export','msgs.send','ann.view','students.view'],
    teacher: ['grades.enter','grades.view','attendance.mark','timetable.view','lms.create','lms.view','msgs.send','ann.view','students.view.own'],
    student: ['grades.view.own','attendance.view.own','fees.view.own','lms.view','msgs.send','ann.view','docs.view.own'],
    parent:  ['grades.view.child','attendance.view.child','fees.view.child','msgs.send','ann.view'],
  },

  // Custom role storage
  getCustomRoles() {
    try { return JSON.parse(localStorage.getItem('sa_custom_roles')||'[]'); } catch { return []; }
  },
  saveCustomRole(role) {
    const roles = this.getCustomRoles();
    const idx = roles.findIndex(r=>r.id===role.id);
    if(idx>=0) roles[idx]=role; else roles.push({...role, id:'role_'+Date.now()});
    localStorage.setItem('sa_custom_roles', JSON.stringify(roles));
  },
  deleteCustomRole(id) {
    const roles = this.getCustomRoles().filter(r=>r.id!==id);
    localStorage.setItem('sa_custom_roles', JSON.stringify(roles));
  },

  // Check permission
  can(action, role) {
    role = role || currentRole || 'student';
    const perms = this.permissions[role] || [];
    if(perms.includes('*')) return true;
    if(perms.includes(action)) return true;
    // Check wildcard prefix e.g. 'fees.*' allows 'fees.view'
    return perms.some(p => p.endsWith('.*') && action.startsWith(p.slice(0,-2)));
  },

  // Audit log
  log(action, details='') {
    try {
      const logs = JSON.parse(localStorage.getItem('sa_audit_log')||'[]');
      logs.unshift({
        id: 'AL/'+Date.now(),
        userId: currentUser?.id||'?',
        userName: currentUser?.name||'?',
        role: currentRole||'?',
        action, details,
        timestamp: new Date().toLocaleString('en-GB'),
        device: navigator.userAgent.slice(0,60),
        ip: '—', // Would come from server in production
      });
      localStorage.setItem('sa_audit_log', JSON.stringify(logs.slice(0,500)));
    } catch {}
  },

  getAuditLogs(userId=null) {
    try {
      const logs = JSON.parse(localStorage.getItem('sa_audit_log')||'[]');
      return userId ? logs.filter(l=>l.userId===userId) : logs;
    } catch { return []; }
  },

  // Session tracking
  sessions: {},
  trackSession(userId) {
    const key = 'sa_sessions';
    try {
      const sessions = JSON.parse(localStorage.getItem(key)||'[]');
      sessions.unshift({
        userId, role: currentRole, loginAt: new Date().toLocaleString('en-GB'),
        device: /Mobile|Android|iPhone/i.test(navigator.userAgent)?'Mobile':'Desktop',
        browser: navigator.userAgent.includes('Chrome')?'Chrome':navigator.userAgent.includes('Firefox')?'Firefox':'Other',
        active: true,
      });
      localStorage.setItem(key, JSON.stringify(sessions.slice(0,100)));
    } catch {}
  },
  getSessions() {
    try { return JSON.parse(localStorage.getItem('sa_sessions')||'[]'); } catch { return []; }
  },
};
