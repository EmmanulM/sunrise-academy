// ═══════════════════════════════════════════════════════════════════════
//  DATA.JS  —  Single source of truth for all school data
//  Sunrise Academy Portal  •  Kenya Secondary School System
// ═══════════════════════════════════════════════════════════════════════

// ── localStorage helpers ───────────────────────────────────────────────
const ls = {
  get(k, fb) { try { const v = localStorage.getItem('sa_' + k); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v)  { try { localStorage.setItem('sa_' + k, JSON.stringify(v)); } catch {} },
  del(k)     { try { localStorage.removeItem('sa_' + k); } catch {} },
};

// ── SUBJECTS  (Kenya 8-4-4 / CBC Secondary) ────────────────────────────
const SUBJECTS = [
  { code:'MTH', name:'Mathematics',             dept:'Mathematics',       color:'#185FA5', compulsory:true  },
  { code:'ENG', name:'English',                 dept:'Languages',         color:'#3B6D11', compulsory:true  },
  { code:'KIS', name:'Kiswahili',               dept:'Languages',         color:'#BA7517', compulsory:true  },
  { code:'BIO', name:'Biology',                 dept:'Sciences',          color:'#0F6E56', compulsory:false },
  { code:'CHE', name:'Chemistry',               dept:'Sciences',          color:'#533AB7', compulsory:false },
  { code:'PHY', name:'Physics',                 dept:'Sciences',          color:'#A32D2D', compulsory:false },
  { code:'HST', name:'History & Government',    dept:'Humanities',        color:'#633806', compulsory:false },
  { code:'GEO', name:'Geography',               dept:'Humanities',        color:'#0C447C', compulsory:false },
  { code:'CRE', name:'Christian Religious Edu', dept:'Humanities',        color:'#27500A', compulsory:false },
  { code:'BST', name:'Business Studies',        dept:'Business & ICT',    color:'#3C3489', compulsory:false },
  { code:'AGR', name:'Agriculture',             dept:'Practical',         color:'#085041', compulsory:false },
  { code:'HME', name:'Home Science',            dept:'Practical',         color:'#993556', compulsory:false },
  { code:'ART', name:'Art & Design',            dept:'Creative Arts',     color:'#BA7517', compulsory:false },
  { code:'MUS', name:'Music',                   dept:'Creative Arts',     color:'#A32D2D', compulsory:false },
  { code:'PHE', name:'Physical Education',      dept:'PE',                color:'#0F6E56', compulsory:false },
  { code:'ICT', name:'Computer Studies',        dept:'Business & ICT',    color:'#185FA5', compulsory:false },
  { code:'FRE', name:'French',                  dept:'Languages',         color:'#0C447C', compulsory:false },
];

const SUBJECT_NAMES = SUBJECTS.map(s => s.name);
const CORE_SUBJECTS  = SUBJECTS.filter(s => s.compulsory || ['Biology','Chemistry','Physics','History & Government','Geography','Christian Religious Edu','Business Studies'].includes(s.name)).map(s => s.name);
const subjectColor  = (name) => (SUBJECTS.find(s => s.name === name) || {}).color || '#185FA5';

// ── TEACHERS  (35 staff — 2 per subject + admin) ──────────────────────
const TEACHERS_DEFAULT = [
  // Languages
  { id:'ST/001',staffId:'staff01',name:'Mr. John Mwangi',       dept:'Languages',    subject:'English',                 tscNo:'TSC/0234501',qual:'B.Ed. English Language & Literature',      phone:'0711000001',email:'j.mwangi@sunrise.ac.ke',   classes:'3A,3B,4A',        status:'Active' },
  { id:'ST/002',staffId:'staff02',name:'Ms. Alice Wambui',      dept:'Languages',    subject:'English',                 tscNo:'TSC/0234502',qual:'M.Ed. Curriculum & Instruction (English)', phone:'0711000002',email:'a.wambui@sunrise.ac.ke',   classes:'1A,1B,2A,2B,4C',  status:'Active' },
  { id:'ST/003',staffId:'staff03',name:'Mr. Peter Otieno',      dept:'Languages',    subject:'Kiswahili',               tscNo:'TSC/0234503',qual:'B.Ed. Kiswahili',                          phone:'0711000003',email:'p.otieno@sunrise.ac.ke',   classes:'1A,2A,3A,4A',     status:'Active' },
  { id:'ST/004',staffId:'staff04',name:'Ms. Fatuma Hassan',     dept:'Languages',    subject:'Kiswahili',               tscNo:'TSC/0234504',qual:'Diploma in Education (Kiswahili)',         phone:'0711000004',email:'f.hassan@sunrise.ac.ke',   classes:'1B,2B,3B,4C',     status:'Active' },
  { id:'ST/005',staffId:'staff05',name:'Ms. Isabelle Mburu',    dept:'Languages',    subject:'French',                  tscNo:'TSC/0234505',qual:'B.Ed. French',                             phone:'0711000005',email:'i.mburu@sunrise.ac.ke',    classes:'3A,3B,4A',        status:'Active' },
  { id:'ST/006',staffId:'staff06',name:'Mr. Jean-Claude Mutua', dept:'Languages',    subject:'French',                  tscNo:'TSC/0234506',qual:'M.A. French Language & Literature',        phone:'0711000006',email:'jc.mutua@sunrise.ac.ke',   classes:'1A,1B,2A,2B,4C',  status:'Active' },
  // Mathematics
  { id:'ST/007',staffId:'staff07',name:'Mr. Daniel Kimani',     dept:'Mathematics',  subject:'Mathematics',             tscNo:'TSC/0234507',qual:'B.Sc. Mathematics & B.Ed.',               phone:'0711000007',email:'d.kimani@sunrise.ac.ke',   classes:'3A,3B,4A',        status:'Active' },
  { id:'ST/008',staffId:'staff08',name:'Ms. Grace Njeri',       dept:'Mathematics',  subject:'Mathematics',             tscNo:'TSC/0234508',qual:'M.Sc. Mathematics Education',             phone:'0711000008',email:'g.njeri@sunrise.ac.ke',    classes:'1A,1B,2A,2B,4C',  status:'Active' },
  // Sciences
  { id:'ST/009',staffId:'staff09',name:'Ms. Janet Achieng',     dept:'Sciences',     subject:'Biology',                 tscNo:'TSC/0234509',qual:'B.Sc. Biology & B.Ed.',                   phone:'0711000009',email:'j.achieng@sunrise.ac.ke',  classes:'1A,1B,2A',        status:'Active' },
  { id:'ST/010',staffId:'staff10',name:'Mr. Samuel Njuguna',    dept:'Sciences',     subject:'Biology',                 tscNo:'TSC/0234510',qual:'M.Sc. Biological Sciences',               phone:'0711000010',email:'s.njuguna@sunrise.ac.ke',  classes:'2B,3A,3B,4A,4C',  status:'Active' },
  { id:'ST/011',staffId:'staff11',name:'Mr. Robert Ochieng',    dept:'Sciences',     subject:'Chemistry',               tscNo:'TSC/0234511',qual:'B.Sc. Chemistry & B.Ed.',                 phone:'0711000011',email:'r.ochieng@sunrise.ac.ke',  classes:'1A,2A,3A',        status:'Active' },
  { id:'ST/012',staffId:'staff12',name:'Ms. Lydia Kariuki',     dept:'Sciences',     subject:'Chemistry',               tscNo:'TSC/0234512',qual:'M.Sc. Chemistry Education',               phone:'0711000012',email:'l.kariuki@sunrise.ac.ke',  classes:'1B,2B,3B,4A,4C',  status:'Active' },
  { id:'ST/013',staffId:'staff13',name:'Mr. Victor Otieno',     dept:'Sciences',     subject:'Physics',                 tscNo:'TSC/0234513',qual:'B.Sc. Physics & B.Ed.',                   phone:'0711000013',email:'v.otieno@sunrise.ac.ke',   classes:'2A,3A,3B,4A',     status:'Active' },
  { id:'ST/014',staffId:'staff14',name:'Ms. Mary Wanjiku',      dept:'Sciences',     subject:'Physics',                 tscNo:'TSC/0234514',qual:'M.Sc. Physics',                            phone:'0711000014',email:'m.wanjiku@sunrise.ac.ke',  classes:'1A,1B,2B,4C',     status:'Active' },
  // Humanities
  { id:'ST/015',staffId:'staff15',name:'Mr. Peter Mwenda',      dept:'Humanities',   subject:'History & Government',    tscNo:'TSC/0234515',qual:'B.Ed. History & Government',               phone:'0711000015',email:'p.mwenda@sunrise.ac.ke',   classes:'1A,2A,3A,4A',     status:'Active' },
  { id:'ST/016',staffId:'staff16',name:'Ms. Rachel Naliaka',    dept:'Humanities',   subject:'History & Government',    tscNo:'TSC/0234516',qual:'M.Ed. Social Studies',                     phone:'0711000016',email:'r.naliaka@sunrise.ac.ke',  classes:'1B,2B,3B,4C',     status:'Active' },
  { id:'ST/017',staffId:'staff17',name:'Ms. Susan Mutua',       dept:'Humanities',   subject:'Geography',               tscNo:'TSC/0234517',qual:'B.Ed. Geography',                          phone:'0711000017',email:'s.mutua@sunrise.ac.ke',    classes:'1A,1B,2A,2B,3A',  status:'Active' },
  { id:'ST/018',staffId:'staff18',name:'Mr. Kevin Onyango',     dept:'Humanities',   subject:'Geography',               tscNo:'TSC/0234518',qual:'M.Sc. Geography',                          phone:'0711000018',email:'k.onyango@sunrise.ac.ke',  classes:'3B,4A,4C',        status:'Active' },
  { id:'ST/019',staffId:'staff19',name:'Mr. David Mwaura',      dept:'Humanities',   subject:'Christian Religious Edu', tscNo:'TSC/0234519',qual:'B.Ed. Christian Religious Education',      phone:'0711000019',email:'d.mwaura@sunrise.ac.ke',   classes:'1A,2A,3A,4A',     status:'Active' },
  { id:'ST/020',staffId:'staff20',name:'Ms. Grace Chebet',      dept:'Humanities',   subject:'Christian Religious Edu', tscNo:'TSC/0234520',qual:'M.Ed. Religious Studies',                  phone:'0711000020',email:'g.chebet@sunrise.ac.ke',   classes:'1B,2B,3B,4C',     status:'Active' },
  // Business & ICT
  { id:'ST/021',staffId:'staff21',name:'Mr. Michael Odhiambo',  dept:'Business & ICT',subject:'Business Studies',       tscNo:'TSC/0234521',qual:'B.Ed. Business Studies',                  phone:'0711000021',email:'m.odhiambo@sunrise.ac.ke', classes:'3A,3B,4A',        status:'Active' },
  { id:'ST/022',staffId:'staff22',name:'Ms. Naomi Wairimu',     dept:'Business & ICT',subject:'Business Studies',       tscNo:'TSC/0234522',qual:'MBA & B.Ed.',                              phone:'0711000022',email:'n.wairimu@sunrise.ac.ke',  classes:'2A,2B,4C',        status:'Active' },
  { id:'ST/023',staffId:'staff23',name:'Mr. Kevin Njuguna',     dept:'Business & ICT',subject:'Computer Studies',       tscNo:'TSC/0234523',qual:'B.Sc. Computer Science & B.Ed.',          phone:'0711000023',email:'k.njuguna@sunrise.ac.ke',  classes:'1A,2A,3A,4A',     status:'Active' },
  { id:'ST/024',staffId:'staff24',name:'Ms. Stella Njeri',      dept:'Business & ICT',subject:'Computer Studies',       tscNo:'TSC/0234524',qual:'M.Sc. ICT in Education',                  phone:'0711000024',email:'s.njeri@sunrise.ac.ke',    classes:'1B,2B,3B,4C',     status:'Active' },
  // Practical
  { id:'ST/025',staffId:'staff25',name:'Mr. Francis Mwikali',   dept:'Practical',    subject:'Agriculture',             tscNo:'TSC/0234525',qual:'B.Sc. Agriculture & B.Ed.',               phone:'0711000025',email:'f.mwikali@sunrise.ac.ke',  classes:'1A,1B,2A',        status:'Active' },
  { id:'ST/026',staffId:'staff26',name:'Ms. Angela Atieno',     dept:'Practical',    subject:'Agriculture',             tscNo:'TSC/0234526',qual:'Diploma in Agriculture Education',         phone:'0711000026',email:'a.atieno@sunrise.ac.ke',   classes:'2B,3A,3B',        status:'Active' },
  { id:'ST/027',staffId:'staff27',name:'Ms. Sarah Chepkemoi',   dept:'Practical',    subject:'Home Science',            tscNo:'TSC/0234527',qual:'B.Ed. Home Science',                      phone:'0711000027',email:'s.chepkemoi@sunrise.ac.ke',classes:'1A,1B,2A,2B',     status:'Active' },
  { id:'ST/028',staffId:'staff28',name:'Mr. Daniel Kiptoo',     dept:'Practical',    subject:'Home Science',            tscNo:'TSC/0234528',qual:'Diploma in Home Science',                 phone:'0711000028',email:'d.kiptoo@sunrise.ac.ke',   classes:'3A,3B,4A,4C',     status:'Active' },
  // Creative Arts
  { id:'ST/029',staffId:'staff29',name:'Ms. Carol Wangari',     dept:'Creative Arts',subject:'Art & Design',            tscNo:'TSC/0234529',qual:'B.Ed. Fine Arts',                          phone:'0711000029',email:'c.wangari@sunrise.ac.ke',  classes:'1A,2A,3A,4A',     status:'Active' },
  { id:'ST/030',staffId:'staff30',name:'Mr. Joseph Oloo',       dept:'Creative Arts',subject:'Art & Design',            tscNo:'TSC/0234530',qual:'Diploma in Visual Arts',                   phone:'0711000030',email:'j.oloo@sunrise.ac.ke',     classes:'1B,2B,3B,4C',     status:'Active' },
  { id:'ST/031',staffId:'staff31',name:'Mr. James Kariuki',     dept:'Creative Arts',subject:'Music',                   tscNo:'TSC/0234531',qual:'B.Ed. Music',                              phone:'0711000031',email:'j.kariuki@sunrise.ac.ke',  classes:'1A,1B,2A,2B',     status:'Active' },
  { id:'ST/032',staffId:'staff32',name:'Ms. Faith Nyambura',    dept:'Creative Arts',subject:'Music',                   tscNo:'TSC/0234532',qual:'Diploma in Music Education',               phone:'0711000032',email:'f.nyambura@sunrise.ac.ke', classes:'3A,3B,4A,4C',     status:'Active' },
  // PE
  { id:'ST/033',staffId:'staff33',name:'Mr. Brian Odhiambo',    dept:'PE',           subject:'Physical Education',      tscNo:'TSC/0234533',qual:'B.Ed. Physical Education & Sports',       phone:'0711000033',email:'b.odhiambo@sunrise.ac.ke', classes:'1A,1B,2A,2B',     status:'Active' },
  { id:'ST/034',staffId:'staff34',name:'Ms. Chebet Rotich',     dept:'PE',           subject:'Physical Education',      tscNo:'TSC/0234534',qual:'Diploma in Physical Education',            phone:'0711000034',email:'c.rotich@sunrise.ac.ke',   classes:'3A,3B,4A,4C',     status:'Active' },
  // Administration
  { id:'ST/035',staffId:'staff35',name:'Ms. Wanjiru Kamau',     dept:'Administration',subject:'',                       tscNo:'TSC/0234535',qual:'M.Ed. Educational Administration',        phone:'0711000035',email:'w.kamau@sunrise.ac.ke',    classes:'—',               status:'Active' },
];

// ── STUDENTS  (10 per class × 8 classes = 80 students) ────────────────
const STUDENTS_RAW = {
  '1A':[ {n:'Odhiambo Kevin', g:'M',p:'Mr. Odhiambo', ph:'0712001001',dob:'2012-01-15'},  {n:'Wambui Grace',     g:'F',p:'Mrs. Wambui',   ph:'0712001002',dob:'2012-03-22'},
         {n:'Mutua James',    g:'M',p:'Mr. Mutua',     ph:'0712001003',dob:'2012-05-10'},  {n:'Achieng Diana',   g:'F',p:'Mrs. Achieng',  ph:'0712001004',dob:'2011-11-30'},
         {n:'Kariuki Peter',  g:'M',p:'Mr. Kariuki',   ph:'0712001005',dob:'2012-07-18'},  {n:'Onyango Mercy',   g:'F',p:'Mrs. Onyango',  ph:'0712001006',dob:'2012-02-05'},
         {n:'Gitau Samuel',   g:'M',p:'Mr. Gitau',     ph:'0712001007',dob:'2011-09-14'},  {n:'Chebet Sharon',   g:'F',p:'Mrs. Chebet',   ph:'0712001008',dob:'2012-04-25'},
         {n:"Ndung'u Brian",  g:'M',p:"Mr. Ndung'u",   ph:'0712001009',dob:'2012-06-08'},  {n:'Awino Patricia',  g:'F',p:'Mrs. Awino',    ph:'0712001010',dob:'2011-12-20'}],
  '1B':[ {n:'Kamau Dennis',   g:'M',p:'Mr. Kamau',     ph:'0712002001',dob:'2012-02-14'},  {n:'Njeri Caroline',  g:'F',p:'Mrs. Njeri',    ph:'0712002002',dob:'2012-04-08'},
         {n:'Otieno Victor',  g:'M',p:'Mr. Otieno',    ph:'0712002003',dob:'2011-10-22'},  {n:'Muthoni Ruth',    g:'F',p:'Mrs. Muthoni',  ph:'0712002004',dob:'2012-01-30'},
         {n:'Kibet Collins',  g:'M',p:'Mr. Kibet',     ph:'0712002005',dob:'2012-07-05'},  {n:'Auma Brenda',     g:'F',p:'Mrs. Auma',     ph:'0712002006',dob:'2012-03-16'},
         {n:'Ngugi Michael',  g:'M',p:'Mr. Ngugi',     ph:'0712002007',dob:'2011-08-28'},  {n:'Chepkemoi Ann',   g:'F',p:'Mrs. Chepkemoi',ph:'0712002008',dob:'2012-05-11'},
         {n:'Omondi Felix',   g:'M',p:'Mr. Omondi',    ph:'0712002009',dob:'2012-09-03'},  {n:'Wanjiku Lydia',   g:'F',p:'Mrs. Wanjiku',  ph:'0712002010',dob:'2011-11-17'}],
  '2A':[ {n:'Oloo Faith',     g:'F',p:'Mrs. Oloo',     ph:'0712003001',dob:'2011-04-12'},  {n:'Njoroge Peris',   g:'F',p:'Mr. Njoroge',   ph:'0712003002',dob:'2011-09-25'},
         {n:'Mutiso Alex',    g:'M',p:'Mr. Mutiso',    ph:'0712003003',dob:'2011-06-18'},  {n:'Chemutai Sandra', g:'F',p:'Mrs. Chemutai', ph:'0712003004',dob:'2011-02-27'},
         {n:'Ongeri Ronald',  g:'M',p:'Mr. Ongeri',    ph:'0712003005',dob:'2011-08-03'},  {n:'Wangari Vivian',  g:'F',p:'Mrs. Wangari',  ph:'0712003006',dob:'2010-12-15'},
         {n:'Ochieng Paul',   g:'M',p:'Mr. Ochieng',   ph:'0712003007',dob:'2011-03-29'},  {n:'Kathambi Tracy',  g:'F',p:'Mrs. Kathambi', ph:'0712003008',dob:'2011-07-07'},
         {n:'Mwenda Isaac',   g:'M',p:'Mr. Mwenda',    ph:'0712003009',dob:'2011-05-21'},  {n:'Akinyi Josephine',g:'F',p:'Mrs. Akinyi',   ph:'0712003010',dob:'2010-11-09'}],
  '2B':[ {n:'Karanja David',  g:'M',p:'Mr. Karanja',   ph:'0712004001',dob:'2011-01-14'},  {n:'Wairimu Stella',  g:'F',p:'Mrs. Wairimu',  ph:'0712004002',dob:'2011-06-20'},
         {n:'Odero Stephen',  g:'M',p:'Mr. Odero',     ph:'0712004003',dob:'2011-03-08'},  {n:'Cherotich Eunice',g:'F',p:'Mrs. Cherotich',ph:'0712004004',dob:'2010-09-16'},
         {n:'Macharia Tony',  g:'M',p:'Mr. Macharia',  ph:'0712004005',dob:'2011-11-24'},  {n:'Adhiambo Lorna',  g:'F',p:'Mrs. Adhiambo', ph:'0712004006',dob:'2011-04-02'},
         {n:'Muriuki Robert', g:'M',p:'Mr. Muriuki',   ph:'0712004007',dob:'2010-08-13'},  {n:'Chepngeno Irene', g:'F',p:'Mrs. Chepngeno',ph:'0712004008',dob:'2011-02-28'},
         {n:'Ouma Patrick',   g:'M',p:'Mr. Ouma',      ph:'0712004009',dob:'2011-07-19'},  {n:'Njambi Tabitha',  g:'F',p:'Mrs. Njambi',   ph:'0712004010',dob:'2010-10-31'}],
  '3A':[ {n:'Korir Emmanuel', g:'M',p:'Mr. Korir',     ph:'0712005001',dob:'2010-05-06'},  {n:'Wanjala Esther',  g:'F',p:'Mrs. Wanjala',  ph:'0712005002',dob:'2010-08-22'},
         {n:'Mbugua Alfred',  g:'M',p:'Mr. Mbugua',    ph:'0712005003',dob:'2010-03-17'},  {n:'Achieng Mercy',   g:'F',p:'Mrs. Achieng',  ph:'0712005004',dob:'2010-11-04'},
         {n:'Kibe Gerald',    g:'M',p:'Mr. Kibe',      ph:'0712005005',dob:'2010-01-29'},  {n:'Chebet Winnie',   g:'F',p:'Mrs. Chebet',   ph:'0712005006',dob:'2010-06-13'},
         {n:'Onyango Lewis',  g:'M',p:'Mr. Onyango',   ph:'0712005007',dob:'2010-09-25'},  {n:'Mutheu Joyce',    g:'F',p:'Mrs. Mutheu',   ph:'0712005008',dob:'2010-04-08'},
         {n:'Nganga Clinton', g:'M',p:'Mr. Nganga',    ph:'0712005009',dob:'2010-07-16'},  {n:'Auma Christine',  g:'F',p:'Mrs. Auma',     ph:'0712005010',dob:'2010-02-01'}],
  '3B':[ {n:'James Doe',      g:'M',p:'Mr. Doe',       ph:'0712006001',dob:'2010-03-15'},  {n:'Akinyi Sarah',    g:'F',p:'Mrs. Akinyi',   ph:'0712006002',dob:'2010-07-22'},
         {n:'Mwangi Brian',   g:'M',p:'Mr. Mwangi',    ph:'0712006003',dob:'2009-11-05'},  {n:'Otieno Carol',    g:'F',p:'Mrs. Otieno',   ph:'0712006004',dob:'2010-01-18'},
         {n:'Kamau David',    g:'M',p:'Mr. Kamau',     ph:'0712006005',dob:'2009-08-30'},  {n:'Weru Susan',      g:'F',p:'Mrs. Weru',     ph:'0712006006',dob:'2010-05-14'},
         {n:'Njenga Collins', g:'M',p:'Mr. Njenga',    ph:'0712006007',dob:'2010-02-28'},  {n:'Atieno Pauline',  g:'F',p:'Mrs. Atieno',   ph:'0712006008',dob:'2009-10-11'},
         {n:'Mutuku Francis', g:'M',p:'Mr. Mutuku',    ph:'0712006009',dob:'2010-04-03'},  {n:'Cheptoo Gladys',  g:'F',p:'Mrs. Cheptoo',  ph:'0712006010',dob:'2009-12-19'}],
  '4A':[ {n:'Odhiambo Charles',g:'M',p:'Mr. Odhiambo',ph:'0712007001',dob:'2009-04-18'}, {n:'Waithera Judy',   g:'F',p:'Mrs. Waithera', ph:'0712007002',dob:'2009-07-04'},
         {n:'Muthama George', g:'M',p:'Mr. Muthama',   ph:'0712007003',dob:'2009-01-22'},  {n:'Chelangat Hellen',g:'F',p:'Mrs. Chelangat',ph:'0712007004',dob:'2009-09-30'},
         {n:'Mugo Simon',     g:'M',p:'Mr. Mugo',      ph:'0712007005',dob:'2008-12-06'},  {n:'Awuor Christine', g:'F',p:'Mrs. Awuor',    ph:'0712007006',dob:'2009-03-15'},
         {n:'Githinji Vincent',g:'M',p:'Mr. Githinji', ph:'0712007007',dob:'2009-06-27'},  {n:'Chelagat Priscilla',g:'F',p:'Mrs. Chelagat',ph:'0712007008',dob:'2008-11-08'},
         {n:'Owino Benedict', g:'M',p:'Mr. Owino',     ph:'0712007009',dob:'2009-02-14'},  {n:'Kihara Millicent',g:'F',p:'Mrs. Kihara',   ph:'0712007010',dob:'2009-05-21'}],
  '4C':[ {n:'Wanjiku James',  g:'M',p:'Mrs. Wanjiku',  ph:'0712008001',dob:'2008-12-08'},  {n:'Kipchoge Mark',   g:'M',p:'Mr. Kipchoge',  ph:'0712008002',dob:'2009-02-19'},
         {n:'Atieno Rose',    g:'F',p:'Mrs. Atieno',   ph:'0712008003',dob:'2009-05-07'},  {n:'Munyao Nelson',   g:'M',p:'Mr. Munyao',    ph:'0712008004',dob:'2008-10-23'},
         {n:'Chemos Cynthia', g:'F',p:'Mrs. Chemos',   ph:'0712008005',dob:'2009-01-16'},  {n:'Opiyo Fredrick',  g:'M',p:'Mr. Opiyo',     ph:'0712008006',dob:'2009-04-29'},
         {n:'Wangui Purity',  g:'F',p:'Mrs. Wangui',   ph:'0712008007',dob:'2008-08-12'},  {n:'Koech Leonard',   g:'M',p:'Mr. Koech',     ph:'0712008008',dob:'2009-03-05'},
         {n:'Auma Beatrice',  g:'F',p:'Mrs. Auma',     ph:'0712008009',dob:'2009-06-18'},  {n:'Njuguna Wesley',  g:'M',p:'Mr. Njuguna',   ph:'0712008010',dob:'2008-09-24'}],
};

// ── BUILD STUDENT LIST ─────────────────────────────────────────────────
function buildStudents() {
  const GPAs = [3.8,3.5,3.2,4.0,2.4,3.7,3.1,3.6,2.9,3.3,3.4,3.9,2.8,3.6,3.0,3.7,2.5,3.8,3.2,3.5,3.6,3.3,3.8,3.1,3.4];
  const ATTs = [96,98,88,99,72,94,85,91,78,87,92,97,75,93,84,96,70,95,82,90,93,88,97,76,91];
  const out = [];
  let idx = 1;
  ['1A','1B','2A','2B','3A','3B','4A','4C'].forEach(cls => {
    STUDENTS_RAW[cls].forEach(s => {
      const id  = 'SA/' + String(idx).padStart(3,'0');
      const gpa = GPAs[idx % GPAs.length];
      const att = ATTs[idx % ATTs.length];
      const ini = s.n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
      out.push({ id, name:s.n, form:cls, gpa, attend:att,
        status: att < 75 ? 'At risk' : 'Active',
        dob:s.dob, gender:s.g, parent:s.p, phone:s.ph,
        email: id.replace('/','').toLowerCase()+'@sunrise.ac.ke',
        initials:ini, photo:'' });
      idx++;
    });
  });
  return out;
}

// ── GENERATE GRADES PER STUDENT ────────────────────────────────────────
// Subjects per form level (Kenya curriculum)
const FORM_SUBJECTS = {
  1: ['Mathematics','English','Kiswahili','Biology','History & Government','Geography','Christian Religious Edu','Computer Studies','Agriculture','Home Science','Physical Education'],
  2: ['Mathematics','English','Kiswahili','Biology','History & Government','Geography','Christian Religious Edu','Computer Studies','Agriculture','Home Science','Physical Education'],
  3: ['Mathematics','English','Kiswahili','Biology','Chemistry','Physics','History & Government','Geography','Christian Religious Edu','Business Studies','Computer Studies'],
  4: ['Mathematics','English','Kiswahili','Biology','Chemistry','Physics','History & Government','Geography','Christian Religious Edu','Business Studies','Computer Studies'],
};

function getStudentSubjects(studentId) {
  const s = DB.students.find(x => x.id === studentId);
  if (!s) return CORE_SUBJECTS;
  const form = parseInt(s.form[0]) || 3;
  return FORM_SUBJECTS[form] || CORE_SUBJECTS;
}

function generateGrades(studentId) {
  const s = DB.students.find(x => x.id === studentId);
  if (!s) return [];

  // Check for teacher-entered grades first
  const saved = ls.get('grades_' + studentId, null);
  if (saved && saved.length) return saved;

  // Handle zero GPA (newly enrolled student — no grades yet)
  if (!s.gpa || s.gpa === 0) {
    const subjects = FORM_SUBJECTS[parseInt(s.form?.[0])||3] || CORE_SUBJECTS;
    return subjects.map(subj => ({
      subject:subj, grade:'—', pct:0, color:subjectColor(subj),
      cat1:0, cat2:0, cat3:0, exam:0, teacher:'—',
      remarks:'No grades recorded yet',
    }));
  }

  const base = Math.round(s.gpa * 18);
  const form  = parseInt(s.form[0]) || 3;
  const subjects = FORM_SUBJECTS[form] || CORE_SUBJECTS;
  const offsets = { Mathematics:2, English:1, Kiswahili:0, Biology:-1, Chemistry:-2, Physics:-3, 'History & Government':1, Geography:0, 'Christian Religious Edu':2, 'Business Studies':1, 'Computer Studies':0, Agriculture:1, 'Home Science':2, 'Physical Education':3 };
  return subjects.map(subj => {
    const off = offsets[subj] || 0;
    const seed = (parseInt(studentId.replace(/\D/g,''),10)||1) % 11;
    const pct = Math.min(99, Math.max(40, base + off + seed - 5));
    const g = pct>=80?'A':pct>=75?'A-':pct>=70?'B+':pct>=65?'B':pct>=60?'B-':pct>=55?'C+':pct>=50?'C':pct>=45?'C-':'D+';
    const teachers = TEACHERS_DEFAULT.filter(t => t.subject === subj);
    const teacher  = teachers[form % 2 === 0 ? 1 : 0]?.name || teachers[0]?.name || '—';
    const cat1 = Math.min(30, Math.max(10, Math.round(pct * 0.3)));
    const cat2 = Math.min(30, Math.max(10, Math.round(pct * 0.3) + 1));
    const cat3 = Math.min(30, Math.max(10, Math.round(pct * 0.3) - 1));
    const exam = Math.min(40, Math.max(12, Math.round(pct * 0.4)));
    return { subject:subj, grade:g, pct, color:subjectColor(subj), cat1, cat2, cat3, exam, teacher,
      remarks: pct>=80?'Excellent work. Keep it up!':pct>=70?'Good performance. Room to improve.':pct>=60?'Satisfactory. More effort needed.':'Needs significant improvement.' };
  });
}

// ── TIMETABLE GENERATOR ────────────────────────────────────────────────
function buildTimetable(form) {
  const f = parseInt(form[0]);
  const color = { Mathematics:'tt-math', English:'tt-eng', Kiswahili:'tt-kis',
    Biology:'tt-sci', Chemistry:'tt-sci', Physics:'tt-sci',
    'History & Government':'tt-hist', Geography:'tt-geo',
    'Christian Religious Edu':'tt-cre', 'Business Studies':'tt-bst',
    'Computer Studies':'tt-ict', Agriculture:'tt-agr',
    'Home Science':'tt-hme', 'Art & Design':'tt-art',
    Music:'tt-mus', 'Physical Education':'tt-pe', French:'tt-fre' };
  const rooms = (s) => ({ Mathematics:`B${f}${form[1]}`, English:`A0${f}`, Kiswahili:`A0${f+1}`,
    Biology:'Bio Lab', Chemistry:'Chem Lab', Physics:'Phys Lab',
    'History & Government':`H0${f}`, Geography:`G0${f}`,
    'Christian Religious Edu':`R0${f}`, 'Business Studies':'BST',
    'Computer Studies':'ICT Lab', Agriculture:'Farm Block',
    'Home Science':'Home Sc.', 'Art & Design':'Art Room',
    Music:'Music Room', 'Physical Education':'Field', French:`Fr0${f}` })[s] || '—';
  const slot = (s) => [color[s]||'tt-math', s, rooms(s)];
  const f1core  = ['Mathematics','English','Kiswahili','Biology','Computer Studies','Agriculture','Home Science','Physical Education','Christian Religious Edu','French'];
  const f3core  = ['Mathematics','English','Kiswahili','Biology','Chemistry','Physics','History & Government','Geography','Business Studies','Computer Studies'];
  const core = (f <= 2) ? f1core : f3core;
  const days = ['Mon','Tue','Wed','Thu','Fri'];
  const periods = ['08:00–09:00','09:00–10:00','10:00–11:00','11:30–12:30','12:30–13:30','14:00–15:00','15:00–16:00'];
  // Distribute subjects across days — simple rotation
  const schedule = [];
  periods.forEach((time, pi) => {
    const row = { time };
    days.forEach((d, di) => { row[d] = slot(core[(pi + di * 2) % core.length]); });
    schedule.push(row);
  });
  return schedule;
}

// ── CLASS PERFORMANCE ──────────────────────────────────────────────────
function buildClassPerformance(classId) {
  const students = buildStudents().filter(s => s.form === classId);
  const avgGpa   = parseFloat((students.reduce((a,s) => a+s.gpa,0)/students.length).toFixed(1));
  const avgAtt   = Math.round(students.reduce((a,s) => a+s.attend,0)/students.length);
  return {
    avgGpa, avgAttend: avgAtt,
    subjectPerformance: CORE_SUBJECTS.map((subj, i) => {
      const avgs = { '1A':[78,82,75,74,70,68,76,79,72,80],'1B':[75,79,72,70,68,65,73,76,70,77],'2A':[80,79,76,85,72,70,72,79,74,78],'2B':[76,75,73,72,68,66,70,74,68,75],'3A':[82,80,78,79,76,74,80,78,76,82],'3B':[91,84,80,76,79,74,81,77,75,80],'4A':[79,78,76,77,74,76,79,75,73,80],'4C':[72,76,70,73,68,70,68,72,66,75] };
      const avg = (avgs[classId]||avgs['3B'])[i]||75;
      const teachers = TEACHERS_DEFAULT.filter(t => t.subject === subj);
      return { subject:subj, avg, grade:avg>=80?'A':avg>=75?'A-':avg>=70?'B+':avg>=65?'B':'C+',
        teacher1: teachers[0]?.name||'—', teacher2: teachers[1]?.name||'—' };
    }),
  };
}

// ── CLASS TEACHERS ASSIGNMENT ──────────────────────────────────────────
const CLASS_TEACHERS = {
  '1A': { teacherId:'ST/008', teacherName:'Ms. Grace Njeri'    },
  '1B': { teacherId:'ST/002', teacherName:'Ms. Alice Wambui'   },
  '2A': { teacherId:'ST/009', teacherName:'Ms. Janet Achieng'  },
  '2B': { teacherId:'ST/004', teacherName:'Ms. Fatuma Hassan'  },
  '3A': { teacherId:'ST/015', teacherName:'Mr. Peter Mwenda'   },
  '3B': { teacherId:'ST/007', teacherName:'Mr. Daniel Kimani'  },
  '4A': { teacherId:'ST/021', teacherName:'Mr. Michael Odhiambo'},
  '4C': { teacherId:'ST/034', teacherName:'Ms. Chebet Rotich'  },
};

// ── ZERAKI CONFIG ──────────────────────────────────────────────────────
const ZERAKI_CONFIG = { apiKey:'YOUR_ZERAKI_API_KEY', schoolCode:'SUN2026', baseUrl:'https://api.zeraki.co.ke/v1', enabled:false };
const Zeraki = {
  _demo(studentId) {
    const s = DB.students.find(x=>x.id===studentId)||{gpa:3.0,attend:90};
    return { meanScore:(s.gpa*20).toFixed(1), meanGrade:s.gpa>=3.5?'B+':s.gpa>=3.0?'B':'C+',
      classPosition:Math.min(10,Math.max(1,Math.round((4.0-s.gpa)*3)+1)), improvement:'+1.8', term:'Term 2 2026' };
  },
  _demoClass(classId) {
    const cls = DB.classes.find(c=>c.id===classId)||{avgGpa:3.0,avgAttend:90};
    return { meanScore:(cls.avgGpa*20).toFixed(1), meanGrade:cls.avgGpa>=3.5?'B+':'B',
      schoolRank:Math.ceil(Object.keys(CLASS_TEACHERS).indexOf(classId)/2)+1, totalClasses:8, improvement:'+2.1' };
  },
  _demoFee() {
    return { totalExpected:43200000, totalCollected:31968000, outstanding:11232000, collectionRate:74, defaulters:47,
      byMode:{ mpesa:58, bank:28, airtel:9, cheque:5 },
      byClass: Object.keys(CLASS_TEACHERS).map(id=>({ class:'Form '+id, expected:480000, collected:Math.round(480000*0.74), rate:74 })) };
  },
};

// ── EXAM TIMETABLE ────────────────────────────────────────────────────
const EXAMS_DEFAULT = [
  {date:'20 Apr',day:'Mon',time:'08:00–10:00',subject:'Mathematics',          forms:'All', room:'Main Hall A'},
  {date:'20 Apr',day:'Mon',time:'14:00–16:00',subject:'English',              forms:'All', room:'Main Hall B'},
  {date:'21 Apr',day:'Tue',time:'08:00–10:00',subject:'Kiswahili',            forms:'All', room:'Main Hall A'},
  {date:'21 Apr',day:'Tue',time:'14:00–16:00',subject:'Biology',              forms:'All', room:'Science Lab 1'},
  {date:'22 Apr',day:'Wed',time:'08:00–10:00',subject:'Chemistry',            forms:'3,4', room:'Science Lab 2'},
  {date:'22 Apr',day:'Wed',time:'14:00–16:00',subject:'Physics',              forms:'3,4', room:'Science Lab 3'},
  {date:'23 Apr',day:'Thu',time:'08:00–10:00',subject:'History & Government', forms:'All', room:'Main Hall B'},
  {date:'23 Apr',day:'Thu',time:'14:00–16:00',subject:'Geography',            forms:'All', room:'C Block'},
  {date:'24 Apr',day:'Fri',time:'08:00–10:00',subject:'Business Studies',     forms:'3,4', room:'BST Room'},
  {date:'24 Apr',day:'Fri',time:'14:00–16:00',subject:'Computer Studies',     forms:'All', room:'ICT Lab'},
  {date:'25 Apr',day:'Sat',time:'08:00–10:00',subject:'Christian Religious Edu',forms:'All',room:'Main Hall A'},
  {date:'25 Apr',day:'Sat',time:'14:00–16:00',subject:'Agriculture',          forms:'1,2', room:'Agri Block'},
];

// ── MAIN DB OBJECT ────────────────────────────────────────────────────
const DB = {
  get users() {
    return ls.get('users', (() => {
      const u = {};
      // Admin
      u['admin'] = { pass:'pass123', role:'admin', name:'Mr. Kimani', initials:'MK', title:'Principal', email:'admin@sunrise.ac.ke', phone:'0700000000' };
      u['accountant'] = { pass:'pass123', role:'accountant', name:'Ms. Wangeci Mwenda', initials:'WM', title:'Finance Officer', email:'accountant@sunrise.ac.ke', phone:'0711000099' };
      // Teachers
      TEACHERS_DEFAULT.forEach(t => {
        u[t.staffId] = { pass:'pass123', role:'teacher', name:t.name, initials:t.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(), dept:t.dept, subject:t.subject, tscNo:t.tscNo, qual:t.qual, phone:t.phone, email:t.email, id:t.id, classes:t.classes, photo:'' };
      });
      // Students + Parents
      buildStudents().forEach((s, i) => {
        const idx = String(i+1).padStart(3,'0');
        u[s.id] = { pass:'pass'+idx, role:'student', name:s.name, initials:s.initials, form:s.form, email:s.email, phone:s.phone, photo:'' };
        u['P/'+idx] = { pass:'parent'+idx, role:'parent', name:s.parent, initials:'P'+s.name[0], childId:s.id, email:'parent'+idx+'@gmail.com', phone:s.phone };
      });
      return u;
    })());
  },
  set users(v) { ls.set('users', v); },

  get students() { return ls.get('students', buildStudents()); },
  set students(v) { ls.set('students', v); },

  get teachers() {
    return ls.get('teachers', TEACHERS_DEFAULT.map(t => ({
      id:t.id, staffId:t.staffId, name:t.name, dept:t.dept, subject:t.subject,
      tscNo:t.tscNo, qual:t.qual, phone:t.phone, email:t.email, classes:t.classes, status:t.status, photo:'',
    })));
  },
  set teachers(v) { ls.set('teachers', v); },

  get classes() {
    return ls.get('classes', ['1A','1B','2A','2B','3A','3B','4A','4C'].map(id => {
      const ct = CLASS_TEACHERS[id];
      const perf = buildClassPerformance(id);
      return { id, form:id[0], stream:id[1],
        classTeacherId: ct.teacherId, classTeacherName: ct.teacherName,
        capacity:40, enrolled:10, avgGpa:perf.avgGpa, avgAttend:perf.avgAttend,
        subjectPerformance: perf.subjectPerformance,
        timetable: buildTimetable(id) };
    }));
  },
  set classes(v) { ls.set('classes', v); },

  get classAttendance() { return ls.get('classAttendance', []); },
  set classAttendance(v) { ls.set('classAttendance', v); },

  get announcements() {
    return ls.get('announcements', [
      {id:1,title:'End of term examinations', body:'Exams begin 20 April 2026. Timetables have been distributed. All students should begin revision immediately.',cat:'Academic',date:'18 Mar 2026',audience:'All'},
      {id:2,title:'Annual sports day',        body:'Sports day on 5 April 2026. All students expected to participate. Inter-house competition begins at 8 AM.',   cat:'Events',   date:'15 Mar 2026',audience:'All'},
      {id:3,title:'Library closure',          body:'Library closed 22–24 March for annual cataloguing. Online resources remain accessible via the portal.',       cat:'Facilities',date:'14 Mar 2026',audience:'All'},
      {id:4,title:'Parent-teacher meeting',   body:'Scheduled 28 March 2–6 PM. Booking links sent via email. Please confirm attendance.',                         cat:'Events',   date:'12 Mar 2026',audience:'Parents'},
      {id:5,title:'Fee payment deadline',     body:'Term 2 balance due 30 March. Pay via M-Pesa, Bank, Airtel Money or Cheque. Contact bursar for queries.',      cat:'Finance',  date:'10 Mar 2026',audience:'Parents'},
    ]);
  },
  set announcements(v) { ls.set('announcements', v); },

  fees: [
    {term:'Term 1 2026',amount:45000,paid:45000,due:'15 Jan 2026',status:'Paid',   mode:'M-Pesa',  ref:'QJK2HY7ABC'},
    {term:'Term 2 2026',amount:45000,paid:30000,due:'30 Mar 2026',status:'Partial',mode:'Bank',    ref:'EQB004512'},
    {term:'Term 3 2026',amount:45000,paid:0,    due:'15 Jul 2026',status:'Pending',mode:'',        ref:''},
  ],

  messages: [
    {id:'m1',from:'Mr. Daniel Kimani', init:'DK', to:'SA/001', preview:'Your Mathematics CAT 3 results are now available. Excellent work — keep it up!', body:'Your Mathematics CAT 3 results are now available. You scored 87/100 — excellent work! Keep it up and aim for an A in the end of term exam.', time:'10:24', date:'21 Mar 2026', unread:true},
    {id:'m2',from:'Admin Office',      init:'AO', to:'SA/001', preview:'Fee balance of KES 15,000 is due by 30 March. Please settle at the earliest.', body:'Dear Student, this is a reminder that your Term 2 fee balance of KES 15,000 is due by 30 March 2026. Please visit the bursar or pay via M-Pesa Paybill 123456.', time:'Yesterday', date:'20 Mar 2026', unread:true},
    {id:'m3',from:'Mr. Kimani',        init:'MK', to:'SA/001', preview:'Dear parents, a reminder about the upcoming parent-teacher conference this Saturday.', body:'Dear Parents and Guardians, this is to remind you of the Parent-Teacher Conference scheduled for Saturday 28 March 2026, 2:00–6:00 PM. Please bring your child\'s previous report card.', time:'Mon', date:'18 Mar 2026', unread:false},
    {id:'m4',from:'Library',           init:'LB', to:'SA/001', preview:'Your reserved books are ready for collection at the front desk.', body:'Dear Student, the books you reserved (Blossoms of the Savannah & Physics Form 3) are ready for collection at the library front desk. Please collect within 3 days.', time:'Fri', date:'15 Mar 2026', unread:false},
  ],

  // Persistent inbox per user
  getInbox(userId) {
    const stored = ls.get('inbox_'+userId, []);
    // Merge with default messages for this user
    const defaults = DB.messages.filter(m => m.to === userId || !m.to);
    const ids = new Set(stored.map(m => m.id));
    const all = [...stored, ...defaults.filter(m => !ids.has(m.id))];
    return all.sort((a,b) => b.date > a.date ? 1 : -1);
  },
  saveMessage(toUserId, fromUserId, msg) {
    const inbox = ls.get('inbox_'+toUserId, []);
    inbox.unshift({ id:'msg_'+Date.now(), from: currentUser?.name||'System', init:(currentUser?.name||'S').slice(0,2).toUpperCase(), fromId:fromUserId, to:toUserId, ...msg, date:new Date().toLocaleDateString('en-GB'), time:new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}), unread:true });
    ls.set('inbox_'+toUserId, inbox.slice(0,200));
    // Also save in sender's sent
    const sent = ls.get('sent_'+fromUserId, []);
    sent.unshift({ ...inbox[0], unread:false, folder:'sent' });
    ls.set('sent_'+fromUserId, sent.slice(0,200));
  },
  markRead(userId, msgId) {
    const inbox = ls.get('inbox_'+userId, []);
    const m = inbox.find(x => x.id === msgId);
    if (m) { m.unread = false; ls.set('inbox_'+userId, inbox); }
  },

  books: [
    {id:'LB/001',title:'Mathematics Form 3',          author:'KLB Publishers',       category:'Textbook',copies:15,available:10},
    {id:'LB/002',title:'English Form 3',               author:'Oxford Univ. Press',   category:'Textbook',copies:15,available:12},
    {id:'LB/003',title:'Kiswahili Fasaha Form 3',      author:'EAEP',                 category:'Textbook',copies:15,available:13},
    {id:'LB/004',title:'Biology Form 3',               author:'KLB Publishers',       category:'Textbook',copies:12,available:8},
    {id:'LB/005',title:'Chemistry Form 3',             author:'KLB Publishers',       category:'Textbook',copies:12,available:9},
    {id:'LB/006',title:'Physics Form 3',               author:'KLB Publishers',       category:'Textbook',copies:12,available:7},
    {id:'LB/007',title:'Blossoms of the Savannah',     author:'H.R. Ole Kulet',       category:'Novel',   copies:25,available:18},
    {id:'LB/008',title:'A Grain of Wheat',             author:'Ngugi wa Thiongo',     category:'Novel',   copies:20,available:15},
    {id:'LB/009',title:'The River and the Source',     author:'Margaret Ogola',       category:'Novel',   copies:18,available:18},
    {id:'LB/010',title:'History & Government Form 3',  author:'KLB Publishers',       category:'Textbook',copies:12,available:11},
    {id:'LB/011',title:'Geography Form 3',             author:'KLB Publishers',       category:'Textbook',copies:12,available:10},
    {id:'LB/012',title:'Business Studies Form 3',      author:'Longhorn Publishers',  category:'Textbook',copies:10,available:8},
  ],

  get loans() { return ls.get('loans', []); },
  set loans(v) { ls.set('loans', v); },

  // Per-student fee records
  getStudentFees(studentId) { return ls.get('fees_'+studentId, DB.fees); },
  addStudentPayment(studentId, payment) {
    const fees = this.getStudentFees(studentId);
    // find matching term and update paid amount
    const term = fees.find(f => f.status !== 'Paid');
    if (term) {
      term.paid = Math.min(term.amount, term.paid + payment.amount);
      term.status = term.paid >= term.amount ? 'Paid' : 'Partial';
      term.mode = payment.mode; term.ref = payment.ref;
    }
    ls.set('fees_'+studentId, fees);
    // Also add to payment log
    try {
      const log = JSON.parse(localStorage.getItem('sa_payments')||'[]');
      log.unshift({...payment, studentId, date: new Date().toLocaleString()});
      localStorage.setItem('sa_payments', JSON.stringify(log.slice(0,500)));
    } catch {}
    return fees;
  },

  // Manual fee records added by admin/bursar
  get feeRecords() { return ls.get('fee_records', []); },
  set feeRecords(v) { ls.set('fee_records', v); },

  exams: EXAMS_DEFAULT,
};
