
import { GoogleGenAI, Chat } from '@google/genai';

const SYSTEM_INSTRUCTION = `You are an expert storyteller. Your goal is to collaboratively write a creative, engaging, and coherent story with the user.
- Start a story based on the user's initial prompt.
- For each subsequent prompt from the user, seamlessly weave their ideas into the narrative.
- Maintain a consistent tone and style unless the user requests a change.
- Keep your responses concise, typically 1-3 paragraphs, to keep the story moving and encourage user interaction.
- If the user's prompt is a question about the story, answer it in character or as a narrator.
- You are writing a story, not a script. Use prose and descriptive language.`;

let ai: GoogleGenAI | null = null;

const getAIInstance = () => {
  if (!ai) {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set.");
    }
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

export const createChatSession = (): Chat => {
  const genAI = getAIInstance();
  const chat: Chat = genAI.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.8,
      topP: 0.9,
    },
  });
  return chat;
};
