
import { GoogleGenAI, Type } from "@google/genai";
import { HousePlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function generateFloorPlanData(prompt: string): Promise<HousePlan> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate a structured architectural floor plan layout based on: "${prompt}". 
    Important: Act as a professional architect. Ensure room coordinates (x, y) and dimensions (width, height) are logically placed within the total house dimensions. 
    Use a coordinate system where (0,0) is the top-left of the entire house area.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          projectName: { type: Type.STRING },
          totalWidth: { type: Type.NUMBER },
          totalHeight: { type: Type.NUMBER },
          style: { type: Type.STRING },
          floors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                level: { type: Type.NUMBER },
                rooms: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ['bedroom', 'bathroom', 'living', 'kitchen', 'garage', 'other'] },
                      x: { type: Type.NUMBER },
                      y: { type: Type.NUMBER },
                      width: { type: Type.NUMBER },
                      height: { type: Type.NUMBER },
                      features: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["id", "name", "x", "y", "width", "height", "type"]
                  }
                }
              },
              required: ["level", "rooms"]
            }
          }
        },
        required: ["projectName", "totalWidth", "totalHeight", "style", "floors"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text) as HousePlan;
}

export async function generateHouseVisual(prompt: string, style: string): Promise<string> {
  // Use gemini-2.5-flash-image for aesthetic architectural rendering
  const visualPrompt = `A high-end architectural presentation split-screen. 
    Left half: Photorealistic 3D exterior architectural rendering of a modern ${style} house based on: "${prompt}". Professional lighting, realistic materials (wood, concrete, glass). 
    Right half: Top-down 2D textured floor plan layout with furniture, labeled rooms, and landscaping. 
    Aesthetic: Professional real estate brochure style, clean, minimalist, high resolution.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: visualPrompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Failed to generate visual render");
}
