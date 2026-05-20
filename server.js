require('dotenv').config();

const express = require('express');
const fs = require('fs');
const Groq = require('groq-sdk');

const app = express();

app.use(express.json());
app.use(express.static('public'));

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

app.post('/review', async (req, res) => {

    const code = req.body.code;

    try {

        const response = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            messages: [
                {
                    role: "system",
                    content: "You are an expert code reviewer."
                },
                {
                    role: "user",
                    content: `Review this code:\n\n${code}`
                }
            ]
        });

        const review = response.choices[0].message.content;

        fs.writeFileSync('./reviews/review.txt', review);

        res.json({
            review
        });

    } catch (error) {
        console.log(error);
        res.status(500).send("Error reviewing code");
    }
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
