import { redirect } from "next/navigation";

// The Voice Agent is now built into AI Chat (tap the Call button).
export default function VoiceAgentRedirect() {
  redirect("/chat");
}
