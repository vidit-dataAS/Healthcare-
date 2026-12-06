"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Robust Web Speech API (speech-to-text) hook.
 *
 * Fixes silent failures by:
 *  - detecting browser support up front,
 *  - explicitly requesting microphone permission (clear prompt + error),
 *  - mapping recognition errors to friendly, actionable messages,
 *  - surfacing an `error` string the UI can display.
 *
 * @param {(text: string) => void} onTranscript called with the final transcript
 */
export function useSpeechRecognition(onTranscript) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");

  const recRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    setSupported(true);

    const rec = new SR();
    // continuous = true keeps capturing across natural pauses, so a sentence
    // like "what medication should I take" isn't cut off mid-thought.
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.lang = "en-US";

    rec.onresult = (e) => {
      let finalText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
      }
      finalText = finalText.trim();
      if (finalText) onTranscriptRef.current?.(finalText);
    };

    rec.onerror = (e) => {
      const map = {
        "not-allowed":
          "Microphone access is blocked. Click the mic/camera icon in your browser's address bar, allow access, then try again.",
        "service-not-allowed":
          "Your browser blocked the speech service. Allow microphone access and try again.",
        "no-speech": "I didn't catch anything — please tap the mic and speak again.",
        "audio-capture":
          "No microphone was found. Connect a microphone and try again.",
        network: "Voice recognition needs an internet connection.",
        aborted: "",
      };
      const msg = map[e.error] ?? `Voice error: ${e.error}`;
      if (msg) setError(msg);
      setListening(false);
    };

    rec.onend = () => setListening(false);

    recRef.current = rec;
    return () => {
      try {
        rec.abort();
      } catch (err) {
        /* ignore */
      }
    };
  }, []);

  const start = useCallback(async () => {
    setError("");
    const rec = recRef.current;
    if (!rec) {
      setError(
        "Voice input isn't supported in this browser. Try Google Chrome on desktop or Android."
      );
      return;
    }

    // Pre-flight the mic permission so blocks surface as a clear message
    // instead of a silent failure.
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      }
    } catch (err) {
      setError(
        "Microphone access was blocked. Click the mic/camera icon in your browser's address bar to allow it, then try again."
      );
      return;
    }

    try {
      rec.start();
      setListening(true);
    } catch (err) {
      // start() throws if already running — treat as listening.
      setListening(true);
    }
  }, []);

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch (err) {
      /* ignore */
    }
    setListening(false);
  }, []);

  const toggle = useCallback(() => {
    if (listening) stop();
    else start();
  }, [listening, start, stop]);

  return { supported, listening, error, toggle, start, stop, setError };
}
