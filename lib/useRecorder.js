"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Microphone audio recorder using the browser MediaRecorder API.
 *
 * This replaces the Python project's PortAudio + FFmpeg capture pipeline:
 * instead of recording with PyAudio and encoding to MP3 with FFmpeg, the
 * browser captures a WebM/Opus blob that is sent straight to Groq Whisper.
 *
 * start() begins recording; stop() resolves with the recorded Blob.
 */
export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const resolveRef = useRef(null);

  const supported =
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof window.MediaRecorder !== "undefined";

  const start = useCallback(async () => {
    setError("");
    if (!supported) {
      setError("Audio recording isn't supported in this browser.");
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Pick a mime type the browser supports.
      let mimeType = "audio/webm";
      if (
        window.MediaRecorder.isTypeSupported &&
        !window.MediaRecorder.isTypeSupported(mimeType)
      ) {
        mimeType = window.MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      }

      const mr = mimeType
        ? new window.MediaRecorder(stream, { mimeType })
        : new window.MediaRecorder(stream);
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        const type = mr.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        const resolve = resolveRef.current;
        resolveRef.current = null;
        resolve?.(blob);
      };

      recorderRef.current = mr;
      mr.start();
      setRecording(true);
      return true;
    } catch (e) {
      setError(
        "Microphone access was blocked. Allow mic access in your browser and try again."
      );
      setRecording(false);
      return false;
    }
  }, [supported]);

  const stop = useCallback(() => {
    return new Promise((resolve) => {
      const mr = recorderRef.current;
      if (!mr || mr.state === "inactive") {
        resolve(null);
        return;
      }
      resolveRef.current = resolve;
      setRecording(false);
      try {
        mr.stop();
      } catch (e) {
        resolve(null);
      }
    });
  }, []);

  const cancel = useCallback(() => {
    const mr = recorderRef.current;
    resolveRef.current = null;
    try {
      if (mr && mr.state !== "inactive") mr.stop();
    } catch (e) {
      /* ignore */
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setRecording(false);
  }, []);

  return { recording, error, supported, start, stop, cancel, setError };
}
