// Netlify Function: POST /api/generate -> { title, message }
// (/api/generate is redirected here in netlify.toml.)
// Set OPENROUTER_API_KEY (and optionally OPENROUTER_MODEL) in Netlify's
// environment variables. See README.
import { generateGreeting } from "../../server/generateGreeting.mjs";

export default async (req, context) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }
  let input = {};
  try {
    input = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { status, body } = await generateGreeting(input, {
    apiKey: process.env.OPENROUTER_API_KEY,
    model: process.env.OPENROUTER_MODEL,
    ip: context?.ip,
  });
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
};
