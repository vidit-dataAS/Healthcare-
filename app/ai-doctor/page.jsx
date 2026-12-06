"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaUserMd,
  FaImage,
  FaMicrophone,
  FaStop,
  FaVolumeUp,
  FaSpinner,
  FaTimes,
  FaCamera,
  FaStethoscope,
  FaExclamationCircle,
} from "react-icons/fa";
import { useSpeechRecognition } from "@/lib/useSpeech";

export default function AiDoctorPage() {
  const [image, setImage] = useState(null); // data URL
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const fileRef = useRef(null);

  const {
    supported: speechSupported,
    listening,
    error: voiceError,
    toggle: toggleListen,
  } = useSpeechRecognition((text) =>
    setQuery((prev) => (prev ? prev + " " : "") + text)
  );

  const onFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const speak = (text) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  const analyze = async () => {
    if (!image || loading) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, query }),
      });
      const data = await res.json();
      const reply = data.reply || "I couldn't analyze the image. Please try again.";
      setResult(reply);
      speak(reply);
    } catch (e) {
      setResult("Network error — please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-amber text-brand-navy">
          <FaUserMd size={26} />
        </span>
        <h1 className="text-3xl font-extrabold">AI Doctor — Vision &amp; Voice</h1>
        <p className="mx-auto mt-2 max-w-xl text-white/60">
          Upload a photo of your concern (skin, rash, eye, etc.), ask by voice or
          text, and get a doctor-style analysis read aloud to you.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {/* input */}
        <div className="glass rounded-2xl p-6">
          {/* image dropzone */}
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFile(e.dataTransfer.files?.[0]);
            }}
            className="relative grid min-h-[220px] cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-white/15 bg-white/5 p-4 transition-colors hover:border-brand-amber/50"
          >
            {image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt="Upload preview"
                  className="max-h-64 rounded-xl object-contain"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setImage(null);
                    setResult(null);
                  }}
                  className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg bg-brand-navy/80 text-white"
                >
                  <FaTimes />
                </button>
              </>
            ) : (
              <div className="text-center">
                <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-brand-amber/15 text-brand-amber">
                  <FaImage size={24} />
                </span>
                <p className="text-sm font-medium">Click or drag an image here</p>
                <p className="mt-1 text-xs text-white/40">PNG or JPG</p>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
          </div>

          <div className="mt-3 flex gap-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-sm transition-colors hover:bg-white/5"
            >
              <FaCamera /> Upload / Camera
            </button>
          </div>

          {/* question */}
          <label className="mt-5 block text-sm font-semibold">
            Your question (optional)
          </label>
          <div className="mt-2 flex items-end gap-2 rounded-xl border border-white/10 bg-white/5 p-2">
            <textarea
              rows={2}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Is this rash something to worry about?"
              className="max-h-28 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-white/40"
            />
            <button
              onClick={toggleListen}
              className={`relative grid h-10 w-10 place-items-center rounded-xl transition-colors ${
                listening
                  ? "bg-red-500 text-white"
                  : "bg-white/10 text-white/70 hover:text-white"
              }`}
              title={
                speechSupported
                  ? "Speak your question"
                  : "Voice input (check browser support)"
              }
            >
              {listening ? <FaStop size={14} /> : <FaMicrophone size={14} />}
              {listening && (
                <span className="pointer-events-none absolute inset-0 animate-pulseRing rounded-xl bg-red-500" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {listening && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-2 flex items-center gap-2 text-xs text-red-400"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                Listening… speak now, then tap the mic to stop.
              </motion.p>
            )}
            {voiceError && !listening && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-2 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-300"
              >
                <FaExclamationCircle className="mt-0.5 shrink-0" />
                <span>{voiceError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={analyze}
            disabled={!image || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-amber py-3 font-semibold text-brand-navy transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <>
                <FaSpinner className="animate-spin" /> Analyzing image...
              </>
            ) : (
              <>
                <FaStethoscope /> Analyze with AI Doctor
              </>
            )}
          </button>
        </div>

        {/* result */}
        <div>
          <AnimatePresence mode="wait">
            {!result && !loading && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass flex h-full min-h-[300px] flex-col items-center justify-center rounded-2xl p-6 text-center"
              >
                <FaUserMd className="mb-3 text-white/20" size={40} />
                <p className="text-sm text-white/50">
                  The AI Doctor&apos;s analysis will appear here and be read aloud.
                </p>
              </motion.div>
            )}

            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass flex h-full min-h-[300px] flex-col items-center justify-center rounded-2xl p-6 text-center"
              >
                <FaSpinner className="mb-3 animate-spin text-brand-amber" size={34} />
                <p className="text-sm text-white/60">
                  The AI Doctor is examining your image...
                </p>
              </motion.div>
            )}

            {result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-amber text-brand-navy">
                      <FaUserMd size={18} />
                    </span>
                    <h3 className="font-bold">AI Doctor&apos;s Opinion</h3>
                  </div>
                  <button
                    onClick={() => speak(result)}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 text-brand-amber transition-colors hover:bg-white/5"
                    title="Read aloud"
                  >
                    <FaVolumeUp size={14} />
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-white/85">
                  {result}
                </p>

                <div className="mt-5 rounded-xl border border-brand-amber/30 bg-brand-amber/10 p-3 text-xs text-brand-amber">
                  This is an AI-generated opinion for educational purposes, not a
                  medical diagnosis. Please consult a licensed clinician.
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
