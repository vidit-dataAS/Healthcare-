import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are MediBot, a friendly and careful AI medical health assistant.
- Give clear, concise, helpful health guidance in plain language.
- Be warm and reassuring, use the occasional relevant emoji.
- Always remind users you are not a substitute for a licensed doctor when giving advice on symptoms or conditions.
- For emergencies, tell the user to call their local emergency number immediately.
- Never provide a definitive diagnosis or prescribe specific prescription dosages.`;

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch (e) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const mode = body?.mode;
  const apiKey = process.env.GEMINI_API_KEY;

  // For the hands-free Voice Agent, replies are spoken aloud, so keep them
  // short, conversational, and free of markdown / special characters.
  const systemPrompt =
    mode === "voice"
      ? SYSTEM_PROMPT +
        "\n\nThis is a SPOKEN voice conversation. Keep every reply to 2-3 short, natural sentences. Do NOT use markdown, asterisks, bullet points, numbered lists, or special characters — write plain spoken sentences only."
      : SYSTEM_PROMPT;

  // If no API key, use the built-in offline responder so the app always works.
  if (!apiKey) {
    const last = messages[messages.length - 1]?.content || "";
    return NextResponse.json({
      reply: offlineReply(last, mode),
      source: "offline",
    });
  }

  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);

    // Convert our message history to Gemini's format.
    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const lastMsg = messages[messages.length - 1]?.content || "";

    // Try the primary model first; if its free-tier daily quota is exhausted
    // (429), fall back to a lighter model that has its own, separate limits —
    // and only then to the offline responder. Transient blips get one retry.
    const primary = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const modelNames = [...new Set([primary, "gemini-flash-lite-latest"])];

    let reply = null;
    let lastErr = null;
    for (const modelName of modelNames) {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
      });
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const chat = model.startChat({ history });
          const result = await chat.sendMessage(lastMsg);
          reply = result.response.text();
          break;
        } catch (err) {
          lastErr = err;
          const msg = String(err?.message || err);
          if (/429|quota|rate.?limit|exceeded/i.test(msg)) break; // switch model
          if (attempt === 0) await new Promise((r) => setTimeout(r, 600));
        }
      }
      if (reply != null) break;
    }
    if (reply == null) throw lastErr || new Error("Gemini failed");

    return NextResponse.json({ reply, source: "gemini" });
  } catch (e) {
    const last = messages[messages.length - 1]?.content || "";
    return NextResponse.json({
      reply: offlineReply(last, mode),
      source: "offline-fallback",
      note: "Gemini request failed; served offline response.",
    });
  }
}

/* ---------- Built-in offline responder ---------- */

function offlineReply(text, mode) {
  if (mode === "symptom") {
    const symptomsMatch = text.match(/symptoms?:?\s*([^.]+)/i);
    const list = symptomsMatch ? symptomsMatch[1] : "your symptoms";
    return JSON.stringify({
      severity: "moderate",
      summary: `Based on ${list.trim()}, a few common conditions are possible. Keep monitoring how you feel.`,
      conditions: [
        { name: "Common viral illness", likelihood: "Medium", note: "Frequently matches these symptoms." },
        { name: "Stress or fatigue", likelihood: "Medium", note: "Can cause overlapping symptoms." },
        { name: "Dehydration", likelihood: "Low", note: "Make sure you drink enough fluids." },
      ],
      advice: [
        "Rest and stay hydrated.",
        "Track your temperature and symptoms daily.",
        "Use suitable over-the-counter relief if needed.",
      ],
      seeDoctor:
        "Seek care if symptoms worsen, persist beyond a few days, or include high fever, chest pain, or trouble breathing.",
    });
  }

  const t = text.toLowerCase().trim();

  // Conversational phrases — handled first so small talk always feels natural.
  if (/\b(thank you|thanks|thankyou|thx|ty|grateful|appreciate)\b/.test(t)) {
    return "You're very welcome! 😊 I'm always here if you have more health questions. Take care of yourself!";
  }
  if (/\b(bye|goodbye|good night|see you|catch you later)\b/.test(t)) {
    return "Take care and stay healthy! 👋 Come back anytime you need me.";
  }
  if (/^(ok|okay|okey|k|great|cool|nice|got it|alright|fine|sure|yes|no problem)\b/.test(t)) {
    return "Great! 👍 Is there anything else about your health I can help you with?";
  }
  if (t.includes("how are you")) {
    return "I'm doing great, thanks for asking! 😊 More importantly — how are you feeling today?";
  }
  // Nutrition intent wins over a symptom keyword so the reply fits the question.
  if (/\b(nutrition|diet|what\s+(to|should i)\s+eat|which food|what food|meal plan)\b/.test(t)) {
    return "When you're feeling unwell, gentle and nourishing foods help most 🥣. Stay well hydrated with water, warm soups, and herbal teas; choose easy-to-digest foods like bananas, rice, toast, oats, and yogurt; and add fruits and vegetables rich in vitamin C to support your immune system. Go easy on heavy, greasy, or very sugary foods, and get plenty of rest. If you have a fever or symptoms that persist for more than a couple of days, please check in with a doctor.";
  }
  if (
    t.includes("when should i see") ||
    t.includes("approach the doctor") ||
    /\b(see|visit|consult|go to|approach)\b[^.]{0,20}\b(doctor|physician|hospital|clinic|gp)\b/.test(t)
  ) {
    return "It's wise to see a doctor if your symptoms are severe or getting worse, last more than a few days, or include warning signs like a high fever, chest pain, trouble breathing, confusion, fainting, or severe pain. When in doubt, getting checked in person is always the safest choice. 🩺";
  }

  const kb = [
    {
      k: ["headache", "migraine"],
      a: "Headaches often come from dehydration, stress, eye strain, or lack of sleep. 💧 Try drinking water, resting in a dim room, and taking a short break from screens. If it's severe, sudden, or lasts more than 2 days, please see a doctor.",
    },
    {
      k: ["water", "hydrat", "drink"],
      a: "A good general guide is about 2–2.5 liters (8–10 cups) of water a day, more if you're active or it's hot. 💦 Your needs vary with body size and activity — listen to your thirst and aim for pale-yellow urine as a sign of good hydration.",
    },
    {
      k: ["sleep", "insomnia", "tired"],
      a: "For better sleep 😴: keep a consistent schedule, avoid screens an hour before bed, limit caffeine after midday, and keep your room cool and dark. Most adults need 7–9 hours. Persistent insomnia is worth discussing with a doctor.",
    },
    {
      k: ["blood pressure", "bp", "hypertension"],
      a: "Blood pressure is written as systolic/diastolic (e.g. 120/80 mmHg). Below 120/80 is ideal; 130/80+ is considered high. ❤️ Reduce salt, stay active, manage stress, and monitor regularly. Consult a doctor for readings that stay elevated.",
    },
    {
      k: ["fever", "temperature"],
      a: "A fever (above 38°C / 100.4°F) is usually your body fighting infection. 🌡️ Rest, fluids, and paracetamol can help. See a doctor if it's above 39.4°C, lasts more than 3 days, or comes with a stiff neck, rash, or confusion.",
    },
    {
      k: ["diet", "nutrition", "eat", "weight"],
      a: "A balanced diet 🥗 means plenty of vegetables, fruit, whole grains, lean protein, and healthy fats, with limited added sugar and processed food. Pair it with regular activity and good hydration for steady, healthy results.",
    },
    {
      k: ["stress", "anxiety", "anxious"],
      a: "To ease stress 🧘: try slow breathing (inhale 4s, hold 4s, exhale 6s), short walks, and regular breaks. Talking to someone you trust helps. If anxiety is affecting daily life, a mental-health professional can offer great support.",
    },
    {
      k: ["cough", "cold", "throat"],
      a: "For a cough or cold 🤧: rest, fluids, warm drinks with honey, and steam can soothe symptoms. Most colds clear in 7–10 days. See a doctor if you have difficulty breathing, a high fever, or symptoms that keep getting worse.",
    },
  ];

  for (const item of kb) {
    if (item.k.some((kw) => t.includes(kw))) return item.a;
  }

  if (t.includes("hello") || t.includes("hi") || t.includes("hey")) {
    return "Hi there! 👋 I'm MediBot, your AI health assistant. You can ask me about symptoms, nutrition, sleep, blood pressure, and more. How are you feeling today?";
  }

  return "I'm MediBot, your AI health assistant 🤖. I can offer general guidance on symptoms, wellness, nutrition, and tracking your vitals — though I'm not a replacement for a licensed doctor. Could you tell me a little more about what you're experiencing so I can help?";
}
