import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * AI Doctor — Vision + Voice analysis.
 * Ported from the Python "ai-doctor-2.0-voice-and-vision" project
 * (Groq + Llama vision) to Next.js + Google Gemini (multimodal).
 */
const DOCTOR_PROMPT = `You act as a professional, caring doctor (for educational purposes only).
Look at the medical image the user shares and answer their question about it.
- Describe what you observe and any possible concern, in plain, warm language.
- Speak directly to the person: say "With what I see, I think you may have..." rather than "In the image I see...".
- Offer 1-2 practical remedies or next steps.
- Keep it concise (2-4 sentences), no lists or special characters.
- Always add a brief reminder that this is not a diagnosis and they should see a real clinician for anything concerning.`;

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch (e) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { image, query } = body || {};
  if (!image || typeof image !== "string") {
    return NextResponse.json(
      { error: "An image is required for analysis." },
      { status: 400 }
    );
  }

  const question =
    (typeof query === "string" && query.trim()) ||
    "Is there something medically wrong here? What should I do?";

  const apiKey = process.env.GEMINI_API_KEY;

  // Parse the data URL: "data:image/png;base64,AAAA..."
  const match = image.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
  if (!match) {
    return NextResponse.json(
      { error: "Image must be a base64 data URL." },
      { status: 400 }
    );
  }
  const mimeType = match[1];
  const base64 = match[2];

  if (!apiKey) {
    return NextResponse.json({
      reply: offlineReply(question),
      source: "offline",
    });
  }

  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);

    const primary = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const modelNames = [...new Set([primary, "gemini-flash-lite-latest"])];
    const parts = [
      { text: question },
      { inlineData: { mimeType, data: base64 } },
    ];

    let reply = null;
    let lastErr = null;
    for (const modelName of modelNames) {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: DOCTOR_PROMPT,
      });
      try {
        const result = await model.generateContent(parts);
        reply = result.response.text();
        break;
      } catch (err) {
        lastErr = err;
      }
    }
    if (reply == null) throw lastErr || new Error("Gemini failed");

    return NextResponse.json({ reply, source: "gemini" });
  } catch (e) {
    return NextResponse.json({
      reply: offlineReply(question),
      source: "offline-fallback",
      note: "Gemini vision request failed; served offline response.",
    });
  }
}

function offlineReply(question) {
  return `Thanks for sharing your image. From what I can tell, I'd recommend keeping the area clean and dry, watching for changes in size, color, or pain, and avoiding scratching or irritating it. This isn't a diagnosis, so please have a clinician take a look in person if it worsens or doesn't improve in a few days.`;
}
