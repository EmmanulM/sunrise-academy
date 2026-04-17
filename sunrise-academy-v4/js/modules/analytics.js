// ═══════════════════════════════════════════════════════════════════════
//  ANALYTICS.JS  —  Advanced Analytics, KPIs, Report Builder, Export
// ═══════════════════════════════════════════════════════════════════════

const Analytics = {

  // ── SCHOOL KPIs ──────────────────────────────────────────────────────
  getKPIs() {
    const students = DB.students.filter(s => s.status !== 'Transferred' && s.status !== 'Dropped');
    const meanGPA   = parseFloat((students.reduce((a, s) => a + s.gpa, 0) / students.length).toFixed(2));
    const meanAtt   = Math.round(students.reduce((a, s) => a + s.attend, 0) / students.length);
    const passRate  = Math.round((students.filter(s => s.gpa >= 2.0).length / students.length) * 100);
    const atRiskPct = Math.round((students.filter(s => s.status === 'At risk').length / students.length) * 100);
    const byGender  = { M: students.filter(s => s.gender === 'M').length, F: students.filter(s => s.gender === 'F').length };
    const byForm    = { '1': 0, '2': 0, '3': 0, '4': 0 };
    students.forEach(s => { if (byForm[s.form[0]] !== undefined) byForm[s.form[0]]++; });

    return { totalStudents: students.length, meanGPA, meanAttendance: meanAtt, passRate,
      atRiskPct, byGender, byForm,
      meanScore: (meanGPA * 20).toFixed(1),
      grade: meanGPA >= 3.5 ? 'B+' : meanGPA >= 3.0 ? 'B' : meanGPA >= 2.5 ? 'C+' : 'C',
    };
  },

  // ── SUBJECT ANALYSIS ────────────────────────────────────────────────
  getSubjectAnalysis() {
    const classes = DB.classes;
    return CORE_SUBJECTS.map(subj => {
      const allAvg = classes.map(c => (c.subjectPerformance.find(s => s.subject === subj) || {avg:70}).avg);
      const schoolMean = Math.round(allAvg.reduce((a, b) => a + b, 0) / allAvg.length);
      const teachers   = DB.teachers.filter(t => t.subject === subj);
      return { subject: subj, schoolMean,
        grade: schoolMean >= 80 ? 'A' : schoolMean >= 70 ? 'B+' : schoolMean >= 60 ? 'B' : 'C+',
        passingClasses: allAvg.filter(a => a >= 50).length,
        color: subjectColor(subj),
        teachers: teachers.map(t => t.name).join(' / '),
      };
    });
  },

  // ── GENDER ANALYSIS ─────────────────────────────────────────────────
  getGenderAnalysis() {
    const male   = DB.students.filter(s => s.gender === 'M' && s.status !== 'Transferred');
    const female = DB.students.filter(s => s.gender === 'F' && s.status !== 'Transferred');
    const mGPA   = male.length   ? (male.reduce((a, s) => a + s.gpa, 0)   / male.length).toFixed(2)   : 0;
    const fGPA   = female.length ? (female.reduce((a, s) => a + s.gpa, 0) / female.length).toFixed(2) : 0;
    const mAtt   = male.length   ? Math.round(male.reduce((a, s) => a + s.attend, 0)   / male.length)   : 0;
    const fAtt   = female.length ? Math.round(female.reduce((a, s) => a + s.attend, 0) / female.length) : 0;
    return {
      male:   { count: male.length,   avgGPA: mGPA, avgAttend: mAtt },
      female: { count: female.length, avgGPA: fGPA, avgAttend: fAtt },
      total: male.length + female.length,
    };
  },

  // ── EXPORT TO CSV ────────────────────────────────────────────────────
  exportStudentsCSV() {
    const rows = [['Adm. No.','Name','Form','GPA','Attendance','Status','Gender','Parent','Phone']];
    DB.students.forEach(s => rows.push([s.id, s.name, s.form, s.gpa, s.attend+'%', s.status, s.gender==='M'?'Male':'Female', s.parent||'—', s.phone||'—']));
    this._downloadCSV(rows, 'students_report');
  },

  exportGradesCSV(classId) {
    const students = DB.students.filter(s => s.form === classId);
    const headers  = ['Adm. No.', 'Name', ...CORE_SUBJECTS, 'Mean Score', 'Mean Grade'];
    const rows     = [headers];
    students.forEach(s => {
      const grades = generateGrades(s.id);
      const mean   = Math.round(grades.reduce((a, g) => a + g.pct, 0) / grades.length);
      const grade  = mean >= 80 ? 'A' : mean >= 70 ? 'B+' : mean >= 60 ? 'B' : 'C+';
      rows.push([s.id, s.name, ...grades.map(g => g.pct), mean, grade]);
    });
    this._downloadCSV(rows, `grades_form_${classId}`);
  },

  exportAttendanceCSV(classId) {
    const students = DB.students.filter(s => s.form === classId);
    const records  = DB.classAttendance.filter(a => a.classId === classId);
    const headers  = ['Adm. No.', 'Name', ...records.map(r => r.date + ' ' + r.period)];
    const rows     = [headers];
    students.forEach(s => {
      const row = [s.id, s.name];
      records.forEach(r => { const rec = r.records.find(x => x.studentId === s.id); row.push(rec ? rec.status[0] : '—'); });
      rows.push(row);
    });
    this._downloadCSV(rows, `attendance_form_${classId}`);
  },

  _downloadCSV(rows, filename) {
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a'); a.href = url; a.download = filename + '_' + new Date().toISOString().split('T')[0] + '.csv'; a.click();
    URL.revokeObjectURL(url);
    toast(`Exported ${filename}.csv ✓`);
  },

  // ── CUSTOM REPORT BUILDER ────────────────────────────────────────────
  buildReport(config) {
    const { type, classId, subjectFilter, genderFilter, statusFilter } = config;
    let students = DB.students.filter(s => s.status !== 'Transferred');
    if (classId)      students = students.filter(s => s.form === classId);
    if (genderFilter) students = students.filter(s => (genderFilter === 'Male' ? s.gender === 'M' : s.gender === 'F'));
    if (statusFilter) students = students.filter(s => s.status === statusFilter);

    const data = students.map(s => {
      const grades = generateGrades(s.id);
      const filtered = subjectFilter ? grades.filter(g => g.subject === subjectFilter) : grades;
      const mean = filtered.length ? Math.round(filtered.reduce((a, g) => a + g.pct, 0) / filtered.length) : 0;
      return { ...s, grades: filtered, meanScore: mean, meanGrade: mean >= 80 ? 'A' : mean >= 70 ? 'B+' : mean >= 60 ? 'B' : mean >= 50 ? 'C' : 'D' };
    });

    return { config, data, generatedAt: new Date().toLocaleString(),
      summary: {
        total: data.length,
        mean: data.length ? Math.round(data.reduce((a, d) => a + d.meanScore, 0) / data.length) : 0,
        passing: data.filter(d => d.meanScore >= 50).length,
      },
    };
  },
};
