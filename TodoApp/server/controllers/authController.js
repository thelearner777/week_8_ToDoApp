const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const signToken = (id) => jwt.sign({ id: String(id) }, process.env.JWT_SECRET, {
  algorithm: 'HS256', expiresIn: '1h'
});

exports.signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body || {};
    if (typeof username !== 'string' || !username.trim() || username.trim().length > 50 ||
        typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
      return res.status(400).json({ message: 'Enter a name, valid email and password of at least 8 characters (maximum 72 bytes).' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();
    if (await User.exists({ $or: [{ email: normalizedEmail }, { username: normalizedUsername }] })) {
      return res.status(409).json({ message: 'An account with this email or name already exists.' });
    }
    await User.create({ username: normalizedUsername, email: normalizedEmail, password });
    res.status(201).json({ message: 'Account created. Please log in.' });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email or name already exists.' });
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body || {};
    if (typeof identifier !== 'string' || !identifier.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Enter your email or username and password.' });
    }
    const user = await User.findOne({ $or: [
      { email: identifier.trim().toLowerCase() },
      { username: identifier.trim() }
    ] }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Incorrect email, username or password.' });
    }
    res.json({ token: signToken(user._id), expiresIn: 3600, user: {
      id: user._id, username: user.username, email: user.email
    } });
  } catch (error) { next(error); }
};
