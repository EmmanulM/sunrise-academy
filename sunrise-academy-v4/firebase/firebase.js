// ═══════════════════════════════════════════════════════════════════════
//  FIREBASE.JS  —  Auth adapter  •  Works in demo mode without config
// ═══════════════════════════════════════════════════════════════════════

const FIREBASE_CONFIG = { apiKey:"YOUR_API_KEY", authDomain:"YOUR.firebaseapp.com", projectId:"YOUR_ID", storageBucket:"YOUR.appspot.com", messagingSenderId:"YOUR", appId:"YOUR" };
const FIREBASE_ENABLED = FIREBASE_CONFIG.apiKey !== "YOUR_API_KEY" && FIREBASE_CONFIG.apiKey.length > 20;

// Clear stale cache if teacher names are empty
(function() {
  try {
    const cached = localStorage.getItem('sa_users');
    if (cached) {
      const u = JSON.parse(cached);
      const s1 = u['SA/001'], t1 = u['staff01'];
      if (!s1?.name || s1.name === '' || !t1?.name || t1.name === '') {
        localStorage.removeItem('sa_users');
        console.log('[Auth] Stale user cache cleared');
      }
    }
  } catch(e) { localStorage.removeItem('sa_users'); }
})();

const FireAuth = {
  currentUser: null,

  async login(rawId, password) {
    // Normalise ID input
    let id = rawId.trim();
    if (/^[Ss][Aa]\d+$/.test(id))  id = 'SA/' + String(parseInt(id.slice(2))).padStart(3,'0');
    if (/^[Pp]\d+$/.test(id))      id = 'P/'  + String(parseInt(id.slice(1))).padStart(3,'0');

    const users = DB.users;
    // Exact match
    let user = users[id];
    // Case-insensitive fallback
    if (!user) { const e = Object.entries(users).find(([k]) => k.toLowerCase() === id.toLowerCase()); if(e){id=e[0];user=e[1];} }
    // Email match
    if (!user) { const e = Object.entries(users).find(([,u]) => u?.email === id); if(e){id=e[0];user=e[1];} }

    if (!user) return { success:false, error:`ID "${id}" not found. Try: SA/001 (student), P/001 (parent), staff01 (teacher), admin.` };

    if (user.pass !== password) {
      const hints = { 'SA/':'pass'+id.split('/')[1], 'P/':'parent'+id.split('/')[1] };
      const hint  = Object.entries(hints).find(([k]) => id.startsWith(k));
      return { success:false, error: hint ? `Wrong password. For ${id} use: ${hint[1]}` : id.startsWith('staff') ? 'Teacher password: pass123' : 'Incorrect password.' };
    }

    this.currentUser = { ...user, id };
    return { success:true, user:this.currentUser };
  },

  async logout() { this.currentUser = null; },

  async sendPasswordReset(email) {
    if (FIREBASE_ENABLED && typeof firebase !== 'undefined') {
      try { await firebase.auth().sendPasswordResetEmail(email); return {success:true}; } catch(e) { return {success:false,error:e.message}; }
    }
    return { success:true, demo:true };
  },
};

const FireStorage = {
  async upload(file) {
    if (!file) return null;
    return new Promise(r => { const fr=new FileReader(); fr.onload=e=>r(e.target.result); fr.onerror=()=>r(null); fr.readAsDataURL(file); });
  },
};
