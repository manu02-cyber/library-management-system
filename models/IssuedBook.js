const mongoose = require('mongoose');

const IssuedBookSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  studentId: String,
  studentName: String,
  issuedAt: { type: Date, default: Date.now },
  dueAt: { type: Date },
  returned: { type: Boolean, default: false },
  returnedAt: { type: Date }
});

module.exports = mongoose.model('IssuedBook', IssuedBookSchema);
