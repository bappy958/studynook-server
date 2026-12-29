const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

const clientUrl = process.env.CLIENT_URL?.replace(/\/$/, "");

app.use(cors({
    origin: clientUrl,
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

module.exports = app;
