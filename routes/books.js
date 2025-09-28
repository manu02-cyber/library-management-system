const express = require('express');
const router = express.Router();
const Book = require('../models/Book'); // Adjust if path is different
const IssuedBook = require('../models/IssuedBook'); // Adjust if path is different

// GET: All books, with optional search
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let filter = {};
    if (search) {
      filter = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } }
        ]
      };
    }
    const books = await Book.find(filter);
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get available books, with optional search
router.get('/available', async (req, res) => {
  try {
    const { search } = req.query;
    const issuedBooks = await IssuedBook.find({}, 'book');
    const issuedBookIds = issuedBooks.map(i => i.book.toString());
    let filter = { _id: { $nin: issuedBookIds } };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }
    const availableBooks = await Book.find(filter);
    res.json(availableBooks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get book by ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
