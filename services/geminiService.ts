import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedContent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a creative art instructor.
Your goal is to provide a specific subject for the user to draw based on their search term.
The 'visualPrompt' must be extremely descriptive and aimed at generating a PHOTOREALISTIC, real-life reference image. 
Focus on lighting, texture, and real-world physical attributes.
Classify the subject into a short category string like 'Animal', 'Object', 'Architecture', 'Character', 'Plant', etc.
`;

export const generateDrawingIdea = async (searchTerm: string): Promise<GeneratedContent> => {
  const isRandom = !searchTerm || searchTerm.toLowerCase() === 'random';
  
  const userPrompt = isRandom 
    ? "Give me a random, interesting physical object or living thing to draw." 
    : `Give me a specific idea to draw related to: "${searchTerm}". It should be a physical object, animal, person, or place that exists in real life.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: userPrompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Name of the object or subject" },
          description: { type: Type.STRING, description: "Brief context about the subject" },
          difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard", "Expert"] },
          category: { type: Type.STRING, description: "One word category e.g. Animal, Object, Vehicle" },
          visualPrompt: { type: Type.STRING, description: "A keyword-rich prompt for a photorealistic image generator. Example: 'Close up studio shot of a vintage camera, 8k, highly detailed'" }
        },
        required: ["title", "description", "difficulty", "category", "visualPrompt"],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error("No text generated from Gemini");
  
  return JSON.parse(text) as GeneratedContent;
};

// Helper to generate one image
const generateSingleImage = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '1:1',
      },
    });

    const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (!base64ImageBytes) {
        throw new Error("No image generated");
    }
    return `data:image/jpeg;base64,${base64ImageBytes}`;
  } catch (error) {
    console.error("Image generation failed:", error);
    return `https://picsum.photos/seed/${Math.random()}/800/800`;
  }
};

export const generateMultiViewReferences = async (basePrompt: string): Promise<{ view: 'Perspective' | 'Front' | 'Side', url: string }[]> => {
  // We generate 3 distinct views to help the artist understand the 3D form
  
  // 1. Artistic Context
  const perspectivePrompt = `${basePrompt}, cinematic lighting, photorealistic, 8k, depth of field, main perspective shot, highly detailed masterpiece`;
  
  // 2. Structural Reference (Front)
  const frontPrompt = `Full body front view of ${basePrompt}, isolated on white background, neutral studio lighting, technical drawing reference, symmetric, uncropped, 8k, high definition`;
  
  // 3. Anatomical/Side Reference (Side)
  const sidePrompt = `Full body side profile view of ${basePrompt}, showing complete anatomy and structure, flat neutral lighting, white background, medical/technical illustration style but photorealistic, uncropped, 8k`;

  // Run in parallel for speed
  const [perspective, front, side] = await Promise.all([
    generateSingleImage(perspectivePrompt),
    generateSingleImage(frontPrompt),
    generateSingleImage(sidePrompt)
  ]);

  return [
    { view: 'Perspective', url: perspective },
    { view: 'Front', url: front },
    { view: 'Side', url: side },
  ];
};