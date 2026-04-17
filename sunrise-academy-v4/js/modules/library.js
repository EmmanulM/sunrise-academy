// ═══════════════════════════════════════════════════════════════════════
//  LIBRARY.JS  —  Full library: borrow, return, fines, reservations
// ═══════════════════════════════════════════════════════════════════════

const Library = {
  _loanKey: 'sa_library_loans',
  _resKey:  'sa_library_reservations',

  getLoans() {
    try { return JSON.parse(localStorage.getItem(this._loanKey) || '[]'); } catch { return []; }
  },

  saveLoans(loans) {
    try { localStorage.setItem(this._loanKey, JSON.stringify(loans)); } catch {}
  },

  // Student borrows a book
  borrowBook(bookId, studentId) {
    const books = DB.books;
    const book  = books.find(b => b.id === bookId);
    const s     = DB.students.find(x => x.id === studentId);
    if (!book) { toast('Book not found'); return false; }
    if (book.available <= 0) { toast('No copies available. Would you like to reserve?'); return false; }
    const loans = this.getLoans();
    const existing = loans.find(l => l.studentId === studentId && l.bookId === bookId && !l.returned);
    if (existing) { toast('You already have this book borrowed'); return false; }
    const dueDate = new Date(); dueDate.setDate(dueDate.getDate() + 14);
    const loan = {
      id: 'LN/' + Date.now(),
      bookId, bookTitle: book.title, studentId, studentName: s?.name||'—',
      form: s?.form||'—',
      borrowed: new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),
      due: dueDate.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),
      dueTimestamp: dueDate.getTime(),
      returned: false, fine: 0,
    };
    loans.unshift(loan);
    this.saveLoans(loans);
    book.available = Math.max(0, book.available - 1);
    DB.books = books;
    toast(`"${book.title}" borrowed. Due: ${loan.due} ✓`);
    addNotification({ type:'general', icon:'📚', title:'Book borrowed', body:`"${book.title}" due back by ${loan.due}`, time:new Date().toLocaleString() });
    return loan;
  },

  // Return a book
  returnBook(loanId) {
    const loans = this.getLoans();
    const loan  = loans.find(l => l.id === loanId);
    if (!loan || loan.returned) { toast('Loan not found'); return false; }
    loan.returned    = true;
    loan.returnedDate= new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
    // Calculate fine (KES 5 per day overdue)
    const daysOverdue = Math.max(0, Math.floor((Date.now() - loan.dueTimestamp) / 86400000));
    loan.fine = daysOverdue * 5;
    this.saveLoans(loans);
    const books = DB.books;
    const book  = books.find(b => b.id === loan.bookId);
    if (book) { book.available = Math.min(book.copies, book.available + 1); DB.books = books; }
    const msg = loan.fine > 0 ? `Book returned. Fine: KES ${loan.fine} for ${daysOverdue} days overdue.` : 'Book returned on time ✓';
    toast(msg);
    return loan;
  },

  // Get student's active loans
  getStudentLoans(studentId) {
    return this.getLoans().filter(l => l.studentId === studentId);
  },

  // Get overdue loans
  getOverdue() {
    return this.getLoans().filter(l => !l.returned && l.dueTimestamp < Date.now());
  },

  // Check if student can borrow (max 3 books)
  canBorrow(studentId) {
    const active = this.getLoans().filter(l => l.studentId === studentId && !l.returned);
    return active.length < 3;
  },

  getReservations() {
    try { return JSON.parse(localStorage.getItem(this._resKey) || '[]'); } catch { return []; }
  },

  reserveBook(bookId, studentId) {
    const book = DB.books.find(b => b.id === bookId);
    const s    = DB.students.find(x => x.id === studentId);
    if (!book) return;
    const reservations = this.getReservations();
    reservations.push({ id:'RES/'+Date.now(), bookId, bookTitle:book.title, studentId, studentName:s?.name||'—', date:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}), notified:false });
    try { localStorage.setItem(this._resKey, JSON.stringify(reservations)); } catch {}
    toast(`Reserved "${book.title}". You will be notified when available ✓`);
  },
};
