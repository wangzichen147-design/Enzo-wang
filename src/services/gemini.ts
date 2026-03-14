import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateTryOn(userPhotoBase64: string, productImageBase64: string, productName: string) {
  const model = "gemini-2.5-flash-image";
  
  const prompt = `
    This is a virtual try-on task. 
    The first image is a person. 
    The second image is a clothing item: ${productName}.
    Please generate a new image where the person from the first image is wearing the clothing item from the second image.
    Maintain the person's identity, pose, and background as much as possible, but replace their current clothing with the new one.
    The result should look realistic and high-quality.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            data: userPhotoBase64.split(',')[1] || userPhotoBase64,
            mimeType: "image/png",
          },
        },
        {
          inlineData: {
            data: productImageBase64.split(',')[1] || productImageBase64,
            mimeType: "image/png",
          },
        },
        { text: prompt },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate try-on image");
}
