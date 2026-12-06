"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaHeartbeat,
  FaRobot,
  FaMicrophone,
  FaStethoscope,
  FaChartLine,
  FaShieldAlt,
  FaArrowRight,
  FaComments,
  FaBolt,
  FaUserMd,
  FaPlay,
} from "react-icons/fa";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" },
  }),
};

const features = [
  {
    icon: FaRobot,
    title: "AI-Powered Chat",
    desc: "Gemini-driven conversations that understand context and give clear, friendly health guidance.",
  },
  {
    icon: FaStethoscope,
    title: "Symptom Checker",
    desc: "Describe how you feel and get probable conditions with sensible next steps.",
  },
  {
    icon: FaUserMd,
    title: "AI Doctor Vision",
    desc: "Upload a photo of a rash, skin, or eye concern and get a doctor-style analysis read aloud.",
  },
  {
    icon: FaChartLine,
    title: "Health Tracking",
    desc: "Log blood pressure, sugar, weight & medication — visualized in beautiful live charts.",
  },
  {
    icon: FaMicrophone,
    title: "Voice Conversations",
    desc: "Tap Call inside the chat to talk hands-free — MediBot listens, thinks, and speaks its answers back.",
  },
  {
    icon: FaShieldAlt,
    title: "Private & Secure",
    desc: "Your health data stays yours, with secure sessions and privacy-first design.",
  },
  {
    icon: FaBolt,
    title: "Instant Answers",
    desc: "Real-time responses around the clock — no appointments, no waiting rooms.",
  },
];

const stats = [
  { value: "24/7", label: "Always available" },
  { value: "50k+", label: "Questions answered" },
  { value: "4.9★", label: "User rating" },
  { value: "<1s", label: "Avg. response" },
];

const steps = [
  {
    icon: FaComments,
    title: "Ask anything",
    desc: "Type or speak your health question in plain language.",
  },
  {
    icon: FaUserMd,
    title: "Get guidance",
    desc: "MediBot analyzes symptoms and shares tailored insights.",
  },
  {
    icon: FaChartLine,
    title: "Track & improve",
    desc: "Log your metrics and watch your health trends over time.",
  },
];

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative grid-bg">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-amber/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-40 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <div>
            <motion.span
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="inline-flex items-center gap-2 rounded-full border border-brand-amber/40 bg-brand-amber/10 px-4 py-1.5 text-sm font-medium text-brand-amber"
            >
              <FaBolt /> Powered by Gemini AI
            </motion.span>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={1}
              className="mt-6 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl"
            >
              Your personal{" "}
              <span className="gradient-text">AI health</span> companion
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={2}
              className="mt-5 max-w-lg text-lg text-white/70"
            >
              MediBot answers your health questions, checks symptoms, and tracks
              your vitals — through chat and voice, anytime you need it.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={3}
              className="mt-8 flex flex-wrap gap-4"
            >
              <Link
                href="/chat"
                className="group flex items-center gap-2 rounded-xl bg-brand-amber px-6 py-3.5 font-semibold text-brand-navy shadow-glow transition-transform hover:scale-105"
              >
                Start Chatting
                <FaArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/symptom-checker"
                className="flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 font-semibold text-white transition-colors hover:bg-white/5"
              >
                <FaPlay size={13} /> Check Symptoms
              </Link>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={4}
              className="mt-10 grid grid-cols-4 gap-4"
            >
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-extrabold text-brand-amber">
                    {s.value}
                  </div>
                  <div className="text-xs text-white/50">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Hero visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="relative mx-auto w-full max-w-md"
          >
            <div className="relative animate-float">
              <div className="glass rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-amber text-brand-navy">
                    <FaRobot size={22} />
                  </span>
                  <div>
                    <div className="font-bold">MediBot</div>
                    <div className="flex items-center gap-1.5 text-xs text-green-400">
                      <span className="h-2 w-2 rounded-full bg-green-400" />
                      Online now
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-brand-amber px-4 py-2.5 text-sm font-medium text-brand-navy">
                    I have a headache and feel tired. What should I do?
                  </div>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white/10 px-4 py-2.5 text-sm text-white/90"
                  >
                    That could be from dehydration or stress. Try water, rest, and
                    a short break. If it persists over 2 days, see a doctor. 💧
                  </motion.div>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
                  <input
                    disabled
                    placeholder="Ask MediBot anything..."
                    className="flex-1 bg-transparent text-sm text-white/50 outline-none"
                  />
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-amber text-brand-navy">
                    <FaMicrophone size={14} />
                  </span>
                </div>
              </div>

              {/* floating badges */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 4 }}
                className="glass absolute -left-8 top-10 hidden items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold sm:flex"
              >
                <FaHeartbeat className="text-brand-amber" /> 72 bpm
              </motion.div>
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 5 }}
                className="glass absolute -right-6 bottom-16 hidden items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold sm:flex"
              >
                <FaChartLine className="text-green-400" /> BP normal
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Everything you need for{" "}
            <span className="gradient-text">better health</span>
          </h2>
          <p className="mt-4 text-white/60">
            A complete AI healthcare toolkit, thoughtfully designed around you.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              variants={fadeUp}
              custom={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              whileHover={{ y: -6 }}
              className="group glass rounded-2xl p-6 transition-shadow hover:shadow-glow"
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-amber/15 text-brand-amber transition-colors group-hover:bg-brand-amber group-hover:text-brand-navy">
                <f.icon size={26} />
              </span>
              <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm text-white/60">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative border-y border-white/10 bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              How it <span className="gradient-text">works</span>
            </h2>
            <p className="mt-4 text-white/60">
              Three simple steps to take charge of your health.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <motion.div
                key={s.title}
                variants={fadeUp}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="relative text-center"
              >
                <div className="relative mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-brand-amber text-brand-navy">
                  <s.icon size={30} />
                  <span className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full border-2 border-brand-navy bg-white text-sm font-bold text-brand-navy">
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-white/60">
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-amber to-[#ffd27f] px-8 py-14 text-center text-brand-navy"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/20 blur-2xl" />
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Ready to feel your best?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-navy/80">
            Join MediBot today and get instant, intelligent health guidance
            whenever you need it.
          </p>
          <Link
            href="/chat"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-navy px-7 py-3.5 font-semibold text-white transition-transform hover:scale-105"
          >
            Get Started Free <FaArrowRight />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
