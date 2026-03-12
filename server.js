import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/analyze", async (req, res) => {
  res.json({
    summary: "Renee Edward and Shriya Gill met at Lunaris Hacks and showed strong alignment around AI, startups, and future collaboration. Their conversation suggests a meaningful connection with potential for continued networking and friendship.",
    sharedThirdSpace: "They met in a hackathon environment, which created a collaborative third-space context for a deeper connection.",
    sharedInterests: ["AI", "startups", "networking"],
    strength: "Strong",
    followUp: "Hi Shriya! It was great meeting you at Lunaris Hacks. I really enjoyed our conversation about AI and startups, and I’d love to stay in touch and continue the conversation.",
    recommendedAction: "Send a follow-up within 24 hours and suggest a coffee chat or LinkedIn connection."
  });
});

app.listen(3000, () => {
  console.log("AI server running on port 3000");
});