"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaRobot,
  FaPaperPlane,
  FaMicrophone,
  FaStop,
  FaVolumeUp,
  FaVolumeMute,
  FaRegLightbulb,
  FaExclamationCircle,
  FaPhone,
  FaPhoneSlash,
} from "react-icons/fa";
import { useSpeechRecognition } from "@/lib/useSpeech";

const SUGGESTIONS = [
  "What are common causes of a headache?",
  "How much water should I drink daily?",
  "Tips to improve my sleep",
  "What does high blood pressure mean?",
];

const WELCOME = {
  role: "assistant",
  content:
    "Hi! I'm MediBot 🤖 — your AI health assistant. Ask me about symptoms, wellness, nutrition, or your health metrics. You can type, or tap the call button to talk to me hands-free.",
};

export default function ChatPage() {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speak, setSpeak] = useState(false);
  const [callMode, setCallMode] = useState(false);
  const [callStatus, setCallStatus] = useState("idle"); // listening|thinking|speaking

  const scrollRef = useRef(null);
  const callModeRef = useRef(false);
  const pendingRef = useRef("");
  const silenceTimer = useRef(null);
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Voice chunks: in call mode accumulate + auto-send after a short silence;
  // otherwise just fill the input box.
  const onVoiceChunk = (text) => {
    if (callModeRef.current) {
      pendingRef.current = (pendingRef.current + " " + text).trim();
      setCallStatus("listening");
      clearTimeout(silenceTimer.current);
      silenceTimer.current = setTimeout(() => {
        const toSend = pendingRef.current.trim();
        pendingRef.current = "";
        speech.stop();
        if (toSend) send(toSend);
      }, 1600);
    } else {
      setInput((prev) => (prev ? prev + " " : "") + text);
    }
  };

  const {
    supported: speechSupported,
    listening,
    error: voiceError,
    toggle: toggleListen,
    start: startListening,
    stop: stopListening,
  } = useSpeechRecognition(onVoiceChunk);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  const speakText = (text, { force = false, onEnd } = {}) => {
    if ((!force && !speak) || typeof window === "undefined" || !window.speechSynthesis) {
      onEnd?.();
      return;
    }
    const clean = text.replace(/[*_`#>]/g, "").replace(/\s{2,}/g, " ").trim();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = "en-US";
    u.rate = 1;
    u.onend = () => onEnd?.();
    u.onerror = () => onEnd?.();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    const next = [...messagesRef.current, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    if (callModeRef.current) setCallStatus("thinking");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: callModeRef.current ? "voice" : undefined,
          messages: next
            .filter((m) => m.role !== "system")
            .map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      const reply =
        data.reply ||
        "Sorry, I couldn't generate a response right now. Please try again.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);

      if (callModeRef.current) {
        setCallStatus("speaking");
        speakText(reply, {
          force: true,
          onEnd: () => {
            if (callModeRef.current) {
              setCallStatus("listening");
              startListening();
            }
          },
        });
      } else {
        speakText(reply);
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Network error — please check your connection and try again.",
        },
      ]);
      if (callModeRef.current) {
        setCallStatus("listening");
        startListening();
      }
    } finally {
      setLoading(false);
    }
  };

  const startCall = () => {
    setCallMode(true);
    callModeRef.current = true;
    pendingRef.current = "";
    setCallStatus("listening");
    startListening();
  };

  const endCall = () => {
    setCallMode(false);
    callModeRef.current = false;
    pendingRef.current = "";
    clearTimeout(silenceTimer.current);
    stopListening();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setCallStatus("idle");
  };

  const callStatusLabel = {
    listening: "Listening… just talk, I'll reply automatically",
    thinking: "Thinking…",
    speaking: "Speaking…",
    idle: "",
  }[callStatus];

  return (
    <div className="mx-auto flex h-[calc(100vh-8.5rem)] max-w-4xl flex-col px-4 py-6 sm:px-6">
      {/* header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-amber text-brand-navy">
            <FaRobot size={22} />
          </span>
          <div>
            <h1 className="text-lg font-bold">MediBot Chat</h1>
            <p className="flex items-center gap-1.5 text-xs text-green-400">
              <span className="h-2 w-2 rounded-full bg-green-400" /> Online
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSpeak((v) => !v)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
              speak
                ? "border-brand-amber bg-brand-amber/15 text-brand-amber"
                : "border-white/15 text-white/60 hover:text-white"
            }`}
            title="Read replies aloud"
          >
            {speak ? <FaVolumeUp /> : <FaVolumeMute />}
            <span className="hidden sm:inline">Voice {speak ? "on" : "off"}</span>
          </button>

          {!callMode ? (
            <button
              onClick={startCall}
              className="flex items-center gap-2 rounded-lg bg-green-500 px-3 py-2 text-sm font-semibold text-white transition-transform hover:scale-105"
              title="Start a hands-free voice call"
            >
              <FaPhone /> <span className="hidden sm:inline">Call</span>
            </button>
          ) : (
            <button
              onClick={endCall}
              className="flex items-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-semibold text-white transition-transform hover:scale-105"
              title="End the voice call"
            >
              <FaPhoneSlash /> <span className="hidden sm:inline">End</span>
            </button>
          )}
        </div>
      </div>

      {/* call status banner */}
      <AnimatePresence>
        {callMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-3 flex items-center justify-center gap-2 rounded-xl border border-green-400/30 bg-green-400/10 px-3 py-2 text-xs text-green-300"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                callStatus === "listening"
                  ? "animate-pulse bg-red-500"
                  : callStatus === "speaking"
                  ? "bg-green-400"
                  : "bg-brand-amber"
              }`}
            />
            {callStatusLabel}
          </motion.div>
        )}
      </AnimatePresence>

      {/* messages */}
      <div
        ref={scrollRef}
        className="glass flex-1 space-y-4 overflow-y-auto rounded-2xl p-4 sm:p-6"
      >
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" && (
                <span className="mr-2 mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-amber text-brand-navy">
                  <FaRobot size={15} />
                </span>
              )}
              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "rounded-tr-sm bg-brand-amber font-medium text-brand-navy"
                    : "rounded-tl-sm bg-white/10 text-white/90"
                }`}
              >
                {m.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <div className="flex justify-start">
            <span className="mr-2 mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-amber text-brand-navy">
              <FaRobot size={15} />
            </span>
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-white/10 px-4 py-3">
              {[0, 1, 2].map((d) => (
                <motion.span
                  key={d}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1, delay: d * 0.2 }}
                  className="h-2 w-2 rounded-full bg-brand-amber"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* suggestions */}
      {messages.length <= 1 && !callMode && (
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/70 transition-colors hover:border-brand-amber hover:text-brand-amber"
            >
              <FaRegLightbulb size={11} /> {s}
            </button>
          ))}
        </div>
      )}

      {/* voice error */}
      <AnimatePresence>
        {voiceError && !callMode && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-300"
          >
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <span>{voiceError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* input */}
      <div className="mt-4 flex items-end gap-2 rounded-2xl border border-white/10 bg-white/5 p-2">
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={
            callMode
              ? "On a call — just speak…"
              : "Describe your symptoms or ask a health question..."
          }
          disabled={callMode}
          className="max-h-32 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-white/40 disabled:opacity-60"
        />
        {!callMode && (
          <button
            onClick={toggleListen}
            className={`relative grid h-11 w-11 place-items-center rounded-xl transition-colors ${
              listening
                ? "bg-red-500 text-white"
                : "bg-white/10 text-white/70 hover:text-white"
            }`}
            title={speechSupported ? "Voice input — tap to start, tap again to stop" : "Voice input (check browser support)"}
          >
            {listening ? <FaStop size={16} /> : <FaMicrophone size={16} />}
            {listening && (
              <span className="pointer-events-none absolute inset-0 animate-pulseRing rounded-xl bg-red-500" />
            )}
          </button>
        )}
        <button
          onClick={() => send()}
          disabled={!input.trim() || loading || callMode}
          className="grid h-11 w-11 place-items-center rounded-xl bg-brand-amber text-brand-navy transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FaPaperPlane size={16} />
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-white/35">
        MediBot can make mistakes. For emergencies, call your local emergency
        number.
      </p>
    </div>
  );
}
