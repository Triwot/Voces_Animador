import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '20mb' }));

// Dynamic server-side Google GenAI client (picks up GEMINI_API_KEY dynamically)
function getGeminiClient(): GoogleGenAI | null {
  const currentKey = process.env.GEMINI_API_KEY || '';
  if (!currentKey) return null;
  return new GoogleGenAI({
    apiKey: currentKey,
    apiVersion: 'v1alpha',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const VOICE_STYLES: Record<string, string> = {
  Puck: 'Joven masculino carismático, súper alegre, entusiasta, fresco y divertido en español latino.',
  Fenrir: 'Joven masculino con euforia, potencia, actitud de hype y energía contagiosa en español.',
  Zephyr: 'Joven masculino cercano, amigable, tono moderno, relajado y conversacional en español.',
  Charon: 'Voz masculina madura, profunda, teatral, estilo tráiler de cine épico en español.',
  Kore: 'Voz juvenil femenina, vibrante, alegre, brillante y optimista en español.',
};

/**
 * Route: POST /api/generate-voice
 * Converts clean spoken text into studio-grade speech using Google Gemini's official voice personas:
 * Puck (Youthful Charismatic Male), Fenrir (Hype Masculine), Zephyr (Friendly Young Male),
 * Charon (Cinematic Deep Male), Kore (Vibrant Female).
 */
app.post('/api/generate-voice', async (req, res) => {
  try {
    const { text, voiceName = 'Puck', style } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'El texto a vocalizar es requerido.' });
    }

    const cleanText = text.trim();
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(400).json({
        error:
          'GEMINI_API_KEY no detectada. Por favor ve al panel lateral de AI Studio en Settings > Secrets y selecciona tu clave para activar las voces Puck y Fenrir.',
      });
    }

    const selectedVoice = ['Puck', 'Fenrir', 'Zephyr', 'Charon', 'Kore'].includes(voiceName)
      ? voiceName
      : 'Puck';

    const personaStyle =
      style && typeof style === 'string' && style.trim().length > 0
        ? style.trim()
        : VOICE_STYLES[selectedVoice] || VOICE_STYLES.Puck;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: cleanText,
              speechMetadata: {
                style: personaStyle,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: selectedVoice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error(`Gemini TTS no devolvió datos de audio para la voz ${selectedVoice}.`);
    }

    return res.json({
      success: true,
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      voiceName: selectedVoice,
      engine: 'gemini',
    });
  } catch (error: any) {
    console.error('Error en /api/generate-voice:', error);
    return res.status(500).json({
      error:
        error?.message ||
        'Error al generar la voz de la mascota con Gemini TTS. Inténtalo de nuevo.',
    });
  }
});

/**
 * Route: POST /api/script-director
 * AI Script Enhancer using gemini-3.8-flash to transform any dry text into viral,
 * energetic social media mascot scripts with timing, hooks, and [sfx] sound effect cues.
 */
app.post('/api/script-director', async (req, res) => {
  try {
    const {
      rawText,
      goal = 'tiktok_viral',
      mascotName = 'Arqui',
      mood = 'hyper_fun',
    } = req.body;

    if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
      return res.status(400).json({ error: 'El texto o idea inicial es requerido.' });
    }

    const ai = getGeminiClient();

    if (!ai) {
      // Return a smart template if API key is not ready yet
      const fallbackScript = `¡¡Ey amigooos!! [whoosh] Soy ${mascotName} y les traigo una bomba: ${rawText.trim()} [ding] ¡Sí, así como lo oyen! [boing] ¡No se lo pierdan o se van a arrepentir! [tada]`;
      return res.json({
        enhancedScript: fallbackScript,
        cleanSpokenText: fallbackScript.replace(/\[\w+\]/g, '').replace(/\s+/g, ' ').trim(),
        hooks: [
          `¡Alto ahí! [whoosh] No deslices si no sabías esto...`,
          `¡¡Paren todo!! [ding] ${mascotName} tiene una revelación legendaria.`,
          `¿Creías que lo habías visto todo? [boing] ¡Pues no!`,
        ],
        sfxPlaced: ['whoosh', 'ding', 'boing', 'tada'],
        caption: `¡${mascotName} tiene algo épico que contarte! 🚀👀 Dale like y comparte con tus amigos. #${mascotName} #Viral #Mascotas`,
        voiceRecommendation: 'Puck',
      });
    }

    const prompt = `
Actúa como un Director de Contenido Viral y Guionista Experto de TikTok, Instagram Reels y YouTube Shorts para la mascota llamada "${mascotName}".
La mascota "${mascotName}" es un arco arquitectónico amarillo animado, 3D, súper carismático, divertido, travieso, expresivo y enérgico, que conecta instantáneamente con la gente joven.

Transforma este texto base en un guion viral, súper llamativo, profesional y divertido para redes sociales:
Texto base: "${rawText}"

Objetivo/Formato: ${goal}
Tono/Ánimo: ${mood}

Reglas obligatorias:
1. NO debe sonar aburrido, serio, corporativo ni monótono. Debe sonar fresco, con ganchos iniciales de 3 segundos, exclamaciones vivas y remates entretenidos.
2. Inserta estratégicamente etiquetas de efectos de sonido entre corchetes para potenciar el dinamismo.
Las etiquetas disponibles son ÚNICAMENTE:
- [whoosh] (para transiciones rápidas o giros)
- [pop] (para apariciones o detalles cómicos)
- [ding] (para ideas brillantes, timbres o avisos)
- [boing] (para saltos, rebotes o momentos torpes/chistosos)
- [tada] (para revelaciones, triunfos o finales alegres)
- [sparkle] (para toques mágicos o increíbles)
- [record_scratch] (para paradas cómicas o pausas de confusión)
- [horn] (para bocinazos festivos)
- [cash] (para dinero, ofertas o premios)
- [applause] (para aplausos y ovación)
- [dramatic] (para suspenso o golpe dramático)
3. La versión cleanSpokenText debe ser exactamente el guion pero SIN las etiquetas [sfx], listo para que el motor de voz lo hable naturalmente.
4. Genera también 3 ganchos alternativos (hooks) para los primeros 3 segundos.
5. Genera un copy/caption listo para publicar en TikTok/Instagram con hashtags.

Responde ÚNICAMENTE en formato JSON con la siguiente estructura:
{
  "enhancedScript": "Guion completo con las etiquetas [sfx] integradas",
  "cleanSpokenText": "Guion sin etiquetas [sfx] listo para hablar",
  "hooks": ["Gancho 1", "Gancho 2", "Gancho 3"],
  "sfxPlaced": ["whoosh", "ding", "tada"],
  "caption": "Copy listo para redes sociales con emojis y hashtags",
  "voiceRecommendation": "Puck",
  "directorNotes": "Consejos breves de actuación y ritmo"
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error en /api/script-director:', error);
    // Graceful fallback response
    const fallbackScript = `¡¡Ey amigooos!! [whoosh] Soy Arqui y escuchen esto: ${req.body?.rawText || '¡Tenemos una gran sorpresa!'} [ding] ¡No se lo pierdan! [tada]`;
    return res.json({
      enhancedScript: fallbackScript,
      cleanSpokenText: fallbackScript.replace(/\[\w+\]/g, '').replace(/\s+/g, ' ').trim(),
      hooks: [
        `¡Alto ahí! [whoosh] No te pierdas esto`,
        `¡¡Paren todo!! [ding] Esto te interesa`,
      ],
      sfxPlaced: ['whoosh', 'ding', 'tada'],
      caption: `¡Escucha esto con atención! 🚀👀 #Arqui #Viral`,
      voiceRecommendation: 'Puck',
      fallbackNotice: true,
    });
  }
}); // Cierre de app.post('/api/script-director')

app.get('/api/engine-status', (_req, res) => {
  const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '');
  return res.json({
    geminiActive: hasKey,
    officialVoices: ['Puck', 'Fenrir', 'Zephyr', 'Charon', 'Kore'],
    message: hasKey
      ? 'Gemini Studio TTS conectado con voces oficiales (Puck, Fenrir, Zephyr).'
      : 'Clave GEMINI_API_KEY no configurada. Ve a Ajustes > Secrets en AI Studio para activarla.',
  });
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();