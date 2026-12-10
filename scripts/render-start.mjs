import fs from "node:fs";
import http from "node:http";
import { spawn } from "node:child_process";

if (process.env.RENDER === "true") {
  const port = Number(process.env.PORT || 10000);
  const server = http.createServer((_req, res) => {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("ok");
  });
  server.listen(port, "0.0.0.0", () => {
    console.log(`[render-start] health server listening on ${port}`);
  });

  const hasLocalTsx = fs.existsSync("node_modules/.bin/tsx");
  const child = hasLocalTsx
    ? spawn("npm", ["run", "worker"], { stdio: "inherit" })
    : spawn("npx", ["--yes", "tsx", "worker/dm-worker.ts"], { stdio: "inherit" });

  const shutdown = (sig) => {
    child.kill(sig);
    server.close();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
  child.on("exit", (code) => process.exit(code ?? 1));
} else {
  const child = spawn("npx", ["next", "start"], { stdio: "inherit" });
  child.on("exit", (code) => process.exit(code ?? 1));
}
