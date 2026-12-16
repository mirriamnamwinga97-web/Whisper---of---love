 
import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/api/healthz", (req, res) => {
  res.json({ status: "ok", service: "Whispers of Love AI" });
});

async function generateRomance(req, res, type) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: { message: "AI service is not configured yet." }
      });
    }

    const details = req.body || {};
    const language = details.language || "English";

    const prompt = `
You are the Whispers of Love romantic writing assistant.

Create a beautiful, original ${type}.

Use this information:
Sender: ${details.sender || "Someone special"}
Recipient: ${details.receiver || details.recipient || "My love"}
Language: ${language}
Occasion: ${details.occasion || "Romance"}
Style: ${details.style || "Deep and emotional"}
Feelings: ${details.feelings || details.message || details.prompt || ""}

Write naturally and emotionally.
Use the requested language.
Return only the finished romantic writing.
`;

    const response = await openai.responses.create({
      model: "gpt-5-mini",
      input: prompt
    });

    res.json({ content: response.output_text });
  } catch (error) {
    console.error("AI generation error:", error.message);

    res.status(500).json({
      error: { message: "We could not generate your romantic writing. Please try again." }
    });
  }
}

app.post("/api/romance/poems", (req, res) => {
  generateRomance(req, res, "romantic poem");
});

app.post("/api/romance/messages", (req, res) => {
  generateRomance(req, res, "romantic message");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Whispers of Love AI running on port ${PORT}`);
});
