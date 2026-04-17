// ═══════════════════════════════════════════════════════════════════════
//  CURRICULUM.JS — CBC & 8-4-4 mapping, lesson planning, ERD schema
// ═══════════════════════════════════════════════════════════════════════

const Curriculum = {
  // Kenya curriculum frameworks
  frameworks: {
    '8-4-4': {
      name:'8-4-4 (Current)',
      description:'Primary (8) → Secondary (4) → University (4)',
      levels:{ primary:{years:8,age:'6–14'}, secondary:{years:4,age:'14–18'}, university:{years:4,age:'18+'} },
      assessment:{ CAT:'30%', midterm:'30%', exam:'40%' },
      grading:{ A:{min:80,points:12}, 'A-':{min:75,points:11}, 'B+':{min:70,points:10}, B:{min:65,points:9}, 'B-':{min:60,points:8}, 'C+':{min:55,points:7}, C:{min:50,points:6}, 'C-':{min:45,points:5}, 'D+':{min:40,points:4}, D:{min:35,points:3}, 'D-':{min:30,points:2}, E:{min:0,points:1} },
    },
    CBC: {
      name:'CBC (Competency-Based)',
      description:'Early years (PP1–PP2) → Lower primary (1–3) → Upper primary (4–6) → Junior secondary (7–9) → Senior secondary (10–12)',
      levels:{ earlyYears:{years:2}, lowerPrimary:{years:3}, upperPrimary:{years:3}, juniorSec:{years:3}, seniorSec:{years:3} },
      assessment:{ formative:'60%', summative:'40%' },
      strands:['Communication & Collaboration','Critical Thinking & Problem Solving','Imagination & Creativity','Citizenship','Digital Literacy','Learning to Learn','Self-Efficacy'],
    },
  },

  // Subject strands for CBC mapping
  cbcStrands: {
    Mathematics: ['Numbers','Algebra','Geometry','Measurement','Statistics & Probability'],
    English: ['Listening & Speaking','Reading','Writing','Grammar'],
    Kiswahili: ['Kusikiliza na Kuzungumza','Kusoma','Kuandika','Sarufi'],
    Biology: ['Cell Biology','Genetics','Ecology','Physiology'],
    Chemistry: ['Atomic Structure','Chemical Bonding','Organic Chemistry','Electrochemistry'],
    Physics: ['Mechanics','Waves','Electricity','Modern Physics'],
  },

  // Lesson plan template
  createLessonPlan(data) {
    const plan = {
      id: 'LP/'+Date.now(),
      teacher: data.teacher, subject: data.subject, form: data.form,
      topic: data.topic, subtopic: data.subtopic||'',
      date: data.date, duration: data.duration||40,
      objectives: data.objectives||[],
      resources: data.resources||[],
      activities: { introduction:'', development:'', conclusion:'' },
      assessment: data.assessment||'',
      homework: data.homework||'',
      framework: data.framework||'8-4-4',
      status: 'Draft',
      createdAt: new Date().toLocaleString(),
    };
    const plans = this.getPlans(data.teacher);
    plans.unshift(plan);
    try { localStorage.setItem('sa_lesson_plans_'+data.teacher, JSON.stringify(plans.slice(0,200))); } catch {}
    return plan;
  },

  getPlans(teacherId) {
    try { return JSON.parse(localStorage.getItem('sa_lesson_plans_'+teacherId)||'[]'); } catch { return []; }
  },

  savePlan(teacherId, planId, updates) {
    const plans = this.getPlans(teacherId);
    const idx = plans.findIndex(p=>p.id===planId);
    if(idx>=0) { plans[idx]={...plans[idx],...updates}; localStorage.setItem('sa_lesson_plans_'+teacherId, JSON.stringify(plans)); }
  },
};

// ── ERD SCHEMA DEFINITION ─────────────────────────────────────────────
const ERD_SCHEMA = {
  entities: [
    { name:'Student',       color:'#185FA5', fields:['id (PK)','name','form (FK→Class)','gender','dob','parent (FK→Parent)','phone','email','gpa','attendance','status','photo','enrolledAt'] },
    { name:'Parent',        color:'#27500A', fields:['id (PK)','name','childId (FK→Student)','phone','email','relationship','occupation'] },
    { name:'Teacher',       color:'#533AB7', fields:['id (PK)','staffId','name','subject (FK→Subject)','dept','tscNo','qualification','phone','email','classes','status','hiredAt'] },
    { name:'Class',         color:'#0F6E56', fields:['id (PK)','form','stream','classTeacherId (FK→Teacher)','capacity','enrolled','avgGpa','avgAttend','academicYear'] },
    { name:'Subject',       color:'#A32D2D', fields:['id (PK)','code','name','department','compulsory','color','framework'] },
    { name:'Grade',         color:'#BA7517', fields:['id (PK)','studentId (FK→Student)','subjectId (FK→Subject)','term','year','cat1','cat2','cat3','exam','total','grade','enteredBy (FK→Teacher)','enteredAt'] },
    { name:'Attendance',    color:'#185FA5', fields:['id (PK)','studentId (FK→Student)','classId (FK→Class)','date','period','subjectId (FK→Subject)','status','note','markedBy (FK→Teacher)'] },
    { name:'Fee',           color:'#0F6E56', fields:['id (PK)','studentId (FK→Student)','term','year','expected','paid','balance','status','lastPaymentId (FK→Payment)'] },
    { name:'Payment',       color:'#27500A', fields:['id (PK)','studentId (FK→Student)','amount','method','reference','receiptNo','term','date','recordedBy (FK→User)','status'] },
    { name:'Assignment',    color:'#533AB7', fields:['id (PK)','title','subjectId (FK→Subject)','form','teacherId (FK→Teacher)','dueDate','marks','instructions','resources','publishedAt'] },
    { name:'Submission',    color:'#A32D2D', fields:['id (PK)','assignmentId (FK→Assignment)','studentId (FK→Student)','content','fileUrl','submittedAt','score','feedback','markedBy (FK→Teacher)'] },
    { name:'Quiz',          color:'#BA7517', fields:['id (PK)','subjectId (FK→Subject)','form','teacherId (FK→Teacher)','questions (JSON)','duration','published','createdAt'] },
    { name:'QuizResult',    color:'#185FA5', fields:['id (PK)','quizId (FK→Quiz)','studentId (FK→Student)','answers (JSON)','score','pct','grade','duration','violations','submittedAt'] },
    { name:'Announcement',  color:'#0F6E56', fields:['id (PK)','title','body','category','audience','authorId (FK→User)','publishedAt'] },
    { name:'Message',       color:'#533AB7', fields:['id (PK)','fromId (FK→User)','toId (FK→User)','subject','body','sentAt','read','readAt','folder'] },
    { name:'LessonPlan',    color:'#A32D2D', fields:['id (PK)','teacherId (FK→Teacher)','subjectId (FK→Subject)','form','topic','subtopic','date','duration','objectives (JSON)','activities (JSON)','assessment','homework','status'] },
    { name:'LibraryLoan',   color:'#BA7517', fields:['id (PK)','bookId (FK→Book)','studentId (FK→Student)','borrowed','due','returned','returnedDate','fine','daysOverdue'] },
    { name:'Book',          color:'#185FA5', fields:['id (PK)','title','author','isbn','category','copies','available','shelf'] },
    { name:'User',          color:'#27500A', fields:['id (PK)','role (FK→Role)','name','email','phone','passwordHash','photo','lastLogin','twoFaEnabled','status'] },
    { name:'Role',          color:'#533AB7', fields:['id (PK)','name','permissions (JSON)','createdBy','createdAt'] },
    { name:'AuditLog',      color:'#0F6E56', fields:['id (PK)','userId (FK→User)','action','details','timestamp','device','ipAddress'] },
    { name:'Timetable',     color:'#A32D2D', fields:['id (PK)','classId (FK→Class)','day','period','time','subjectId (FK→Subject)','teacherId (FK→Teacher)','room','academicYear'] },
    { name:'ExamTimetable', color:'#BA7517', fields:['id (PK)','subjectId (FK→Subject)','date','day','time','forms','room','published'] },
    { name:'Transfer',      color:'#185FA5', fields:['id (PK)','studentId (FK→Student)','fromSchool','toSchool','reason','date','status','approvedBy'] },
    { name:'Notification',  color:'#27500A', fields:['id (PK)','userId (FK→User)','type','title','body','read','createdAt'] },
    { name:'FeeStructure',  color:'#533AB7', fields:['id (PK)','form','term','year','tuition','boarding','lunch','activity','pta','total','createdBy'] },
    { name:'LessonMaterial',color:'#A32D2D', fields:['id (PK)','teacherId (FK→Teacher)','subjectId (FK→Subject)','form','title','type','url','fileSize','uploadedAt','downloads'] },
  ],
  relationships: [
    { from:'Student',    to:'Class',       type:'M:1', label:'enrolled in' },
    { from:'Student',    to:'Parent',      type:'M:1', label:'belongs to' },
    { from:'Grade',      to:'Student',     type:'M:1', label:'for' },
    { from:'Grade',      to:'Subject',     type:'M:1', label:'in' },
    { from:'Grade',      to:'Teacher',     type:'M:1', label:'entered by' },
    { from:'Attendance', to:'Student',     type:'M:1', label:'for' },
    { from:'Attendance', to:'Class',       type:'M:1', label:'in' },
    { from:'Payment',    to:'Student',     type:'M:1', label:'by' },
    { from:'Assignment', to:'Teacher',     type:'M:1', label:'created by' },
    { from:'Assignment', to:'Subject',     type:'M:1', label:'for' },
    { from:'Submission', to:'Assignment',  type:'M:1', label:'submits' },
    { from:'Submission', to:'Student',     type:'M:1', label:'by' },
    { from:'Quiz',       to:'Teacher',     type:'M:1', label:'created by' },
    { from:'QuizResult', to:'Quiz',        type:'M:1', label:'for' },
    { from:'QuizResult', to:'Student',     type:'M:1', label:'by' },
    { from:'LibraryLoan',to:'Book',        type:'M:1', label:'borrows' },
    { from:'LibraryLoan',to:'Student',     type:'M:1', label:'by' },
    { from:'Message',    to:'User',        type:'M:1', label:'from→to' },
    { from:'AuditLog',   to:'User',        type:'M:1', label:'by' },
    { from:'Teacher',    to:'Subject',     type:'M:1', label:'teaches' },
    { from:'Teacher',    to:'Class',       type:'M:N', label:'class teacher of' },
    { from:'Timetable',  to:'Class',       type:'M:1', label:'for' },
    { from:'Timetable',  to:'Teacher',     type:'M:1', label:'taught by' },
    { from:'LessonPlan', to:'Teacher',     type:'M:1', label:'by' },
    { from:'Transfer',   to:'Student',     type:'M:1', label:'for' },
    { from:'User',       to:'Role',        type:'M:1', label:'has' },
  ],
};
