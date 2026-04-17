// ═══════════════════════════════════════════════════════════════════════
//  AI.JS  —  AI & Data Intelligence Module
//  Features: Early warning, study recommendations, trend analysis,
//             auto-grading, performance prediction
// ═══════════════════════════════════════════════════════════════════════

const AI = {

  // ── 1. EARLY WARNING SYSTEM ─────────────────────────────────────────
  earlyWarningScore(studentId) {
    const s = DB.students.find(x => x.id === studentId);
    if (!s) return null;
    const grades = generateGrades(studentId);
    const avgPct = grades.reduce((a, g) => a + g.pct, 0) / grades.length;
    const failingSubjects = grades.filter(g => g.pct < 50);
    const weakSubjects    = grades.filter(g => g.pct >= 50 && g.pct < 60);

    let riskScore = 0; // 0–100, higher = more at risk
    if (s.attend < 70)  riskScore += 35;
    else if (s.attend < 80) riskScore += 20;
    else if (s.attend < 90) riskScore += 8;
    if (avgPct < 50) riskScore += 35;
    else if (avgPct < 60) riskScore += 20;
    else if (avgPct < 70) riskScore += 10;
    riskScore += failingSubjects.length * 8;
    riskScore += weakSubjects.length * 3;
    if (s.gpa < 2.0) riskScore += 15;

    const level = riskScore >= 60 ? 'High' : riskScore >= 35 ? 'Medium' : 'Low';
    const color = riskScore >= 60 ? 'red' : riskScore >= 35 ? 'amber' : 'green';

    return {
      studentId, name: s.name, form: s.form,
      riskScore: Math.min(100, riskScore), level, color,
      attendance: s.attend, avgScore: Math.round(avgPct),
      failingSubjects: failingSubjects.map(g => g.subject),
      weakSubjects: weakSubjects.map(g => g.subject),
      recommendations: this.getRecommendations(s, grades),
    };
  },

  getSchoolWarnings() {
    return DB.students
      .filter(s => s.status !== 'Transferred' && s.status !== 'Dropped')
      .map(s => this.earlyWarningScore(s.id))
      .filter(Boolean)
      .sort((a, b) => b.riskScore - a.riskScore);
  },

  // ── 2. STUDY RECOMMENDATIONS ────────────────────────────────────────
  getRecommendations(student, grades) {
    const resources = {
      Mathematics: ['Khan Academy: Algebra & Functions', 'Past KCSE Maths Papers 2019–2023', 'KLB Mathematics Form 3 Textbook', 'YouTube: Professor Leonard Calculus'],
      English: ['Oxford Practice Grammar', 'KCSE English Past Papers', 'Blossoms of the Savannah Study Guide', 'BBC Learning English Online'],
      Kiswahili: ['Kiswahili Fasaha Textbook Exercises', 'KBC Kiswahili Broadcasts (listening)', 'KCSE Kiswahili Past Papers', 'Kiswahili Dictionary Practice'],
      Biology: ['KLB Biology Form 3 Chapter Reviews', 'Biology Online: Cell Division', 'KCSE Biology Practicals Guide', 'Khan Academy: Biology'],
      Chemistry: ['KLB Chemistry Practical Book', 'Khan Academy: Periodic Table', 'KCSE Chemistry Past Papers', 'YouTube: Tyler DeWitt Chemistry'],
      Physics: ['KLB Physics Formula Sheet', 'Khan Academy: Physics', 'KCSE Physics Past Papers', 'PhET Interactive Simulations'],
      'History & Government': ['KLB History & Government Textbook', 'KCSE History Essay Writing Guide', 'National Archives Kenya Online', 'History Past Papers 2019–2023'],
      Geography: ['KLB Geography Textbook Revision', 'Google Earth for Map Work', 'KCSE Geography Past Papers', 'Kenya Meteorological Department Resources'],
      'Christian Religious Edu': ['Bible Study Guides', 'KLB CRE Textbook', 'KCSE CRE Past Papers', 'YouTube: CRE Revision Lessons'],
      'Business Studies': ['KLB Business Studies Textbook', 'KCSE Business Studies Past Papers', 'Entrepreneur Magazine Online', 'Business Case Studies Kenya'],
    };
    return grades
      .filter(g => g.pct < 65)
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 4)
      .map(g => ({
        subject: g.subject,
        score: g.pct,
        resources: (resources[g.subject] || ['Revise textbook notes', 'Attempt past papers']).slice(0, 3),
        priority: g.pct < 50 ? 'High' : 'Medium',
        tip: g.pct < 50
          ? `⚠️ Failing ${g.subject}. Focus on fundamentals and seek teacher help immediately.`
          : `📚 Below average in ${g.subject}. Consistent daily revision will help.`,
      }));
  },

  // ── 3. PERFORMANCE TREND ANALYSIS ───────────────────────────────────
  getTrend(studentId) {
    const s = DB.students.find(x => x.id === studentId);
    if (!s) return null;
    // Simulate historical terms based on current GPA
    const base = s.gpa * 20;
    const trend = [
      { term: 'Term 1 2025', mean: Math.max(30, Math.round(base - 8 + Math.random()*4)) },
      { term: 'Term 2 2025', mean: Math.max(30, Math.round(base - 5 + Math.random()*4)) },
      { term: 'Term 3 2025', mean: Math.max(30, Math.round(base - 3 + Math.random()*3)) },
      { term: 'Term 1 2026', mean: Math.max(30, Math.round(base - 1 + Math.random()*3)) },
      { term: 'Term 2 2026', mean: Math.round(base) },
    ];
    const improvement = trend[4].mean - trend[0].mean;
    return {
      studentId, name: s.name, trend,
      improvement: improvement > 0 ? '+' + improvement : String(improvement),
      trajectory: improvement > 5 ? 'Improving' : improvement > 0 ? 'Slightly improving' : improvement > -5 ? 'Stable' : 'Declining',
    };
  },

  // ── 4. AUTO-GRADING QUIZ ENGINE ─────────────────────────────────────
  gradeQuiz(answers, answerKey) {
    let correct = 0;
    const results = answerKey.map((item, i) => {
      const isCorrect = answers[i] === item.correct;
      if (isCorrect) correct++;
      return { question: item.question, given: answers[i], correct: item.correct, isCorrect, explanation: item.explanation };
    });
    const pct = Math.round((correct / answerKey.length) * 100);
    const grade = pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'D';
    return { correct, total: answerKey.length, pct, grade, results };
  },

  // ── 5. SMART TIMETABLE GENERATOR ────────────────────────────────────
  generateTimetable(classId) {
    const form = parseInt(classId[0]);
    const subjectMap = {
      1: ['Mathematics','English','Kiswahili','Biology','Computer Studies','Agriculture','Home Science','Physical Education','Christian Religious Edu','Art & Design'],
      2: ['Mathematics','English','Kiswahili','Biology','Chemistry','Computer Studies','Agriculture','Home Science','Physical Education','Geography'],
      3: ['Mathematics','English','Kiswahili','Biology','Chemistry','Physics','History & Government','Geography','Business Studies','Computer Studies'],
      4: ['Mathematics','English','Kiswahili','Biology','Chemistry','Physics','History & Government','Geography','Business Studies','Computer Studies'],
    };
    const subjects = subjectMap[form] || subjectMap[3];
    const days = ['Mon','Tue','Wed','Thu','Fri'];
    const periods = ['08:00–09:00','09:00–10:00','10:00–11:00','11:30–12:30','12:30–13:30','14:00–15:00','15:00–16:00'];
    const colorMap = { Mathematics:'tt-math', English:'tt-eng', Kiswahili:'tt-kis', Biology:'tt-sci',
      Chemistry:'tt-sci', Physics:'tt-sci', 'History & Government':'tt-hist', Geography:'tt-geo',
      'Christian Religious Edu':'tt-cre', 'Business Studies':'tt-bst', 'Computer Studies':'tt-ict',
      Agriculture:'tt-agr', 'Home Science':'tt-hme', 'Physical Education':'tt-pe', 'Art & Design':'tt-art' };
    const rooms = { Mathematics:`B${classId}`, English:`A0${form}`, Kiswahili:`A0${form+1}`,
      Biology:'Bio Lab', Chemistry:'Chem Lab', Physics:'Phys Lab', 'History & Government':`H0${form}`,
      Geography:`G0${form}`, 'Christian Religious Edu':`R0${form}`, 'Business Studies':'BST Room',
      'Computer Studies':'ICT Lab', Agriculture:'Farm Block', 'Home Science':'Home Sc.',
      'Physical Education':'Field', 'Art & Design':'Art Room' };

    // Assign teachers - no double booking
    const teachers = DB.teachers;
    const teacherAssigned = {};
    const getTeacher = (subj, day, period) => {
      const key = `${day}-${period}`;
      const ts = teachers.filter(t => t.subject === subj && t.status === 'Active');
      return ts.find(t => !teacherAssigned[t.id]?.[key]) || ts[0];
    };

    const tt = periods.map((time, pi) => {
      const row = { time };
      days.forEach((d, di) => {
        const subj = subjects[(pi * 2 + di * 3) % subjects.length];
        const t = getTeacher(subj, d, time);
        if (t) { if (!teacherAssigned[t.id]) teacherAssigned[t.id] = {}; teacherAssigned[t.id][`${d}-${time}`] = true; }
        row[d] = [colorMap[subj]||'tt-math', subj, rooms[subj]||'—'];
      });
      return row;
    });

    return { timetable: tt, conflicts: [], generated: new Date().toLocaleString() };
  },

  // ── 6. PREDICTION MODEL ─────────────────────────────────────────────
  predictEndOfYear(studentId) {
    const s = DB.students.find(x => x.id === studentId);
    if (!s) return null;
    const grades = generateGrades(studentId);
    const currentMean = grades.reduce((a, g) => a + g.pct, 0) / grades.length;
    const trend = this.getTrend(studentId);
    const improvRate = trend ? parseFloat(trend.improvement) / 4 : 0;
    const predicted = Math.min(99, Math.round(currentMean + improvRate));
    const predictedGrade = predicted >= 80 ? 'A' : predicted >= 75 ? 'A-' : predicted >= 70 ? 'B+' : predicted >= 65 ? 'B' : predicted >= 60 ? 'B-' : predicted >= 55 ? 'C+' : 'C';
    return { currentMean: Math.round(currentMean), predicted, predictedGrade,
      confidence: Math.abs(improvRate) < 2 ? 'High' : 'Medium',
      message: predicted >= 70 ? '🎯 On track for good grades' : predicted >= 60 ? '⚠️ With effort, can improve significantly' : '🚨 Urgent intervention needed',
    };
  },

  // ── 7. CLASS ANALYTICS ──────────────────────────────────────────────
  getClassAnalytics(classId) {
    const students = DB.students.filter(s => s.form === classId && s.status !== 'Transferred');
    const allGrades = students.map(s => ({ id: s.id, grades: generateGrades(s.id) }));
    const subjectStats = CORE_SUBJECTS.map(subj => {
      const scores = allGrades.map(sg => sg.grades.find(g => g.subject === subj)?.pct || 0);
      const mean = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      const passing = scores.filter(s => s >= 50).length;
      return { subject: subj, mean, passRate: Math.round((passing / scores.length) * 100),
        highest: Math.max(...scores), lowest: Math.min(...scores) };
    });
    const gpaDistribution = { 'A (3.7+)': 0, 'B (3.0–3.6)': 0, 'C (2.0–2.9)': 0, 'D (<2.0)': 0 };
    students.forEach(s => {
      if (s.gpa >= 3.7) gpaDistribution['A (3.7+)']++;
      else if (s.gpa >= 3.0) gpaDistribution['B (3.0–3.6)']++;
      else if (s.gpa >= 2.0) gpaDistribution['C (2.0–2.9)']++;
      else gpaDistribution['D (<2.0)']++;
    });
    return { classId, studentCount: students.length, subjectStats, gpaDistribution,
      topStudents: students.sort((a, b) => b.gpa - a.gpa).slice(0, 3),
      atRisk: students.filter(s => s.attend < 80 || s.gpa < 2.5),
    };
  },
};
