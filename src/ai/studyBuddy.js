import { CONFIG } from "../config.js";

export async function askStudyBuddy(message) {
  if (!CONFIG.aiProxy) return { reply: "Add your Cloudflare Worker URL in src/config.js to wake the study buddy." };
  const res = await fetch(CONFIG.aiProxy, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error(`buddy unavailable (${res.status})`);
  const data = await res.json();
  return { reply: data.reply ?? "…" };
}
