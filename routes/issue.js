const express = require('express');
const router = express.Router();
const IssuedBook = require('../models/IssuedBook');
const Book = require('../models/Book');

// Issue a book
router.post('/', async (req, res) => {
  const { bookId, studentId, studentName } = req.body;
  const book = await Book.findById(bookId);
  if (!book || !book.available) return res.status(400).json({ error: 'Book not available' });

  const dueAt = new Date();
  dueAt.setDate(dueAt.getDate() + 7);

  const issued = await IssuedBook.create({
    book: bookId,
    studentId,
    studentName,
    dueAt
  });
  book.available = false;
  await book.save();
  res.json(issued);
});

// Return a book
router.delete('/:id/return', async (req, res) => {
  const issued = await IssuedBook.findById(req.params.id).populate('book');
  if (!issued || issued.returned) return res.status(400).json({ error: 'Already returned' });

  issued.returned = true;
  issued.returnedAt = new Date();
  await issued.save();

  // Mark book as available again
  if (issued.book) {
    issued.book.available = true;
    await issued.book.save();
  }
  res.json({ success: true });
});

// Delete issued book (only for returned books)
router.delete('/:id', async (req, res) => {
  try {
    const issued = await IssuedBook.findById(req.params.id);
    if (!issued) return res.status(404).json({ error: 'Issued record not found' });
    if (!issued.returned) return res.status(400).json({ error: 'Cannot delete a book that has not been returned' });
    await issued.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all issued books (admin)
router.get('/', async (req, res) => {
  const { studentId } = req.query;
  let filter = {};
  if (studentId) {
    filter = { studentId, returned: false };
  }
  try {
    const issued = await IssuedBook.find(filter).populate('book');
    res.json(issued);
  } catch (err) {
    console.error('Error fetching issued books:', err); // Log the error for debugging
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;


