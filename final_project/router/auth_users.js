const express = require('express');
const jwt = require('jsonwebtoken');
let books = require('./booksdb.js');
const regd_users = express.Router();

let users = [];

const isValid = (username) => {
  return users.some((user) => user.username === username);
};

const authenticatedUser = (username, password) => {
  return users.some((user) => user.username === username && user.password === password);
};

// Task 7: Only registered users can login
regd_users.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  if (authenticatedUser(username, password)) {
    const accessToken = jwt.sign({ data: password, username }, 'access', { expiresIn: 60 * 60 });
    req.session.authorization = {
      accessToken,
      username,
    };
    return res.status(200).json({ message: 'User successfully logged in' });
  }

  return res.status(401).json({ message: 'Invalid Login. Check username and password' });
});

// Task 8: Add or modify a book review
regd_users.put('/auth/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review || req.body.review;
  const username = req.session.authorization?.username;

  if (!username) {
    return res.status(403).json({ message: 'User not logged in' });
  }

  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }

  if (!review) {
    return res.status(400).json({ message: 'Review content is required.' });
  }

  books[isbn].reviews[username] = review;
  return res.status(200).json({
    message: `Review by ${username} for ISBN ${isbn} added/updated successfully.`,
    reviews: books[isbn].reviews,
  });
});

// Task 9: Delete a book review
regd_users.delete('/auth/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization?.username;

  if (!username) {
    return res.status(403).json({ message: 'User not logged in' });
  }

  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }

  if (!books[isbn].reviews[username]) {
    return res.status(404).json({ message: `No review found for user ${username} on ISBN ${isbn}.` });
  }

  delete books[isbn].reviews[username];
  return res.status(200).json({
    message: `Review by ${username} for ISBN ${isbn} deleted successfully.`,
    reviews: books[isbn].reviews,
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
