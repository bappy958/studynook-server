const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!password || password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
        return res.status(400).json({ error: 'Password must be at least 6 chars, with 1 uppercase and 1 lowercase' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
        return res.status(400).json({ error: 'Email already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, provider: 'local' });

    res.status(201).json({ message: 'User registered successfully. Please login.' });
};

const login = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

    res.json({ message: 'Logged in successfully', user: { id: user._id, name: user.name, email: user.email } });
};

const google = async (req, res) => {
    const { name, email, photoURL } = req.body;

    if (!name || !email) {
        return res.status(400).json({ error: 'Missing Google user data' });
    }

    let user = await User.findOne({ email });
    if (!user) {
        user = await User.create({ name, email, photoURL, provider: 'google' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

    res.json({ message: 'Google login successful', user: { id: user._id, name: user.name, email: user.email } });
};

const me = async (req, res) => {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    res.json({ id: user._id, name: user.name, email: user.email, photoURL: user.photoURL, provider: user.provider });
};

const logout = (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
};

module.exports = { register, login, google, me, logout };
