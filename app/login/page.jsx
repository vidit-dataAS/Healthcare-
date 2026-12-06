"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FaHeartbeat,
  FaGoogle,
  FaGithub,
  FaEnvelope,
  FaUser,
  FaArrowRight,
} from "react-icons/fa";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const submit = (e) => {
    e.preventDefault();
    login(name, email);
    router.push("/dashboard");
  };

  const demo = (provider) => {
    login(`${provider} User`, `user@${provider.toLowerCase()}.com`);
    router.push("/dashboard");
  };

  return (
    <div className="relative grid-bg flex min-h-[calc(100vh-8.5rem)] items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute left-1/4 top-10 h-72 w-72 rounded-full bg-brand-amber/15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="glass w-full max-w-md rounded-3xl p-8"
      >
        <div className="text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-amber text-brand-navy shadow-glow">
            <FaHeartbeat size={26} />
          </span>
          <h1 className="text-2xl font-extrabold">Welcome to MediBot</h1>
          <p className="mt-2 text-sm text-white/60">
            Sign in to track your health and chat with your AI assistant.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <button
            onClick={() => demo("Google")}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-sm transition-colors hover:bg-white/5"
          >
            <FaGoogle className="text-brand-amber" /> Google
          </button>
          <button
            onClick={() => demo("GitHub")}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-sm transition-colors hover:bg-white/5"
          >
            <FaGithub className="text-brand-amber" /> GitHub
          </button>
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-white/40">
          <span className="h-px flex-1 bg-white/10" /> or continue with email
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <FaUser className="text-white/40" />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              required
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/40"
            />
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <FaEnvelope className="text-white/40" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/40"
            />
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-amber py-3 font-semibold text-brand-navy transition-transform hover:scale-[1.02]"
          >
            Sign In <FaArrowRight />
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-white/40">
          Demo sign-in — this stores a profile locally in your browser. Swap in
          NextAuth for production OAuth.
        </p>
      </motion.div>
    </div>
  );
}
