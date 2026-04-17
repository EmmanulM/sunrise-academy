// ═══════════════════════════════════════════════════════════════════════
//  MESSAGING.JS  —  Full persistent messaging system
//  Threads, read/unread, inbox, sent, compose, real storage
// ═══════════════════════════════════════════════════════════════════════

const Msg = {
  _key: () => 'sa_messages',

  getAll() {
    try { return JSON.parse(localStorage.getItem(this._key()) || '[]'); } catch { return []; }
  },

  save(msgs) {
    try { localStorage.setItem(this._key(), JSON.stringify(msgs)); } catch {}
  },

  // Get inbox for a user (received messages)
  getInbox(userId) {
    return this.getAll()
      .filter(m => m.to === userId || (m.toRole && this._userMatchesRole(userId, m.toRole)))
      .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt));
  },

  // Get sent messages for a user
  getSent(userId) {
    return this.getAll()
      .filter(m => m.from === userId)
      .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt));
  },

  // Get thread between two users
  getThread(userId, otherId) {
    return this.getAll()
      .filter(m => (m.from === userId && m.to === otherId) || (m.from === otherId && m.to === userId))
      .sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt));
  },

  // Send a new message
  send({ from, fromName, fromRole, to, toName, subject, body }) {
    const msgs = this.getAll();
    const msg = {
      id: 'MSG_' + Date.now() + '_' + Math.random().toString(36).slice(2,6),
      from, fromName, fromRole, to, toName, subject, body,
      sentAt: new Date().toLocaleString('en-GB'),
      read: false,
      threadId: from + '_' + to + '_' + subject.slice(0,10).replace(/\s/g,''),
    };
    msgs.unshift(msg);
    this.save(msgs);
    return msg;
  },

  // Reply to a message
  reply(originalMsg, fromId, fromName, fromRole, body) {
    return this.send({
      from: fromId, fromName, fromRole,
      to: originalMsg.from, toName: originalMsg.fromName,
      subject: 'Re: ' + originalMsg.subject,
      body,
    });
  },

  // Mark message as read
  markRead(msgId) {
    const msgs = this.getAll();
    const m = msgs.find(x => x.id === msgId);
    if (m) { m.read = true; this.save(msgs); }
  },

  markAllRead(userId) {
    const msgs = this.getAll();
    msgs.filter(m => m.to === userId && !m.read).forEach(m => m.read = true);
    this.save(msgs);
  },

  deleteMsg(msgId, userId) {
    const msgs = this.getAll().filter(m => !(m.id === msgId && (m.from === userId || m.to === userId)));
    this.save(msgs);
  },

  unreadCount(userId) {
    return this.getAll().filter(m => m.to === userId && !m.read).length;
  },

  // Get all users available to message
  getContacts(currentUserId, currentRole) {
    const contacts = [];
    // Teachers
    DB.teachers.filter(t => t.status === 'Active').forEach(t => {
      if (t.staffId !== currentUserId) contacts.push({ id: t.staffId||t.id, name: t.name, role: 'teacher', sub: t.subject||t.dept, initials: t.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() });
    });
    // Admin
    if (currentUserId !== 'admin') contacts.push({ id:'admin', name:'Mr. Kimani (Principal)', role:'admin', sub:'Administration', initials:'MK' });
    // Students (only for teachers/admin)
    if (currentRole === 'teacher' || currentRole === 'admin') {
      DB.students.filter(s => s.status !== 'Transferred').slice(0, 20).forEach(s => {
        contacts.push({ id: s.id, name: s.name, role: 'student', sub: 'Form ' + s.form, initials: s.initials||'ST' });
      });
    }
    return contacts;
  },

  _userMatchesRole(userId, role) {
    const u = DB.users[userId];
    return u && u.role === role;
  },

  // Seed some demo messages if inbox is empty
  seedDemoMessages(userId) {
    if (this.getInbox(userId).length > 0) return;
    const demos = [
      { from:'staff07', fromName:'Mr. Daniel Kimani', fromRole:'teacher', to:userId, toName:'Student', subject:'Mathematics CAT 3 Results', body:'Dear student, your CAT 3 results are now available on the portal. You performed well — keep up the great work! Please review the questions you got wrong and visit me during office hours if you need help.', sentAt: new Date(Date.now()-86400000).toLocaleString('en-GB'), read:false, id:'demo1', threadId:'demo1' },
      { from:'admin', fromName:'Mr. Kimani', fromRole:'admin', to:userId, toName:'Student', subject:'Fee balance reminder', body:'Dear student/parent, this is a reminder that your Term 2 fee balance is due by 30 March 2026. Please ensure payment is made via M-Pesa Paybill 123456 or at the bursar\'s office. Contact us for any queries.', sentAt: new Date(Date.now()-172800000).toLocaleString('en-GB'), read:false, id:'demo2', threadId:'demo2' },
      { from:'staff01', fromName:'Mr. John Mwangi', fromRole:'teacher', to:userId, toName:'Student', subject:'English essay feedback', body:'Your persuasive essay was well-structured. Work on varying your sentence structure and expanding your vocabulary. I have left detailed comments on your submitted work.', sentAt: new Date(Date.now()-259200000).toLocaleString('en-GB'), read:true, id:'demo3', threadId:'demo3' },
    ];
    const msgs = this.getAll();
    demos.forEach(d => { if (!msgs.find(m => m.id === d.id)) msgs.push(d); });
    this.save(msgs);
  },
};
