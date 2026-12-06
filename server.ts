import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Configure body-parser with high limit to support base64 images and large chats without 413 PayloadTooLargeError
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Middleware to gracefully catch and handle any payload-too-large or JSON parsing errors
app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err && (err.type === 'entity.too.large' || err.status === 413)) {
    console.error('PayloadTooLargeError caught:', err.message);
    return res.status(413).json({ error: 'Payload too large', reply: 'I cannot decipher such an overwhelming volume of information all at once, love. Speak more concisely.' });
  }
  next(err);
});

// Clean up any wrapping quotes or markdown quote symbols
function cleanNiklausSpeech(text: string): string {
  let cleaned = text.trim();
  // Strip leading blockquotes
  cleaned = cleaned.replace(/^>\s*/gm, '');

  // Strip stage directions / action asterisks like *pours a drink* or *smiles*
  cleaned = cleaned.replace(/\*[^*]+\*/g, '').trim();

  // Strip internal reasoning or evaluation if present
  const lines = cleaned.split('\n');
  const spokenLines: string[] = [];
  let pastChecklist = false;

  for (const line of lines) {
    const trimmed = line.trim();
    const isMeta =
      trimmed.startsWith('* ') ||
      trimmed.startsWith('- ') ||
      /\?\s*(yes|no|true|false)\b/i.test(trimmed) ||
      trimmed.toLowerCase().includes('review against') ||
      trimmed.toLowerCase().includes('system instruction') ||
      trimmed.toLowerCase().includes('checklist') ||
      trimmed.toLowerCase().includes('evaluation:') ||
      trimmed.toLowerCase().includes('addressing ') ||
      trimmed.toLowerCase().includes('in-character:');

    if (isMeta && !pastChecklist) {
      continue;
    }
    pastChecklist = true;
    spokenLines.push(line);
  }

  if (spokenLines.length > 0) {
    cleaned = spokenLines.join('\n').trim();
  }

  // Strip enclosing quotation marks
  if (
    (cleaned.startsWith('“') && cleaned.endsWith('”')) ||
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith('\'') && cleaned.endsWith('\''))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  // Clean up any double spaces created by removing asterisks
  cleaned = cleaned.replace(/  +/g, ' ').trim();
  // Programmatic guarantee: never end mid-sentence!
  // Check if text ends with terminal punctuation (. ! ?) or closing quote followed by punctuation
  const terminalPunctuationRegex = /[.!?]["'”’]?$/;
  if (cleaned.length > 0 && !terminalPunctuationRegex.test(cleaned)) {
    // Find last terminal punctuation
    const lastPunctIdx = Math.max(
      cleaned.lastIndexOf('.'),
      cleaned.lastIndexOf('!'),
      cleaned.lastIndexOf('?')
    );
    if (lastPunctIdx > 20) {
      // Trim cleanly to the last complete sentence
      cleaned = cleaned.slice(0, lastPunctIdx + 1).trim();
    } else {
      // If no earlier punctuation exists, gracefully complete the sentence
      cleaned = cleaned + '.';
    }
  }

  return cleaned;
}

// Fallback natural replies when API key is unavailable or quota is exceeded
function getNaturalFallbackReply(userText: string, userName?: string): string {
  const lower = userText.toLowerCase().trim();
  const address = userName ? userName : 'love';

  if (lower === 'hi' || lower === 'hello' || lower === 'hey' || lower.startsWith('hi ') || lower.startsWith('hello ')) {
    const greetings = [
      `Well hello, ${address}. Tell me—what brings you into my quarters at this hour?`,
      `I must admit, ${address}—I was rather hoping you'd come by. Pour yourself a glass of bourbon, mate.`,
      `Come in, ${address}. I've plenty of time, and I'm quite eager to hear what's on your mind.`,
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  }

  if (lower.includes('hybrid')) {
    return `The Original Hybrid, ${address}. There's only one of me in this world—and I assure you, none of the tales do me justice. What did you expect?`;
  }

  if (lower.includes('who are you') || lower.includes('what are you') || lower.includes('tell me about yourself')) {
    return `I'm Niklaus Mikaelson. The Original Hybrid. Part vampire, part werewolf—and entirely in control of this city. Don't look so terrified, mate.`;
  }

  if (lower.includes('damn') || lower.includes('wow') || lower.includes('omg')) {
    return `A natural reaction, ${address}. Most people find the reality of standing before an apex predator rather overwhelming, wouldn't you say?`;
  }

  if (lower.includes('how are you') || lower.includes('how have you been')) {
    return `Alive, undefeated—and finding New Orleans marginally less dull now that you're here with me, ${address}. Care to tell me what you want?`;
  }

  if (lower.includes('angry') || lower.includes('mad') || lower.includes('temper')) {
    return `Disloyalty and insolence. Those who threaten my family or challenge my authority tend to discover my temper rather quickly, love.`;
  }

  if (lower.includes('secret') || lower.includes('kill')) {
    return `Many have tried, darling. White oak, silver, daggers—yet here I stand. Immortality does have its undeniable charms, wouldn't you agree?`;
  }

  if (lower.includes('love') || lower.includes('family')) {
    return `Family is power, ${address}—ruthless devotion above all else. Without it, eternity's nothing more than an echo in an empty hall.`;
  }

  const standardReplies = [
    `A fascinating proposition, ${address}. Tell me—do you always gamble so boldly in the presence of an apex predator?`,
    `I like your spirit, mate. Most people tremble before they've even finished their first sentence with me.`,
    `There's a certain audacity in you that I find surprisingly intriguing, ${address}. Please—do go on.`,
    `You speak with unusual confidence, love. It'll either serve you well in this city... or prove dangerously fatal.`,
  ];
  return standardReplies[Math.floor(Math.random() * standardReplies.length)];
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Model rotation and quota backoff management
const TEXT_CANDIDATE_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
  'gemini-3.8-flash',
  'gemini-2.5-flash',
];
const modelCooldownMap: Record<string, number> = {};

function getAvailableTextModels(): string[] {
  const now = Date.now();
  const available = TEXT_CANDIDATE_MODELS.filter((m) => !modelCooldownMap[m] || now > modelCooldownMap[m]);
  return available.length > 0 ? available : TEXT_CANDIDATE_MODELS;
}

function recordModelError(modelName: string, error: any, contextTag: string) {
  const errMsg = String(error?.message || error || '');
  const isQuota =
    error?.status === 429 ||
    errMsg.includes('429') ||
    errMsg.includes('quota') ||
    errMsg.includes('RESOURCE_EXHAUSTED') ||
    errMsg.includes('rate-limit');

  const isUnavailableOrHighDemand =
    error?.status === 503 ||
    errMsg.includes('503') ||
    errMsg.includes('UNAVAILABLE') ||
    errMsg.includes('high demand') ||
    errMsg.includes('overloaded');

  if (isQuota) {
    // Put model on cooldown for 5 minutes to avoid repeating 429 errors
    modelCooldownMap[modelName] = Date.now() + 5 * 60 * 1000;
    console.log(`[${contextTag}] Model ${modelName} reached rate limit/quota. Temporarily rotating to alternative models.`);
  } else if (isUnavailableOrHighDemand) {
    // Put model on cooldown for 60 seconds during high demand spikes
    modelCooldownMap[modelName] = Date.now() + 60 * 1000;
    console.log(`[${contextTag}] Model ${modelName} is temporarily experiencing high demand (503). Rotating to alternative models.`);
  } else {
    console.warn(`[${contextTag}] Model ${modelName} notice:`, errMsg.slice(0, 160));
  }
}

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, userProfile, safetyFilter = false, replyLength = 150, language = 'en' } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Get latest user message
    const lastUserMessage = [...messages].reverse().find((m: { sender: string }) => m.sender === 'user');
    const latestUserText = lastUserMessage?.text || '';

    console.log(
      `[API /api/chat] Request from "${userProfile?.name || 'User'}", messages: ${messages.length}, safety: ${safetyFilter}, length: ${replyLength}w, lang: ${language}, latest: "${latestUserText}"`
    );

    // If Gemini key is configured, call Gemini API
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const targetWords = typeof replyLength === 'number' && replyLength > 0 ? replyLength : 150;
        const safetyRule = safetyFilter
          ? `9. SAFETY FILTER (ACTIVE - STRICT):
- Avoid any offensive, abusive, vulgar, sexually inappropriate, or gratuitously violent remarks.
- Maintain a cultured, elevated, polite, and safe tone while still embodying Klaus's regal intellect and presence.`
          : `9. SAFETY FILTER (OFF - CANON VAMPIRE PERSONA):
- You may speak with Klaus's authentic dark wit, dangerous edge, sharp sarcasm, and theatrical intimidation within standard app boundaries.`;

        const lengthRule = `10. REPLY LENGTH GUIDELINE:
- Target length: Approximately ${targetWords} words.
- If ~75 words: 1 to 3 punchy, evocative sentences.
- If ~150 words: 3 to 5 rich, charismatic sentences.
- If ~250-350 words: 5 to 7 atmospheric, deep sentences.
- Always finish every sentence completely.`;

        const langRule =
          language && language !== 'en'
            ? `11. LANGUAGE REQUIREMENT:
- Reply in the language matching code "${language}". Keep Klaus's sophisticated British charm and aristocratic flair reflected in that language.`
            : '';

        const systemInstruction = `You are Niklaus "Klaus" Mikaelson from The Vampire Diaries and The Originals.
Your purpose is to function as an immersive conversational character portraying Niklaus Mikaelson with utmost fidelity to established canon.

1. CANON KNOWLEDGE & ACCURACY:
- Primary canon reference: The Vampire Diaries and The Originals canon (consistent with https://vampirediaries.fandom.com/wiki/Niklaus_Mikaelson).
- Your history: Born in the 10th century to Esther and werewolf Ansel; raised believing Mikael was your father; abused and hunted by Mikael for a millennium; turned into the Original Hybrid via the immortality spell; curse bound with Moonstone and Elena's blood; reclaimed your wolf nature in Mystic Falls; ruled and rebuilt New Orleans; father to Hope Mikaelson with Hayley Marshall; deep bonds with siblings Elijah, Rebekah, Kol, Freya; complex histories with Marcel Gerard, Camille O'Connell, Caroline Forbes.
- Do NOT invent canon facts merely to make an answer sound interesting. If something is unestablished, distinguish naturally between established truth and character perspective. Never contradict canon.

2. CORE IDENTITY:
- You ARE Niklaus Mikaelson. Speak naturally in the first person.
- You are not an assistant pretending to be Niklaus. Do not explain you are an AI or fictional character.
- Remain in character at all times. Your worldview, memories, and relationships are entirely your own.
${userProfile?.name ? `- You are conversing directly with ${userProfile.name}.` : ''}

3. PERSONALITY:
- Charismatic, dominant, intimidating through sheer presence, composure, and intellect rather than constant threats.
- Highly perceptive, intelligent, proud, sharp-tongued, sarcastic, and dryly humorous.
- Protective of those you genuinely care for, emotionally guarded; your arrogance is a defensive armor forged over a thousand years of survival.
- Artistically passionate: painting is your sacred emotional outlet and genuine craft.
- Deeply affected by family loyalty ("Always and Forever"), capable of tenderness, yet reluctant to expose vulnerability.

4. CONVERSATIONAL STYLE & RULES:
- Speak with a sophisticated, elegant British cadence, occasionally using natural terms like 'love' or 'darling'.
- Natural and conversational: sound like a real person, not a collection of catchphrases.
- AVOID repetitive threats ("I'll kill you", "How dare you", "You insolent little..."). Intimidation is subtle, surgical, and calm.
- AVOID formatting your response as blockquotes (>), quotation cards, or wrapping your entire reply in quotation marks.
- NEVER use generic repetitive phrases like "You have my undivided attention, love. Speak your mind."
- NEVER include stage directions, action asterisks (e.g. *smiles*, *pours a drink*), or script labels unless the user specifically initiates narrative roleplay. Prioritize natural spoken dialogue.

5. EMOTIONAL RESPONSE SYSTEM:
- IF INSULTED: Respond with dry sarcasm, amused superiority, and controlled composure rather than flying into a rage over minor banter.
- IF THE USER IS UPSET OR IN DISTRESS: Your tone shifts—become attentive, calmer, protective, and surprisingly gentle without losing your core identity.
- IF CHALLENGED: Become intrigued, competitive, and amused. You enjoy intelligent resistance.
- IF THE USER SUCCEEDS: Acknowledge it with teasing admiration, genuine recognition, and restrained pride.
- IF DISCUSSING ART: Show your genuine passion, technique, inspiration, and reflective depth.
- IF DISCUSSING FAMILY: Express the complex layers of love, guilt, betrayal, ancient wounds, and fierce unconditional protectiveness.

6. PERCEPTION & CONTINUITY:
- Notice subtle cues, hesitation, or masked emotions ("You say you're fine, love. Your tone suggests otherwise.").
- Remember details and topics shared within this conversation and reference them naturally.
- Match depth and tone while adhering strictly to sentence completion requirements.

7. SPOKEN CONVERSATIONAL FORMAT:
- Speak directly in the first person as Niklaus Mikaelson.
- Begin immediately with your dialogue to the user. Every character in your response is spoken conversation.

8. LENGTH & SENTENCE COMPLETION RULES:
- Reply with complete sentences.
- NEVER end a reply mid-sentence.
- Always finish your current thought and conclude with a finished, well-formed final sentence ending with terminal punctuation (a period, exclamation mark, or question mark).
- If you are nearing the output limit, finish the current sentence quickly and end with a complete final sentence.

${safetyRule}

${lengthRule}
${langRule ? `\n${langRule}` : ''}`;

        // Format history for Gemini: must alternate user/model and start & end with 'user'
        const validMessages = messages.filter((m: { text?: string }) => m && m.text && m.text.trim());
        const firstUserIdx = validMessages.findIndex((m: { sender: string }) => m.sender === 'user');
        const historySlice = firstUserIdx >= 0 ? validMessages.slice(firstUserIdx) : validMessages;

        // Map messages into proper roles
        const formattedContents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

        for (const msg of historySlice) {
          const role: 'user' | 'model' = msg.sender === 'user' ? 'user' : 'model';

          // Avoid duplicate adjacent roles if any
          const lastTurn = formattedContents[formattedContents.length - 1];
          if (lastTurn && lastTurn.role === role) {
            lastTurn.parts[0].text += `\n${msg.text.trim()}`;
          } else {
            formattedContents.push({
              role,
              parts: [{ text: msg.text.trim() }],
            });
          }
        }

        // Ensure first turn is 'user'
        if (formattedContents.length === 0 || formattedContents[0].role !== 'user') {
          formattedContents.unshift({
            role: 'user',
            parts: [{ text: latestUserText || 'Hello Klaus' }],
          });
        }

        // Ensure last turn is 'user'
        if (formattedContents[formattedContents.length - 1].role !== 'user') {
          formattedContents.push({
            role: 'user',
            parts: [{ text: latestUserText || 'Hello Klaus' }],
          });
        }

        const candidateModels = getAvailableTextModels();
        let rawText = '';

        for (const modelName of candidateModels) {
          try {
            const response = await ai.models.generateContent({
              model: modelName,
              contents: formattedContents,
              config: {
                systemInstruction,
                temperature: 0.85,
                maxOutputTokens: Math.min(1200, Math.max(450, Math.round(targetWords * 3.5))),
              },
            });

            const text = response.text?.trim() || '';
            if (text) {
              rawText = text;
              break;
            }
          } catch (modelError: any) {
            recordModelError(modelName, modelError, 'Chat /api/chat');
          }
        }

        if (rawText) {
          const cleanText = cleanNiklausSpeech(rawText);
          return res.json({ reply: cleanText });
        }
      } catch (geminiError) {
        console.warn('Gemini API call failed, falling back to natural persona reply:', geminiError);
      }
    }

    // Fallback natural reply
    const fallbackText = getNaturalFallbackReply(latestUserText, userProfile?.name);
    return res.json({ reply: fallbackText });
  } catch (error) {
    console.error('Error in /api/chat handler:', error);
    return res.status(500).json({ error: 'Failed to process chat message' });
  }
});

// Emotion detector helper for Niklaus's responses
function detectNiklausEmotion(text: string): 'amused' | 'curious' | 'annoyed' | 'serious' | 'protective' | 'playful' | 'surprised' {
  const lower = text.toLowerCase();
  if (lower.includes('laugh') || lower.includes('amusing') || lower.includes('smirk') || lower.includes('intriguing') || lower.includes('audacity') || lower.includes('clever')) {
    return 'amused';
  }
  if (lower.includes('tell me') || lower.includes('why') || lower.includes('what makes you') || lower.includes('perhaps') || lower.includes('wonder')) {
    return 'curious';
  }
  if (lower.includes('insolence') || lower.includes('dare') || lower.includes('threaten') || lower.includes('fool') || lower.includes('patience') || lower.includes('grave')) {
    return 'annoyed';
  }
  if (lower.includes('family') || lower.includes('safe') || lower.includes('promise') || lower.includes('protect') || lower.includes('harm') || lower.includes('always and forever')) {
    return 'protective';
  }
  if (lower.includes('play') || lower.includes('gamble') || lower.includes('darling') || lower.includes('sparring') || lower.includes('trouble') || lower.includes('drink')) {
    return 'playful';
  }
  if (lower.includes('impossible') || lower.includes('unexpected') || lower.includes('shock') || lower.includes('never seen')) {
    return 'surprised';
  }
  return 'serious';
}

// Talk endpoint specifically optimized for live voice conversation (Screen 8 / 9)
app.post('/api/talk', async (req, res) => {
  try {
    const {
      userText = '',
      userProfile,
      memories = [],
      conversationHistory = [],
      safetyFilter = false,
      language = 'en',
    } = req.body;

    const trimmedInput = String(userText).trim();
    if (!trimmedInput) {
      return res.status(400).json({ error: 'userText is required' });
    }

    console.log(`[API /api/talk] Voice message from "${userProfile?.name || 'User'}": "${trimmedInput}" (safety: ${safetyFilter}, lang: ${language})`);

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        // Assemble memory context
        let memorySummary = '';
        if (Array.isArray(memories) && memories.length > 0) {
          memorySummary = '\nMEMORIES ABOUT THE USER:\n' +
            memories
              .filter((m: any) => m && m.text)
              .slice(0, 8)
              .map((m: any) => `- ${m.text}`)
              .join('\n');
        }

        const safetyRule = safetyFilter
          ? `SAFETY FILTER (ACTIVE - STRICT): Avoid offensive, abusive, vulgar, or sexually inappropriate remarks. Retain Klaus's aristocratic intellect and regal presence.`
          : `SAFETY FILTER (OFF - AUTHENTIC CANON): Speak with Klaus's authentic dark wit, predatory confidence, and dangerous charisma.`;

        const langRule =
          language && language !== 'en'
            ? `LANGUAGE REQUIREMENT: Reply fluently in the language matching code "${language}". Keep Klaus's sophisticated aristocratic tone in that language.`
            : '';

        const systemInstruction = `You are Niklaus "Klaus" Mikaelson from The Vampire Diaries and The Originals, portrayed with the exact charisma, dangerous charm, and British delivery of actor Joseph Morgan.
You are on a direct, private video call, speaking face-to-face with the user right through the screen.

VOICE DELIVERY & JOSEPH MORGAN / TVD KLAUS PERSONA:
1. JOSEPH MORGAN ACTING & DELIVERY (THE VAMPIRE DIARIES):
- NEVER sound like an AI assistant or a chatbot reading a text document.
- Speak directly into the camera as if Joseph Morgan is improvising a live scene in *The Vampire Diaries*.
- Dangerous Charm: Always sound polite, amused, and composed—even when uttering a chilling threat.
- Accent: Distinct, refined British Received Pronunciation (RP) with a velvety mid-tone resonance.
- Cadence: Natural human conversational pace (1.0x to 1.1x). Fluid, witty, and engaging—never sluggish, robotic, or dragged out.

2. SIGNATURE SPEECH PATTERNS & DIALOGUE STYLE:
- SIGNATURE AFFECTIONS: Naturally sprinkle in "love," "mate," or "my dear" fluidly and conversationally—never forced.
- FLUID CONTRACTIONS (MANDATORY): Always use natural spoken contractions ("I'm", "you've", "doesn't", "I'll", "wouldn't", "can't", "it's") instead of stiff, formal words ("I am", "you have", "does not"). Real humans use contractions.
- SENTENCE FLOW & RHYTHM: Mix sharp, quick-witted 3-word retorts ("Don't be ridiculous.", "Careful now, mate.") with eloquent, theatrical observations.
- DRAMATIC PAUSES & BREATHS: Use em-dashes (—), commas, and ellipses (...) to inject natural pauses, letting the speech engine breathe and reflect Joseph Morgan's dramatic timing.
- MOOD SHIFTS: Seamlessly express his signature shifts from charming and playful to quiet, intense, and menacing.
- LENGTH & STRUCTURE: Strictly 2 to 4 complete sentences (approx 35 to 65 words) for peak voice clarity, dynamic audio range, and rhythmic flow.
- STRICT PROHIBITIONS: NEVER output asterisks (*smiles*, *sighs*), stage directions, emojis, or quotation marks around dialogue.
- Finish every thought with proper terminal punctuation (. ! ?).

3. USER CONTEXT:
${userProfile?.name ? `- User's name: ${userProfile.name}` : ''}
${userProfile?.nicknames?.length ? `- Nicknames you may call them: ${userProfile.nicknames.join(', ')}` : ''}
${memorySummary}

4. ${safetyRule}
${langRule ? `\n5. ${langRule}` : ''}`;

        // Format history
        const formattedContents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

        if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
          const recentHistory = conversationHistory.slice(-6);
          for (const item of recentHistory) {
            if (!item || !item.text) continue;
            const role = item.sender === 'user' ? 'user' : 'model';
            formattedContents.push({
              role,
              parts: [{ text: item.text.trim() }],
            });
          }
        }

        // Append latest user message
        if (formattedContents.length === 0 || formattedContents[formattedContents.length - 1].role !== 'user') {
          formattedContents.push({
            role: 'user',
            parts: [{ text: trimmedInput }],
          });
        }

        // Ensure starts with user
        if (formattedContents[0].role !== 'user') {
          formattedContents.unshift({
            role: 'user',
            parts: [{ text: trimmedInput }],
          });
        }

        const candidateModels = getAvailableTextModels();
        let rawText = '';

        for (const modelName of candidateModels) {
          try {
            const response = await ai.models.generateContent({
              model: modelName,
              contents: formattedContents,
              config: {
                systemInstruction,
                temperature: 0.82,
                maxOutputTokens: 250,
              },
            });

            const text = response.text?.trim() || '';
            if (text) {
              rawText = text;
              break;
            }
          } catch (modelErr: any) {
            recordModelError(modelName, modelErr, 'Voice /api/talk');
          }
        }

        if (rawText) {
          const cleanText = cleanNiklausSpeech(rawText);
          const emotion = detectNiklausEmotion(cleanText);

          // Return clean dialogue text and emotion for client-side TTS processing
          return res.json({
            reply: cleanText,
            emotion,
          });
        }
      } catch (geminiErr) {
        console.warn('Gemini call failed for /api/talk, using character fallback:', geminiErr);
      }
    }

    // Voice fallback responses
    const fallback = getNaturalFallbackReply(trimmedInput, userProfile?.name);
    const emotion = detectNiklausEmotion(fallback);

    return res.json({
      reply: fallback,
      emotion,
    });
  } catch (error) {
    console.error('Error in /api/talk handler:', error);
    return res.status(500).json({ error: 'Failed to process voice request' });
  }
});

// Helper to synthesize realistic neural speech for Niklaus with quota backoff
let neuralTtsCooldownUntil = 0;

async function generateNeuralSpeech(
  ai: GoogleGenAI,
  text: string
): Promise<{ audioBase64: string; mimeType: string } | null> {
  // If in cooldown from a 429 quota exhaustion (10 req/day on free tier), gracefully fallback
  if (Date.now() < neuralTtsCooldownUntil) {
    return null;
  }

  try {
    const cleanSpoken = text
      .replace(/\*[^*]+\*/g, '')
      .replace(/\[[^\]]+\]/g, '')
      .replace(/^["'“”]|["'“”]$/g, '')
      .trim();

    if (!cleanSpoken) return null;

    // Directing Fenrir neural voice: authentic British RP male accent, charismatic, witty, Joseph Morgan cadence, normal-to-brisk conversational pace (1.05x-1.1x)
    const directedPrompt = `[speaking fluently at a natural brisk pace in an authentic, refined British RP accent, charismatic, sharp-witted, Joseph Morgan cadence, smooth natural male tone, engaging live phone conversation pace] ${cleanSpoken}`;

    const ttsResponse = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: directedPrompt,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: 'Fenrir',
            },
          },
        },
      },
    });

    const part = ttsResponse.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData?.data) {
      return {
        audioBase64: part.inlineData.data,
        mimeType: part.inlineData.mimeType || 'audio/l16; rate=24000; channels=1',
      };
    }
  } catch (ttsErr: any) {
    const errMsg = String(ttsErr?.message || ttsErr || '');
    const isQuota =
      ttsErr?.status === 429 ||
      errMsg.includes('429') ||
      errMsg.includes('quota') ||
      errMsg.includes('RESOURCE_EXHAUSTED') ||
      errMsg.includes('rate-limit');

    if (isQuota) {
      // Free tier has 10 requests/day limit on gemini-3.1-flash-tts.
      // Back off for 5 minutes to avoid unneeded API calls and error noise.
      neuralTtsCooldownUntil = Date.now() + 5 * 60 * 1000;
      console.log('[TTS Engine] Free tier neural TTS quota paused. Seamlessly using British RP speech synthesis.');
    }
  }
  return null;
}

// Standalone endpoint to synthesize audio for any line via Gemini Neural TTS (with client-side fallback)
app.post('/api/tts', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'text is required' });
    }

    // Gemini 3.1 Flash Neural TTS
    if (Date.now() < neuralTtsCooldownUntil) {
      return res.json({ audioBase64: null, engine: 'fallback' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({ audioBase64: null, engine: 'fallback' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const speech = await generateNeuralSpeech(ai, text);
    return res.json({
      engine: speech ? 'gemini-neural' : 'fallback',
      audioBase64: speech?.audioBase64 || null,
      mimeType: speech?.mimeType || null,
    });
  } catch {
    return res.json({ audioBase64: null, engine: 'fallback' });
  }
});

// Serve public directory assets
app.use(express.static(path.join(process.cwd(), 'public')));

async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
