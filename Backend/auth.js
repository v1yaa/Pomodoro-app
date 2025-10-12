const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('./models/User');

const router = express.Router();

const JWT_SECRET = 'your_jwt_secret'; // Change to a strong, secret value in production!

// Email setup (for Gmail, enable app passwords and use your credentials)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'your_gmail@gmail.com',
    pass: 'your_gmail_app_password',
  },
});

// Registration route
router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const verificationToken = Math.random().toString(36).substring(2);

  try {
    const user = await User.create({
      email,
      password: hashedPassword,
      verificationToken,
    });

    // Send verification email
    const verifyUrl = `http://localhost:4000/api/verify-email?token=${verificationToken}&email=${email}`;
    await transporter.sendMail({
      from: '"Task Manager" <your_gmail@gmail.com>',
      to: email,
      subject: 'Verify your email',
      html: `Click <a href="${verifyUrl}">here</a> to verify your email.`,
    });

    res.status(201).json({ message: 'Registered. Please verify your email.' });
  } catch (err) {
    res.status(400).json({ error: 'Email already exists.' });
  }
});

// Email verification route
router.get('/verify-email', async (req, res) => {
  const { email, token } = req.query;
  const user = await User.findOne({ email, verificationToken: token });
  if (!user) return res.status(400).send('Invalid token.');

  user.isVerified = true;
  user.verificationToken = undefined;
  await user.save();
  res.send('Email verified! You can now login.');
});

// Login route
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: 'Invalid credentials.' });
  if (!user.isVerified) return res.status(400).json({ error: 'Email not verified.' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ error: 'Invalid credentials.' });

  const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token });
});

// Middleware to protect routes
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token' });
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { router, authMiddleware };