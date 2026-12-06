import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Speech-to-text via Groq Whisper — a faithful port of the Python project's
 * `transcribe_with_groq` (voice_of_the_patient.py):
 *
 *   client.audio.transcriptions.create(
 *       model="whisper-large-v3", file=audio_file, language="en")
 *
 * The Python app used PortAudio + FFmpeg to capture and encode audio into a
 * file. Here the browser's MediaRecorder captures a ready-to-send WebM/Opus
 * blob (which Groq Whisper accepts directly), so no FFmpeg/PortAudio is needed.
 */
const STT_MODEL = process.env.GROQ_STT_MODEL || "whisper-large-v3";
const GROQ_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

export async function POST(req) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Whisper transcription needs a GROQ_API_KEY. Add it to .env.local to enable the Whisper engine.",
        needKey: true,
      },
      { status: 200 }
    );
  }

  let audio;
  try {
    const form = await req.formData();
    audio = form.get("audio");
  } catch (e) {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  if (!audio || typeof audio === "string") {
    return NextResponse.json(
      { error: "No audio file was provided." },
      { status: 400 }
    );
  }

  try {
    // Forward to Groq's OpenAI-compatible transcription endpoint.
    const groqForm = new FormData();
    const filename = audio.name || "audio.webm";
    groqForm.append("file", audio, filename);
    groqForm.append("model", STT_MODEL);
    groqForm.append("language", "en");
    groqForm.append("response_format", "json");

    const res = await fetch(GROQ_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: groqForm,
    });

    if (!res.ok) {
      const detail = await res.text();
      return NextResponse.json(
        {
          error: `Groq transcription failed (${res.status}).`,
          detail: detail.slice(0, 300),
        },
        { status: 200 }
      );
    }

    const data = await res.json();
    return NextResponse.json({ text: (data.text || "").trim(), source: "groq-whisper" });
  } catch (e) {
    return NextResponse.json(
      { error: "Transcription request failed. Please try again." },
      { status: 200 }
    );
  }
}
