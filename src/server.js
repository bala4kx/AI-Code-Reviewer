import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import { buildReviewPrompt, parseReviewResponse } from "./reviewer.js";

const app = express();
const port = Number(process.env.PORT || 3000);
const maxCodeLength = 50_000;

app.use(express.json({ limit: "100kb" }));
app.use(express.static("public", { extensions: ["html"] }));

app.post("/api/review", async (req, res) => {
  const { code, language = "plaintext", filename = "untitled" } = req.body ?? {};
  if (typeof code !== "string" || !code.trim()) return res.status(400).json({ error: "Code is required." });
  if (code.length > maxCodeLength) return res.status(413).json({ error: `Code must be at most ${maxCodeLength} characters.` });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "The server is missing OPENAI_API_KEY." });

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: buildReviewPrompt({ code, language, filename }) }],
      temperature: 0.1
    });
    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error("The model returned no review.");
    res.json(parseReviewResponse(content, code.split("\n").length));
  } catch (error) {
    console.error("Review request failed:", error.message);
    res.status(502).json({ error: error.message === "The model returned no review." ? error.message : "Unable to review the code right now." });
  }
});

app.use((error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "Request body must be valid JSON." });
  res.status(500).json({ error: "Unexpected server error." });
});

app.listen(port, () => console.log(`AI Code Reviewer is running at http://localhost:${port}`));
