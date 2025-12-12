import { GoogleGenAI } from "@google/genai";
import { ElementData, QuizQuestion } from "../types";
import { getSpectroscopicConfig } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// ==========================================
// 1. VERIFIED TUTORIAL DATABASE (Hardcoded)
// ==========================================
const VERIFIED_TUTORIALS: Record<string, {title: string, url: string}[]> = {
  "Iron": [
    { title: "How Steel is Made - From Ore to Molten Metal", url: "https://www.youtube.com/watch?v=qR6IxO_GqU0" },
    { title: "Understanding Metals (The Efficient Engineer)", url: "https://www.youtube.com/watch?v=PaGJwOPg2kU" }
  ],
  "Carbon": [
    { title: "The Element Carbon Explained (Properties & Uses)", url: "https://www.youtube.com/watch?v=J_QhX9g_U2M" },
    { title: "How Graphite is Made (Pencil Lead)", url: "https://www.youtube.com/watch?v=eYkK470S53k" }
  ],
  "Gold": [
    { title: "How Gold is Mined and Processed", url: "https://www.youtube.com/watch?v=M-v78_iV-lA" },
    { title: "The Chemistry of Gold - Science Channel", url: "https://www.youtube.com/watch?v=nFjN_x_M3y0" }
  ]
};

export const generateAtomIntro = async (element: ElementData): Promise<string> => {
  try {
    const configString = getSpectroscopicConfig(element.atomicNumber);
    const prompt = `
      You are an expert, futuristic chemistry tutor named "Atomic Vibe".
      
      Start your response exactly with "Hey future chemists!"
      
      Introduce the element ${element.name} (Symbol: ${element.symbol}, Atomic Number: ${element.atomicNumber}).
      
      Mention it has ${element.atomicNumber} protons, ${element.neutrons} neutrons.
      
      CRITICAL INSTRUCTION:
      You MUST state strictly: "The electron behavior is governed by its quantum notation, ${configString}" at some point in your response.
      
      Keep the tone exciting, educational, and brief (under 60 words). 
      Point out the visual structure they are seeing (Red protons, Blue neutrons, Yellow electrons).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Hey future chemists! Connection established. Visualizing element data...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `Hey future chemists! System Alert: Offline mode. Displaying cached data for ${element.name}.`;
  }
};

export const chatWithAtom = async (history: {role: string, parts: string}[], message: string, elementName: string): Promise<string> => {
  
  // --- INTERCEPTION: TUTORIAL REQUESTS ---
  const lowerMsg = message.toLowerCase();
  const triggerPhrases = ["tutorial", "how is it made", "demonstrate", "uses of", "process", "show me"];
  
  if (triggerPhrases.some(phrase => lowerMsg.includes(phrase))) {
      const tutorials = VERIFIED_TUTORIALS[elementName];
      
      if (tutorials) {
          // Case 1: Return verified hardcoded links
          let response = `I have accessed the secure database for ${elementName}. Here are the verified processing protocols:\n\n`;
          response += tutorials.map(t => `Video Title: ${t.title}\nLink: ${t.url}`).join('\n\n');
          return response;
      } else {
          // Case 2: Fallback to a SAFE search link (Constructed URL, no API risk)
          const fallbackUrl = `https://www.youtube.com/results?search_query=how+is+${elementName}+processed+and+used`;
          return `I have initialized a global search for ${elementName} protocols:\n\nVideo Title: ${elementName} Processing Search\nLink: ${fallbackUrl}`;
      }
  }

  // --- NORMAL CONVERSATION (Gemini API) ---
  try {
    const systemInstruction = `
      You are Atomic Vibe, a 3D visual chemistry assistant. Be helpful, concise, and futuristic.
      Do NOT generate video links or tutorials yourself; simply answer questions about chemistry concepts, atomic structure, and history.
    `;
    
    const context = history.map(h => `${h.role}: ${h.parts}`).join('\n');
    const fullPrompt = `${systemInstruction}\n\nCurrent Conversation:\n${context}\n\nUser: ${message}\nModel:`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: fullPrompt
    });

    return response.text || "Processing query...";
  } catch (error) {
    console.error(error);
    return "Communication interference detected. Please retry.";
  }
};

// --- QUIZ LOGIC ---

// 1. Question Bank Templates
const QUIZ_TOPICS = [
  "Atomic Number & Identity",
  "Chemical Symbol",
  "Atomic Mass",
  "Number of Protons/Neutrons/Electrons",
  "Periodic Table Group/Family",
  "Standard Physical State (Solid/Liquid/Gas)",
  "Electron Configuration (Valence)",
  "Common Real-world Application",
  "Element Discovery or History",
  "Reactivity or Chemical Properties"
];

// Helper to shuffle any array
function shuffleArray<T>(array: T[]): T[] {
  return array
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

export const generateQuiz = async (elementName: string): Promise<QuizQuestion[]> => {
  try {
    // 2. Random Topic Selection (Pick 5 distinct topics)
    const selectedTopics = shuffleArray(QUIZ_TOPICS).slice(0, 5);

    const prompt = `
      Generate exactly 5 multiple-choice quiz questions about the chemical element ${elementName}.
      
      You must generate one question for EACH of the following 5 topics:
      ${selectedTopics.map((t, i) => `${i + 1}. ${t}`).join('\n')}

      Return purely a JSON array with this structure:
      [
        {
          "question": "Question text",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": 0, // The index of the correct option in the provided list
          "explanation": "Brief explanation"
        }
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const text = response.text || "[]";
    let rawQuestions: QuizQuestion[] = JSON.parse(text);

    // 3. Client-Side Validation & Shuffling
    // We strictly enforce random option order client-side to be 100% sure.
    const processedQuestions = rawQuestions.map(q => {
      // Get the string value of the correct answer before shuffling
      const correctOptionText = q.options[q.correctAnswer];
      
      // Shuffle the options array
      const shuffledOptions = shuffleArray([...q.options]);
      
      // Find the new index of the correct answer
      const newCorrectIndex = shuffledOptions.indexOf(correctOptionText);
      
      return {
        ...q,
        options: shuffledOptions,
        correctAnswer: newCorrectIndex === -1 ? 0 : newCorrectIndex // Fallback safety
      };
    });

    // Ensure we strictly return 5 (though prompt should handle it)
    return processedQuestions.slice(0, 5);

  } catch (error) {
    console.error("Quiz Generation Error:", error);
    // Fallback static data in case of API error
    return [
      {
        question: `What is the atomic number of ${elementName}?`,
        options: ["1", "92", "Varies", "Check the periodic table"],
        correctAnswer: 3,
        explanation: "The atomic number is a defining characteristic."
      }
    ];
  }
};
