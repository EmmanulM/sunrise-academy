// ═══════════════════════════════════════════════════════════════════════
//  LMS.JS  —  E-Learning / Mini LMS Module
//  Features: Video lessons, quizzes, assignments, discussion forums
// ═══════════════════════════════════════════════════════════════════════

const LMS = {

  // ── SAMPLE QUIZ BANKS ───────────────────────────────────────────────
  quizBanks: {
    Mathematics: [
      { id:'mq1', q:'What is the value of x in 2x + 5 = 13?', opts:['x = 3','x = 4','x = 5','x = 6'], ans:1, exp:'2x = 13-5 = 8, so x = 4' },
      { id:'mq2', q:'Simplify: 3² + 4²', opts:['25','49','12','16'], ans:0, exp:'9 + 16 = 25 (Pythagoras triple)' },
      { id:'mq3', q:'What is 15% of 200?', opts:['20','25','30','35'], ans:2, exp:'15/100 × 200 = 30' },
      { id:'mq4', q:'Find the area of a circle with radius 7 (π=22/7)', opts:['154','144','164','174'], ans:0, exp:'πr² = 22/7 × 49 = 154' },
      { id:'mq5', q:'Solve: log₂(8) = ?', opts:['2','3','4','8'], ans:1, exp:'2³ = 8, so log₂(8) = 3' },
    ],
    Biology: [
      { id:'bq1', q:'Which organelle is called the powerhouse of the cell?', opts:['Nucleus','Ribosome','Mitochondria','Golgi body'], ans:2, exp:'Mitochondria produce ATP through cellular respiration' },
      { id:'bq2', q:'What type of bond holds the two strands of DNA together?', opts:['Ionic','Covalent','Hydrogen','Metallic'], ans:2, exp:'Hydrogen bonds form between complementary base pairs' },
      { id:'bq3', q:'Which blood group is the universal donor?', opts:['A','B','AB','O'], ans:3, exp:'O negative has no antigens so can donate to all blood groups' },
      { id:'bq4', q:'Photosynthesis occurs mainly in which organelle?', opts:['Mitochondria','Chloroplast','Nucleus','Vacuole'], ans:1, exp:'Chloroplasts contain chlorophyll needed for photosynthesis' },
      { id:'bq5', q:'What is the function of the kidney?', opts:['Produce bile','Filter blood','Pump blood','Digest food'], ans:1, exp:'Kidneys filter blood to remove urea and excess water' },
    ],
    Chemistry: [
      { id:'cq1', q:'What is the chemical symbol for Sodium?', opts:['So','Na','S','Sn'], ans:1, exp:'Sodium comes from the Latin word Natrium (Na)' },
      { id:'cq2', q:'What is the pH of pure water?', opts:['5','6','7','8'], ans:2, exp:'Pure water is neutral with pH = 7' },
      { id:'cq3', q:'Which gas is produced when zinc reacts with dilute HCl?', opts:['Oxygen','Carbon dioxide','Hydrogen','Chlorine'], ans:2, exp:'Zn + 2HCl → ZnCl₂ + H₂↑' },
      { id:'cq4', q:'How many electrons does Carbon have?', opts:['4','6','8','12'], ans:1, exp:'Carbon has atomic number 6, so 6 electrons' },
      { id:'cq5', q:'What is the formula for water?', opts:['HO','H₂O','H₂O₂','HO₂'], ans:1, exp:'Water is H₂O — two hydrogen atoms bonded to one oxygen' },
    ],
    Physics: [
      { id:'pq1', q:'What is the SI unit of force?', opts:['Watt','Joule','Newton','Pascal'], ans:2, exp:'Force is measured in Newtons (N) after Isaac Newton' },
      { id:'pq2', q:'Speed of light in vacuum is approximately?', opts:['3×10⁶ m/s','3×10⁸ m/s','3×10¹⁰ m/s','3×10⁴ m/s'], ans:1, exp:'c = 3×10⁸ m/s or 300,000 km/s' },
      { id:'pq3', q:'V = IR represents which law?', opts:['Newton\'s law','Ohm\'s law','Faraday\'s law','Boyle\'s law'], ans:1, exp:'V=IR is Ohm\'s Law: Voltage = Current × Resistance' },
      { id:'pq4', q:'What is the unit of electric current?', opts:['Volt','Watt','Ampere','Ohm'], ans:2, exp:'Electric current is measured in Amperes (A)' },
      { id:'pq5', q:'Which type of mirror is used in car headlights?', opts:['Plane','Concave','Convex','None'], ans:1, exp:'Concave mirrors converge light beams forward' },
    ],
    English: [
      { id:'eq1', q:'Identify the correct sentence:', opts:['He go to school','He goes to school','He gone to school','He going to school'], ans:1, exp:'Subject-verb agreement: "He" needs "goes" (third person singular present)' },
      { id:'eq2', q:'What figure of speech is "The wind whispered through the trees"?', opts:['Simile','Metaphor','Personification','Hyperbole'], ans:2, exp:'Personification gives human qualities (whispering) to non-human objects' },
      { id:'eq3', q:'What is the plural of "curriculum"?', opts:['Curriculums','Curricula','Curriculae','Curriculae'], ans:1, exp:'Curriculum is Latin; plural is curricula' },
      { id:'eq4', q:'Choose the correct word: "She is __ beautiful than her sister"', opts:['more','most','much','very'], ans:0, exp:'Comparative form uses "more" for two comparisons' },
      { id:'eq5', q:'What is a synonym for "arduous"?', opts:['Easy','Difficult','Beautiful','Quick'], ans:1, exp:'Arduous means very difficult or requiring great effort' },
    ],
  },

  // ── SAMPLE LESSONS ──────────────────────────────────────────────────
  lessons: [
    { id:'L001', subject:'Mathematics', form:'3', title:'Quadratic Equations', duration:'45 min', type:'video', url:'https://www.youtube.com/embed/IlNAJl36-10', teacher:'Mr. Daniel Kimani', date:'15 Mar 2026', views:47, downloads:12 },
    { id:'L002', subject:'Biology',     form:'3', title:'Cell Division: Mitosis & Meiosis', duration:'38 min', type:'video', url:'https://www.youtube.com/embed/v0TaHk23LmM', teacher:'Mr. Samuel Njuguna', date:'14 Mar 2026', views:52, downloads:18 },
    { id:'L003', subject:'Chemistry',   form:'3', title:'Organic Chemistry — Alkanes', duration:'40 min', type:'video', url:'https://www.youtube.com/embed/6cSMJCHJJps', teacher:'Ms. Lydia Kariuki', date:'13 Mar 2026', views:35, downloads:9 },
    { id:'L004', subject:'Physics',     form:'3', title:'Electricity: Ohm\'s Law Practical', duration:'35 min', type:'video', url:'https://www.youtube.com/embed/8K3AEBF0t0s', teacher:'Mr. Victor Otieno', date:'12 Mar 2026', views:41, downloads:15 },
    { id:'L005', subject:'English',     form:'3', title:'Blossoms of the Savannah: Chapter 1–3', duration:'30 min', type:'notes', url:'', teacher:'Mr. John Mwangi', date:'11 Mar 2026', views:60, downloads:25 },
    { id:'L006', subject:'Geography',   form:'3', title:'Map Reading & Interpretation', duration:'42 min', type:'video', url:'https://www.youtube.com/embed/FjJi-mZY5yU', teacher:'Ms. Susan Mutua', date:'10 Mar 2026', views:29, downloads:7 },
    { id:'L007', subject:'Mathematics', form:'2', title:'Simultaneous Equations', duration:'40 min', type:'video', url:'https://www.youtube.com/embed/OX0YA5VuSzE', teacher:'Ms. Grace Njeri', date:'9 Mar 2026', views:38, downloads:11 },
    { id:'L008', subject:'History & Government', form:'3', title:'Colonialism in Africa', duration:'36 min', type:'notes', url:'', teacher:'Mr. Peter Mwenda', date:'8 Mar 2026', views:33, downloads:8 },
  ],

  // ── SAMPLE ASSIGNMENTS ──────────────────────────────────────────────
  assignments: [
    { id:'A001', subject:'Mathematics', form:'3', title:'Quadratic Equations Practice Set', dueDate:'25 Mar 2026', marks:30, instructions:'Solve all 10 problems showing full working. Submit as PDF or photo.', teacher:'Mr. Daniel Kimani', submissions:8, totalStudents:20 },
    { id:'A002', subject:'English',     form:'3', title:'Essay: Benefits of Technology', dueDate:'27 Mar 2026', marks:20, instructions:'Write a 500-word argumentative essay. Cite at least 3 sources.', teacher:'Mr. John Mwangi', submissions:14, totalStudents:20 },
    { id:'A003', subject:'Biology',     form:'3', title:'Cell Structure Diagram & Labelling', dueDate:'22 Mar 2026', marks:25, instructions:'Draw and label both plant and animal cells. Include functions.', teacher:'Mr. Samuel Njuguna', submissions:17, totalStudents:20 },
    { id:'A004', subject:'Chemistry',   form:'3', title:'Lab Report: Titration Experiment', dueDate:'28 Mar 2026', marks:35, instructions:'Submit your lab report with results, calculations and discussion.', teacher:'Ms. Lydia Kariuki', submissions:5, totalStudents:20 },
    { id:'A005', subject:'History',     form:'3', title:'The Independence Movement in Kenya', dueDate:'30 Mar 2026', marks:20, instructions:'Write a 400-word account of Kenya\'s road to independence.', teacher:'Mr. Peter Mwenda', submissions:11, totalStudents:20 },
  ],

  // ── DISCUSSION FORUMS ───────────────────────────────────────────────
  forums: [
    { id:'F001', subject:'Mathematics', form:'3', title:'Help with quadratic formula', author:'Akinyi Sarah', authorId:'SA/002', date:'20 Mar', replies:5, pinned:false, body:'I keep getting confused on when to use the quadratic formula vs factorization. Can someone explain?', responses:[
      { author:'Mr. Daniel Kimani', role:'teacher', date:'20 Mar', text:'Great question! Use factorization when the equation factors neatly. Use the formula when it does not. The discriminant (b²-4ac) tells you the nature of roots first.' },
      { author:'James Doe', role:'student', date:'21 Mar', text:'I found that practicing the formula step by step helps a lot. Try starting with simple numbers.' },
    ]},
    { id:'F002', subject:'Biology', form:'3', title:'Difference between mitosis and meiosis', author:'Mwangi Brian', authorId:'SA/003', date:'19 Mar', replies:3, pinned:true, body:'Can someone clearly explain the key differences between mitosis and meiosis?', responses:[
      { author:'Mr. Samuel Njuguna', role:'teacher', date:'19 Mar', text:'Mitosis produces 2 identical cells (for growth/repair). Meiosis produces 4 genetically unique cells (for reproduction). Key difference: meiosis has crossing over which creates variation.' },
    ]},
    { id:'F003', subject:'Chemistry', form:'3', title:'Balancing chemical equations tips', author:'Otieno Carol', authorId:'SA/004', date:'18 Mar', replies:4, pinned:false, body:'What are the best strategies for balancing complex chemical equations?', responses:[
      { author:'Ms. Lydia Kariuki', role:'teacher', date:'18 Mar', text:'Start with the most complex molecule. Balance metals first, then non-metals, and hydrogen and oxygen last. Always check your work by counting atoms on both sides.' },
    ]},
  ],

  // ── QUIZ RESULTS STORAGE ────────────────────────────────────────────
  getStudentResults(studentId) {
    try { return JSON.parse(localStorage.getItem('sa_quiz_results_' + studentId) || '[]'); } catch { return []; }
  },
  saveQuizResult(studentId, result) {
    try {
      const results = this.getStudentResults(studentId);
      results.unshift({ ...result, date: new Date().toLocaleString() });
      localStorage.setItem('sa_quiz_results_' + studentId, JSON.stringify(results.slice(0, 50)));
    } catch {}
  },
  getSubmissions(studentId) {
    try { return JSON.parse(localStorage.getItem('sa_submissions_' + studentId) || '[]'); } catch { return []; }
  },
  saveSubmission(studentId, assignmentId, data) {
    try {
      const subs = this.getSubmissions(studentId);
      const idx = subs.findIndex(s => s.assignmentId === assignmentId);
      const entry = { assignmentId, ...data, submittedAt: new Date().toLocaleString(), status: 'Submitted' };
      if (idx >= 0) subs[idx] = entry; else subs.unshift(entry);
      localStorage.setItem('sa_submissions_' + studentId, JSON.stringify(subs));
    } catch {}
  },
};
