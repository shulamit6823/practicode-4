require('dotenv').config();

const express = require('express');
const app = express();

const apiKey = process.env.RENDER_API_KEY;

app.get('/services', async (req, res) => {
try {
        const response = await fetch(
            'https://api.render.com/v1/services',
            {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${apiKey}`
                }
            }
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get services'
        });
    }
});
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});