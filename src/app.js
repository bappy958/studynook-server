const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const roomRoutes = require('./routes/rooms');
const bookingRoutes = require('./routes/bookings');

dotenv.config();

const app = express();

const clientUrl = process.env.CLIENT_URL?.replace(/\/$/, "");

app.use(cors({
    origin: clientUrl,
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

module.exports = app;
