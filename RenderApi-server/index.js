require('dotenv').config();

const express = require('express');
const app = express();

const apiKey = process.env.RENDER_API_KEY;

app.get('/services', async (req, res) => {

    // כאן ייכנס הקוד מאתר התיעוד של Render

    res.status(503).json({
        message: "Render API not configured"
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});