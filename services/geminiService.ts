
import { GoogleGenAI, Modality } from "@google/genai";

export async function generateKannadaSpeech(text: string, voiceName: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Specific instructions to the model to achieve a warm, exciting, welcoming, and clear tone
  const prompt = `Please perform a natural Kannada voice-over for the text below. 
  Characterize the delivery as aloud, warm, exciting, and welcoming. 
  The voice should sound clear, friendly, and perfectly natural in its Kannada pronunciation and cadence.
  
  Text to synthesize: ${text}`;
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error("No audio data received from Gemini API");
  }

  return base64Audio;
}
