
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Bite, QuizData, Topic, TeacherPersona } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

// Schema for Micro-Learning Cards (Bites)
const biteSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      topic: { type: Type.STRING },
      title: { type: Type.STRING },
      hook: { type: Type.STRING, description: "A short, catchy hook under 10 words" },
      content: { type: Type.STRING, description: "The main educational content, approx 40-60 words." },
      funFact: { type: Type.STRING, description: "A surprising 'Did you know?' fact related to the topic." },
      visualDescription: { type: Type.STRING, description: "A description of a visual that would match this content." },
    },
    required: ["topic", "title", "hook", "content", "funFact", "visualDescription"],
  },
};

// Schema for Quiz
const quizSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 4 possible answers."
          },
          correctIndex: { type: Type.INTEGER, description: "Index of the correct answer (0-3)" },
          explanation: { type: Type.STRING, description: "Why the answer is correct." },
        },
        required: ["question", "options", "correctIndex", "explanation"],
      },
    },
  },
  required: ["questions"],
};

const getPersonaInstruction = (persona: TeacherPersona): string => {
  switch (persona) {
    case TeacherPersona.DRILL_SERGEANT:
      return "Adopt the persona of a strict, shouting military Drill Sergeant. Start sentences with things like 'Listen up maggot!' or 'Attention!'. Be aggressive, demanding, and use military metaphors, but keep the facts accurate.";
    case TeacherPersona.GOSSIP:
      return "Adopt the persona of a dramatic, modern teenage gossip. Use slang like 'Omg', 'spill the tea', 'messy', 'slay', and 'plot twist'. Treat historical events like juicy celebrity scandals.";
    case TeacherPersona.FIVE_YEAR_OLD:
      return "Explain everything as if you are talking to a 5-year-old child. Use extremely simple vocabulary. Use metaphors involving bunnies, ice cream, playgrounds, and toys to explain complex concepts. Be very sweet and cheerful.";
    default:
      return "Keep the tone smart, conversational, and sophisticated (like a high-quality educational social media post).";
  }
};

export const generateBites = async (topics: Topic[], persona: TeacherPersona): Promise<Bite[]> => {
  if (topics.length === 0) return [];

  const personaInstruction = getPersonaInstruction(persona);

  const prompt = `
    Generate 5 cultural micro-learning flashcards.
    The topics selected are: ${topics.join(', ')}.
    Distribute the cards randomly among these topics.
    
    STYLE INSTRUCTION: ${personaInstruction}
    
    The 'hook' should grab attention and strictly follow the requested persona.
    The 'content' should be educational but concise (approx 50 words), written in the requested persona.
    The 'funFact' should be a surprising trivia nugget, written in the requested persona.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: biteSchema,
        temperature: 0.8,
      },
    });

    const text = response.text;
    if (!text) return [];

    const rawData = JSON.parse(text);
    // Add random IDs for React keys
    return rawData.map((item: any) => ({ ...item, id: Math.random().toString(36).substr(2, 9) }));

  } catch (error) {
    console.error("Error generating bites:", error);
    return [];
  }
};

export const generateWelcomeBite = async (persona: TeacherPersona = TeacherPersona.STANDARD): Promise<Bite[]> => {
  const allTopics = Object.values(Topic);
  const randomTopic = allTopics[Math.floor(Math.random() * allTopics.length)];
  const personaInstruction = getPersonaInstruction(persona);

  const prompt = `
    Generate exactly 1 cultural micro-learning card.
    Topic: ${randomTopic}.
    
    STYLE INSTRUCTION: ${personaInstruction}

    Constraints:
    - The content must be a "Did You Know?" style fact.
    - Strictly under 50 words.
    - It must be shocking, counter-intuitive, or highly fascinating.
    - It must end with a cliffhanger question to encourage curiosity.
    - The 'hook' must be provocative and match the persona.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: biteSchema,
        temperature: 0.8, // Higher temperature for creativity
      },
    });

    const text = response.text;
    if (!text) return [];

    const rawData = JSON.parse(text);
    // Ensure it's an array and add ID
    const bites = Array.isArray(rawData) ? rawData : [rawData];
    return bites.map((item: any) => ({ ...item, id: Math.random().toString(36).substr(2, 9) }));

  } catch (error) {
    console.error("Error generating welcome bite:", error);
    return [];
  }
};

export const generateQuiz = async (recentBites: Bite[], persona: TeacherPersona): Promise<QuizData | null> => {
  if (recentBites.length === 0) return null;

  const context = recentBites.map(b => `Topic: ${b.topic}. Fact: ${b.content} ${b.funFact}`).join('\n');
  const personaInstruction = getPersonaInstruction(persona);

  const prompt = `
    Create a short 3-question quiz based strictly on the following learning content:
    ${context}
    
    STYLE INSTRUCTION: ${personaInstruction}
    
    Ensure the questions test retention of the provided facts.
    Write the questions, options, and explanations in the voice of the requested persona.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) return null;

    return JSON.parse(text) as QuizData;

  } catch (error) {
    console.error("Error generating quiz:", error);
    return null;
  }
};
