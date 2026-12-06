import Link from "next/link";
import { FaHeartbeat, FaGithub, FaTwitter, FaLinkedin } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-brand-navy">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row">
          <div className="max-w-sm">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-amber text-brand-navy">
                <FaHeartbeat />
              </span>
              <span className="text-lg font-extrabold">
                Medi<span className="text-brand-amber">Bot</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-white/60">
              Your AI-powered health companion for symptom checks, tracking, and
              friendly guidance — anytime, anywhere.
            </p>
          </div>

          <div className="flex gap-12">
            <div>
              <h4 className="mb-3 text-sm font-semibold text-brand-amber">
                Product
              </h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li>
                  <Link href="/chat" className="hover:text-white">
                    AI Chat
                  </Link>
                </li>
                <li>
                  <Link href="/symptom-checker" className="hover:text-white">
                    Symptom Checker
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-white">
                    Dashboard
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-brand-amber">
                Connect
              </h4>
              <div className="flex gap-3 text-white/60">
                <a href="#" className="hover:text-brand-amber" aria-label="GitHub">
                  <FaGithub size={20} />
                </a>
                <a href="#" className="hover:text-brand-amber" aria-label="Twitter">
                  <FaTwitter size={20} />
                </a>
                <a href="#" className="hover:text-brand-amber" aria-label="LinkedIn">
                  <FaLinkedin size={20} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs text-white/40">
          <p>
            MediBot is a demo project and does not provide professional medical
            advice. Always consult a qualified healthcare provider.
          </p>
          <p className="mt-2">© {new Date().getFullYear()} MediBot. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
