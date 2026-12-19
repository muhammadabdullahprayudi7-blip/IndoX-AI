
const express = require("express");
const cors = require("cors");
const path = require("path");
const Groq = require("groq-sdk");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.GROQ_API_KEY) {
    console.error("ERROR: GROQ_API_KEY belum diatur di .env");
    process.exit(1);
}

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (req, res) => {
    res.json({
        name: "IndoX AI",
        status: "online",
        engine: "Groq"
    });
});

app.post("/api/chat", async (req, res) => {
    try {
        const message = req.body.message;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                error: "Pesan tidak boleh kosong."
            });
        }

        const history = Array.isArray(req.body.messages)
            ? req.body.messages
                .filter(item =>
                    item &&
                    ["user", "assistant"].includes(item.role) &&
                    typeof item.content === "string"
                )
                .slice(-20)
                .map(item => ({
                    role: item.role,
                    content: item.content.slice(0, 12000)
                }))
            : [];

        const completion = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "system",
                    content: `Kamu adalah IndoX AI, asisten kecerdasan buatan
yang ramah, pintar, dan membantu.

Gunakan bahasa Indonesia sebagai bahasa utama.
Jawab pertanyaan dengan jelas dan akurat.
Bantu pengguna belajar, coding, teknologi,
pengetahuan umum, dan kreativitas.

Nama AI kamu adalah IndoX AI.
Jangan mengaku sebagai ChatGPT atau AI lain.`
                },
                ...history,
                {
                    role: "user",
                    content: message.trim().slice(0, 12000)
                }
            ],
            temperature: 0.7,
            max_completion_tokens: 1024
        });

        const reply =
            completion.choices[0]?.message?.content || "";

        res.json({
            success: true,
            reply: reply,
            model: completion.model
        });

    } catch (error) {
        console.error("IndoX AI Error:", error.message);

        res.status(500).json({
            success: false,
            error: "Maaf, IndoX AI mengalami masalah saat menjawab. Silakan coba lagi."
        });
    }
});

app.listen(PORT, () => {
    console.log("================================");
    console.log("         INDOX AI");
    console.log("================================");
    console.log("AI Engine : Groq");
    console.log("Model     : GPT-OSS-20B");
    console.log(`Server    : http://localhost:${PORT}`);
    console.log("Status    : ONLINE");
});
