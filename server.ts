import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi (हिंदी)",
  te: "Telugu (తెలుగు)",
  ta: "Tamil (தமிழ்)",
  kn: "Kannada (ಕನ್ನಡ)",
  ml: "Malayalam (മലയാളം)",
  bn: "Bengali (বাংলা)",
  mr: "Marathi (मराठी)",
  ur: "Urdu (اردو)",
};

async function withGeminiRetry<T>(request: () => Promise<T>): Promise<T> {
  const delays = [10000, 20000, 40000];

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      return await request();
    } catch (error: unknown) {
      const status =
        error && typeof error === "object" && "status" in error
          ? Number((error as { status?: unknown }).status)
          : undefined;

      if ((status !== 429 && status !== 503) || attempt === delays.length) {
        throw error;
      }

      console.log(
        `Gemini error ${status}. Retrying in ${delays[attempt] / 1000} seconds...`,
      );

      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }

  throw new Error("Gemini request failed after retries.");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "20mb" }));

  // 1. AI Threat Scanner Endpoint (Text, Screenshot OCR Image, URL, Voice Transcript)
  app.post("/api/analyze-threat", async (req, res) => {
    try {
      const {
        mode,
        content,
        imageBase64,
        imageMimeType,
        checklists,
        language = "en",
      } = req.body as {
        mode: "text" | "image" | "link" | "voice";
        content?: string;
        imageBase64?: string;
        imageMimeType?: string;
        checklists?: string[];
        language?: string;
      };

      if (!content && !imageBase64) {
        res.status(400).json({
          error:
            "Please provide message text, a link, voice description, or a screenshot image to analyze.",
        });
        return;
      }

      const ai = getAiClient();
      const targetLang = LANGUAGE_NAMES[language] || "English";
      const checklistStr =
        Array.isArray(checklists) && checklists.length > 0
          ? checklists.join(", ")
          : "Blackmail/Sextortion, Urgent Coercion, Impersonation, Phishing & Credential Bait";

      const systemInstruction = `You are SHEild, an empathetic, trauma-informed digital safety AI companion designed to protect women in India from online harassment, blackmail, sextortion, predatory loan apps, impersonation, and phishing scams.

CRITICAL TONE & ETHICS RULES:
- Never blame the victim. Always reassure them calmly (e.g., "You have done nothing wrong.")
- Explain risks in simple, clear, non-panicky language.
- Provide practical, step-by-step actions tailored to Indian digital safety context (National Cyber Helpline 1930, Women Helpline 181, Emergency 112, cybercrime.gov.in, Section 65B evidence preservation).
- Write all human-readable text fields in ${targetLang}. Keep technical identifiers like URLs or phone numbers accurate.
- Keep responses concise and well-structured.`;

      const parts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (imageBase64 && imageMimeType) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: imageBase64,
          },
        });
      }

      const promptText = `Analyze the following ${mode} submission for digital safety threats.
Focus checklists enabled by user: ${checklistStr}.
User submission: ${content || "(See attached screenshot image — perform OCR and redact any visible personal phone numbers in your summary where appropriate while noting sender handles/patterns.)"}

Return a structured JSON threat assessment.`;

      parts.push({ text: promptText });

      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: { parts },
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                riskLevel: {
                  type: Type.STRING,
                  description: "Must be one of: CRITICAL, HIGH, MEDIUM, LOW",
                },
                riskBadgeLabel: {
                  type: Type.STRING,
                  description:
                    "Short uppercase label like CRITICAL RISK, HIGH RISK, MODERATE CAUTION, or LOW RISK",
                },
                threatCategory: {
                  type: Type.STRING,
                  description:
                    "Short category name e.g. Cyber Extortion & Blackmail, Phishing / KYC Scam, Account Impersonation, Safe / Low Risk",
                },
                plainLanguageMeaning: {
                  type: Type.STRING,
                  description:
                    "2-3 empathetic sentences explaining what the message/link/image means in plain language, explicitly reassuring the user.",
                },
                reassuranceStatement: {
                  type: Type.STRING,
                  description:
                    'A short supportive sentence such as "You have done nothing wrong."',
                },
                extractedOcrText: {
                  type: Type.STRING,
                  description:
                    "If an image was analyzed, the extracted OCR text snippet (with personal phone numbers partially masked). Otherwise a brief excerpt of the analyzed input.",
                },
                warningSigns: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      icon: {
                        type: Type.STRING,
                        description:
                          "One Material Symbol name: crisis_alert, timer, share, block, link_off, phishing, warning, verified_user",
                      },
                    },
                  },
                },
                actionPlan: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stepNumber: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      isUrgentReportStep: { type: Type.BOOLEAN },
                    },
                  },
                },
                urlDetails: {
                  type: Type.OBJECT,
                  properties: {
                    isUrlEvaluated: { type: Type.BOOLEAN },
                    inspectedUrl: { type: Type.STRING },
                    diagnosis: { type: Type.STRING },
                    homographStatus: { type: Type.STRING },
                    alertScore: { type: Type.STRING },
                    sslStatus: { type: Type.STRING },
                  },
                },
                recommendedHelpline: {
                  type: Type.STRING,
                  description:
                    "Primary helpline to recommend: 1930, 181, or 112",
                },
              },
            },
          },
        }),
      );

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      res.json({ analysis: parsed });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to analyze content.";

      console.error("Error in /api/analyze-threat:", error);

      const errorText = message.toLowerCase();

      if (
        errorText.includes("429") ||
        errorText.includes("resource_exhausted") ||
        errorText.includes("quota")
      ) {
        res.status(429).json({
          error:
            "SHEild AI is temporarily rate-limited. Please wait a minute and try again.",
        });
        return;
      }

      if (
        errorText.includes("503") ||
        errorText.includes("unavailable") ||
        errorText.includes("high demand")
      ) {
        res.status(503).json({
          error:
            "SHEild AI is temporarily busy. Please try again in a few minutes.",
        });
        return;
      }

      res.status(500).json({
        error: "Unable to analyze this content right now. Please try again.",
      });
    }
  });

  // 2. SHEild Voice & Multilingual Companion Endpoint
  app.post("/api/voice-companion", async (req, res) => {
    try {
      const { query, language = "en" } = req.body as {
        query: string;
        language?: string;
      };
      if (!query || !query.trim()) {
        res
          .status(400)
          .json({ error: "Please ask a question or provide a voice prompt." });
        return;
      }

      const ai = getAiClient();
      const targetLang = LANGUAGE_NAMES[language] || "English";

      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `User question or command: "${query}"`,
          config: {
            systemInstruction: `You are SHEild Voice Companion, a calm, reassuring, trauma-informed digital safety assistant for women in India.
Respond in ${targetLang} using clear, warm, spoken-friendly sentences (under 110 words).
If the user asks about emergency helplines, accurately mention 1930 (National Cyber Crime Helpline), 181 (Women Helpline), 112 (Emergency Police), and cybercrime.gov.in.
If they want to check a message or link, guide them calmly to paste it or open the AI Threat Scanner.
Also suggest which SHEild section is most helpful (dashboard, ai-threat-scanner, evidence-vault, identity-protection, reporting-and-help, or safety-academy).`,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                replyText: { type: Type.STRING },
                suggestedActionLabel: { type: Type.STRING },
                suggestedRoute: { type: Type.STRING },
              },
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Voice companion request failed.";
      console.error("Error in /api/voice-companion:", error);
      res.status(500).json({ error: message });
    }
  });

  // 3. Guided Cyber Complaint & Takedown Draft Generator
  app.post("/api/draft-complaint", async (req, res) => {
    try {
      const {
        draftType,
        category,
        platform,
        suspectHandle,
        incidentDate,
        summary,
        evidenceHash,
        language = "en",
      } = req.body as {
        draftType: "cybercrime" | "takedown";
        category: string;
        platform: string;
        suspectHandle?: string;
        incidentDate?: string;
        summary: string;
        evidenceHash?: string;
        language?: string;
      };

      if (!summary || !summary.trim()) {
        res.status(400).json({
          error: "Please provide a brief description of the incident.",
        });
        return;
      }

      const ai = getAiClient();
      const targetLang = LANGUAGE_NAMES[language] || "English";

      const prompt =
        draftType === "takedown"
          ? `Draft a formal, firm, copy-ready Social Media Grievance Officer / Platform Takedown Notice for ${platform}.
Category: ${category}
Impersonating / Offending Handle or URL: ${suspectHandle || "Not specified"}
Date observed: ${incidentDate || "Recent"}
Details: ${summary}
Include relevant Indian IT Rules 2021 (Rule 3(2)(b) 24-hour expedited removal for non-consensual imagery/impersonation) references where appropriate, and write clearly in ${targetLang}.`
          : `Draft a clear, structured, formal cybercrime complaint narrative ready to paste into cybercrime.gov.in (NCRP) or submit at a Cyber Police Station in India.
Incident Category: ${category}
Platform: ${platform}
Suspect Handle / Phone / UPI ID: ${suspectHandle || "Unknown / To be traced"}
Date & Time: ${incidentDate || "Recent"}
Preserved SHA-256 Evidence Hash: ${evidenceHash || "Pending local seal"}
User's plain description: ${summary}
Write the complaint narrative in ${targetLang} (with clear headings for Incident Summary, Perpetrator Identifiers, Evidence Preserved, and Relief Requested).`;

      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction:
              "You are a supportive Indian cyber-legal drafting assistant for SHEild. Write respectful, factual, legally clear complaint drafts without blaming the victim or inventing facts not given by the user.",
          },
        }),
      );

      res.json({ draft: response.text ?? "" });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to generate complaint draft.";
      console.error("Error in /api/draft-complaint:", error);
      res.status(500).json({ error: message });
    }
  });

  // Vite middleware in development, static dist in production
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SHEild server listening on http://localhost:${PORT}`);
  });
}

startServer();
