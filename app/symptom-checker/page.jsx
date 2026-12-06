"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaStethoscope,
  FaPlus,
  FaTimes,
  FaExclamationTriangle,
  FaCheckCircle,
  FaSpinner,
  FaNotesMedical,
} from "react-icons/fa";

const COMMON = [
  "Headache",
  "Fever",
  "Cough",
  "Fatigue",
  "Sore throat",
  "Nausea",
  "Dizziness",
  "Chest pain",
  "Shortness of breath",
  "Body ache",
];

const severityColor = {
  low: "text-green-400 bg-green-400/10 border-green-400/30",
  moderate: "text-brand-amber bg-brand-amber/10 border-brand-amber/30",
  high: "text-red-400 bg-red-400/10 border-red-400/30",
};

export default function SymptomChecker() {
  const [symptoms, setSymptoms] = useState([]);
  const [draft, setDraft] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Prefer not to say");
  const [duration, setDuration] = useState("1-2 days");
  const [severity, setSeverity] = useState("Moderate");
  const [conditions, setConditions] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const addSymptom = (s) => {
    const v = s.trim();
    if (v && !symptoms.includes(v)) setSymptoms([...symptoms, v]);
    setDraft("");
  };

  const removeSymptom = (s) => setSymptoms(symptoms.filter((x) => x !== s));

  const analyze = async () => {
    if (symptoms.length === 0 || loading) return;
    setLoading(true);
    setResult(null);

    const prompt = `Act as a careful symptom-checking assistant. A patient reports these symptoms: ${symptoms.join(
      ", "
    )}.${age ? ` Age: ${age}.` : ""} Gender: ${gender}. Duration: ${duration}. Reported severity: ${severity}.${
      conditions ? ` Existing conditions / medications / notes: ${conditions}.` : ""
    }
Respond ONLY with valid JSON (no markdown) in this exact shape:
{"severity":"low|moderate|high","summary":"one sentence overview","conditions":[{"name":"...","likelihood":"High|Medium|Low","note":"short note"}],"advice":["step 1","step 2"],"seeDoctor":"when to seek care"}`;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
          mode: "symptom",
        }),
      });
      const data = await res.json();
      let parsed = null;
      try {
        const match = data.reply.match(/\{[\s\S]*\}/);
        parsed = JSON.parse(match ? match[0] : data.reply);
      } catch (e) {
        parsed = null;
      }
      setResult(parsed || fallbackResult(symptoms));
    } catch (e) {
      setResult(fallbackResult(symptoms));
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
          <FaStethoscope size={26} />
        </span>
        <h1 className="text-3xl font-extrabold">Symptom Checker</h1>
        <p className="mt-2 text-white/60">
          Add your symptoms and get an AI-powered self-assessment with next
          steps.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-6 lg:grid-cols-5">
        {/* input panel */}
        <div className="glass rounded-2xl p-6 lg:col-span-3">
          <label className="text-sm font-semibold">Your symptoms</label>
          <div className="mt-2 flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSymptom(draft)}
              placeholder="e.g. headache"
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-brand-amber"
            />
            <button
              onClick={() => addSymptom(draft)}
              className="grid h-11 w-11 place-items-center rounded-xl bg-brand-amber text-brand-navy"
            >
              <FaPlus />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {COMMON.filter((c) => !symptoms.includes(c)).map((c) => (
              <button
                key={c}
                onClick={() => addSymptom(c)}
                className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/60 transition-colors hover:border-brand-amber hover:text-brand-amber"
              >
                + {c}
              </button>
            ))}
          </div>

          {symptoms.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {symptoms.map((s) => (
                <span
                  key={s}
                  className="flex items-center gap-2 rounded-full bg-brand-amber/15 px-3 py-1.5 text-sm text-brand-amber"
                >
                  {s}
                  <button onClick={() => removeSymptom(s)}>
                    <FaTimes size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold">Age (optional)</label>
              <input
                value={age}
                onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 32"
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-brand-amber"
              />
            </div>
            <div>
              <label className="text-sm font-semibold">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-brand-amber"
              >
                <option className="bg-brand-navy">Prefer not to say</option>
                <option className="bg-brand-navy">Female</option>
                <option className="bg-brand-navy">Male</option>
                <option className="bg-brand-navy">Other</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-brand-amber"
              >
                <option className="bg-brand-navy">Less than a day</option>
                <option className="bg-brand-navy">1-2 days</option>
                <option className="bg-brand-navy">3-7 days</option>
                <option className="bg-brand-navy">Over a week</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-brand-amber"
              >
                <option className="bg-brand-navy">Mild</option>
                <option className="bg-brand-navy">Moderate</option>
                <option className="bg-brand-navy">Severe</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="text-sm font-semibold">
              Existing conditions, medications or notes (optional)
            </label>
            <textarea
              rows={2}
              value={conditions}
              onChange={(e) => setConditions(e.target.value)}
              placeholder="e.g. diabetic, taking blood pressure medication, pregnant…"
              className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-brand-amber placeholder:text-white/40"
            />
          </div>

          <button
            onClick={analyze}
            disabled={symptoms.length === 0 || loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-amber py-3 font-semibold text-brand-navy transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <>
                <FaSpinner className="animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                <FaNotesMedical /> Analyze Symptoms
              </>
            )}
          </button>
        </div>

        {/* result panel */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {!result && !loading && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass flex h-full min-h-[300px] flex-col items-center justify-center rounded-2xl p-6 text-center"
              >
                <FaStethoscope className="mb-3 text-white/20" size={40} />
                <p className="text-sm text-white/50">
                  Your assessment will appear here once you analyze your symptoms.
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
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                    severityColor[result.severity] || severityColor.moderate
                  }`}
                >
                  <FaExclamationTriangle size={11} /> {result.severity} severity
                </div>

                <p className="mt-4 text-sm text-white/80">{result.summary}</p>

                <h3 className="mt-5 text-sm font-bold text-brand-amber">
                  Possible conditions
                </h3>
                <div className="mt-2 space-y-2">
                  {result.conditions?.map((c) => (
                    <div
                      key={c.name}
                      className="rounded-xl border border-white/10 bg-white/5 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{c.name}</span>
                        <span className="text-xs text-white/50">
                          {c.likelihood}
                        </span>
                      </div>
                      {c.note && (
                        <p className="mt-1 text-xs text-white/50">{c.note}</p>
                      )}
                    </div>
                  ))}
                </div>

                <h3 className="mt-5 text-sm font-bold text-brand-amber">
                  Recommended steps
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {result.advice?.map((a, i) => (
                    <li key={i} className="flex gap-2 text-sm text-white/70">
                      <FaCheckCircle className="mt-0.5 shrink-0 text-green-400" size={13} />
                      {a}
                    </li>
                  ))}
                </ul>

                {result.seeDoctor && (
                  <div className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-xs text-red-300">
                    <strong>See a doctor:</strong> {result.seeDoctor}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-white/35">
        This tool provides general information only and is not a medical
        diagnosis. Consult a healthcare professional for advice.
      </p>
    </div>
  );
}

function fallbackResult(symptoms) {
  return {
    severity: "moderate",
    summary: `Based on ${symptoms.join(
      ", "
    )}, several common conditions are possible. Monitor your symptoms closely.`,
    conditions: [
      { name: "Viral infection", likelihood: "Medium", note: "Common with these symptoms." },
      { name: "Stress / fatigue", likelihood: "Medium", note: "Often overlaps with mild symptoms." },
      { name: "Dehydration", likelihood: "Low", note: "Ensure adequate fluids." },
    ],
    advice: [
      "Rest and stay well hydrated.",
      "Monitor your temperature and symptoms.",
      "Use over-the-counter relief as appropriate.",
    ],
    seeDoctor:
      "If symptoms worsen, last more than a few days, or include high fever, severe pain, or breathing difficulty.",
  };
}
