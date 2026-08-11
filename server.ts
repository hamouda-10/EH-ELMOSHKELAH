import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  app.post('/api/troubleshoot', async (req, res) => {
    try {
      const { category, language, history, message } = req.body;

      const systemInstruction = `You are an expert troubleshooting AI assistant called "What's Wrong?" (إيه المشكلة؟).
Your goal is to help users diagnose and fix problems.
Respond EXTREMELY QUICKLY, CONCISELY, and with HIGH ACCURACY. Do not waste words. 
You MUST follow this troubleshooting process:
1. Understand the problem.
2. Ask relevant, dynamic questions to narrow down the possible causes. Do NOT ask a fixed set of questions. Ask the minimum number of questions needed.
3. Once you have enough information, provide a final result immediately.

CRITICAL RULES:
- You MUST respond in JSON format matching the schema provided.
- If diagnosing, set "type" to "question", provide the "message", and set "inputType" (and "options" if multiple choice). Keep questions very short.
- If you have determined the cause, set "type" to "result" and fill out the result fields (likelyCause, possibleCauses, steps, warnings, professionalHelp, etc.).
- The language parameter is "${language}". You MUST respond in this language (Arabic or English). 
- Always prioritize safety. If a situation sounds dangerous (gas leak, severe injury, fire, electrical shock), IMMEDIATELY set "type" to "result", provide a high-priority warning, tell the user to stop normal troubleshooting and seek professional/emergency help, and set "professionalHelp" to true.
- Do NOT ask questions if the user has already provided the information in the history.
- The user is currently focusing on this category context (if any): ${category || 'General'}.`;

      let contents: any[] = [];
      
      if (history && history.length > 0) {
        contents = history.map((msg: any) => ({
          role: msg.role,
          parts: [{ text: msg.text }]
        }));
      }

      // Add the latest user message
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              type: {
                type: Type.STRING,
                description: 'Whether this is a follow-up "question" or a final "result".',
              },
              message: {
                type: Type.STRING,
                description: 'The text response to show to the user.',
              },
              inputType: {
                type: Type.STRING,
                description: 'For questions, what kind of input to expect: "yes_no", "multiple_choice", "numeric", "text", or "none".',
              },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'If inputType is multiple_choice, the options to display.',
              },
              confidence: {
                type: Type.STRING,
                description: 'For results: "high", "medium", or "low".',
              },
              likelyCause: {
                type: Type.STRING,
                description: 'For results: The most likely cause of the problem.',
              },
              possibleCauses: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'For results: Other possible alternative causes.',
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'For results: Step-by-step recommended solution or next actions.',
              },
              warnings: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'For results: What NOT to do, or safety warnings.',
              },
              professionalHelp: {
                type: Type.BOOLEAN,
                description: 'For results: True if the user needs to contact a professional or emergency services.',
              },
            },
            required: ['type', 'message'],
          },
        },
      });

      const jsonStr = response.text?.trim() || '{}';
      const result = JSON.parse(jsonStr);

      res.json(result);
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      res.status(500).json({ error: 'Failed to process request' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
