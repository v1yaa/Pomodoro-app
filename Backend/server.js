require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 4000;

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/pomodoro_app', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
mongoose.connection.on('connected', () => {
  console.log('MongoDB connected');
});
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

// Middleware
app.use(cors());
app.use(express.json());

// User schema
const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  verificationToken: String,
  resetToken: String,
});

const User = mongoose.model('User', userSchema);

// Nodemailer transporter (Gmail example)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,     // Your Gmail address
    pass: process.env.EMAIL_PASS,     // Your Gmail App Password
  },
});

// Registration endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already exists.' });

    const hashed = await bcrypt.hash(password, 10);
    const verificationToken = jwt.sign({ email }, process.env.JWT_SECRET || 'secret-key', { expiresIn: '1d' });
    const user = new User({ email, password: hashed, verificationToken });

    await user.save();

    // Send verification email
    const verifyUrl = `http://localhost:4000/api/verify-email?token=${verificationToken}`;
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify your email address',
      html: `<p>Please verify your email by clicking the link below:</p><a href="${verifyUrl}">${verifyUrl}</a>`,
    });

    res.json({ message: 'Registration successful. Please check your email to verify your account.' });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Something went wrong during registration.' });
  }
});

// Email verification endpoint
app.get('/api/verify-email', async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) return res.status(400).send('Verification token missing.');

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET || 'secret-key');
    } catch (e) {
      return res.status(400).send('Invalid or expired verification token.');
    }

    const user = await User.findOne({ email: payload.email, verificationToken: token });
    if (!user) return res.status(400).send('User not found or token mismatch.');

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.send('Email verified successfully. You can now log in.');
  } catch (err) {
    console.error('Email verification error:', err);
    res.status(500).send('Server error during email verification.');
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid email or password.' });

    if (!user.isVerified) return res.status(400).json({ error: 'Email not verified.' });

    // You can generate a session token here if needed
    res.json({ message: 'Login successful.' });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// Forgot Password (send reset link)
app.post('/api/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required.' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'No account with that email.' });

    const resetToken = jwt.sign({ email }, process.env.JWT_SECRET || 'secret-key', { expiresIn: '1h' });
    user.resetToken = resetToken;
    await user.save();

    const resetUrl = `http://localhost:4000/reset-password.html?token=${resetToken}`;
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Reset your Pomodoro App password',
      html: `<p>Click to reset your password: <a href="${resetUrl}">${resetUrl}</a></p>`,
    });

    res.json({ message: 'Password reset link sent to your email.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Error sending reset link.' });
  }
});

// Reset Password (set new password)
app.post('/api/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: 'Token and password required.' });

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET || 'secret-key');
    } catch (e) {
      return res.status(400).json({ error: 'Invalid or expired token.' });
    }

    const user = await User.findOne({ email: payload.email, resetToken: token });
    if (!user) return res.status(400).json({ error: 'Invalid token or user.' });

    user.password = await bcrypt.hash(password, 10);
    user.resetToken = undefined;
    await user.save();

    res.json({ message: 'Password has been reset.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Error resetting password.' });
  }
});

// Resend Verification
app.post('/api/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required.' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'No account with that email.' });
    if (user.isVerified) return res.status(400).json({ error: 'Email already verified.' });

    const verificationToken = jwt.sign({ email }, process.env.JWT_SECRET || 'secret-key', { expiresIn: '1d' });
    user.verificationToken = verificationToken;
    await user.save();

    const verifyUrl = `http://localhost:4000/api/verify-email?token=${verificationToken}`;
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify your email address (resend)',
      html: `<p>Please verify your email by clicking the link below:</p><a href="${verifyUrl}">${verifyUrl}</a>`,
    });

    res.json({ message: 'Verification email resent.' });
  } catch (err) {
    console.error('Resend verification error:', err);
    res.status(500).json({ error: 'Error resending verification.' });
  }
});

// Test email endpoint
app.get('/api/test-email', async (req, res) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: 'Test Email',
      text: 'If you see this, email sending works!',
    });
    res.send('Test email sent!');
  } catch (err) {
    res.status(500).send('Failed to send test email: ' + err.message);
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});