const express = require("express");
const path = require("path");
const fetch = global.fetch || require("node-fetch");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GOOGLE_API_KEY;

if (!API_KEY) {
  console.error("⚠️  Missing GOOGLE_API_KEY. Create a .env file based on .env.example.");
  process.exit(1);
}

// Allow browsers (including file:// origin) to call the API proxy.
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  next();
});

app.use(express.json());

// Respond to preflight (OPTIONS) requests so the browser can POST safely.
app.options("/api/generate", (_req, res) => res.sendStatus(204));

app.post("/api/generate", async (req, res) => {
  const prompt = req.body?.prompt;
  if (!prompt) {
    return res.status(400).json({ error: { message: "Missing prompt in request body." } });
  }

  try {
    // Use an available model from the ListModels response (gemini-2.5-flash supports generateContent)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    // Guard against empty/invalid responses (e.g. API downtime or invalid key)
    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!response.ok) {
      // Try to return any JSON error, or fallback to raw text
      return res.status(response.status).json(data || { error: { message: text || response.statusText } });
    }

    // Extract the text output from the response structure returned by generateContent.
    const generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return res.json({ output: generatedText || text });
  } catch (error) {
    return res.status(500).json({ error: { message: error.message } });
  }
});

// Serve the static UI after API routes, so /api/* is always handled first.
app.use(express.static(path.join(__dirname)));

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
