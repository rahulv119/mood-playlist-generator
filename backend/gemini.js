import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export default async function gemini(mood,include,dontInclude,number) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Create a playlist of " + number + " songs for the following mood: " + mood + " create it in json format with song name and artist name in this format: {'playlist_name':'name',songs:[{'index number':'number from 0 to 24','song_name':'name','artist_name':'name'}]}"+`${ include ? `(include songs: ${include})` : '' }${ dontInclude ? `(don't include songs: ${dontInclude})` : '' }`,
    config: {
      thinkingConfig: {
        thinkingBudget: 0,
      },
    }
  });
  const text = response.text || "";



  const jsonMatch = text.match(/{[\s\S]*}/);
  const cleaned = jsonMatch ? jsonMatch[0] : text.replace(/```json```/g, "").trim();

  try {
    const playlist = JSON.parse(cleaned);
    return playlist;
  } catch (err) {
    console.error("Failed to parse JSON:", err, "\nResponse text:", cleaned);
  }
}