import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { generateGreeting } from "./server/generateGreeting.mjs";

// Serves POST /api/generate during `npm run dev`, using the same code as the
// Netlify Function. Put OPENROUTER_API_KEY in a local .env file (gitignored).
function devApi(env) {
  return {
    name: "dev-api",
    configureServer(server) {
      server.middlewares.use("/api/generate", (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          return res.end();
        }
        let raw = "";
        req.on("data", (c) => (raw += c));
        req.on("end", async () => {
          let input = {};
          try {
            input = JSON.parse(raw || "{}");
          } catch {
            /* fall through with empty input */
          }
          const { status, body } = await generateGreeting(input, {
            apiKey: env.OPENROUTER_API_KEY,
            model: env.OPENROUTER_MODEL,
            ip: req.socket.remoteAddress,
          });
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), devApi(env)],
  };
});
