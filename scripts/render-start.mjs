import fs from "node:fs";
import http from "node:http";
import { spawn } from "node:child_process";

if (process.env.RENDER === "true") {
  const port = Number(process.env.PORT || 10000);
  const backoffsMs = [2000, 5000, 15000];
  let child = null;
  let restartTimer = null;
  let shuttingDown = false;
  let backoffIndex = 0;

  const server = http.createServer((_req, res) => {
    const running = Boolean(child && child.exitCode === null && !child.killed);
    res.writeHead(200, { "content-type": "text/plain" });
    res.end(running ? "ok" : "restarting");
  });
  server.listen(port, "0.0.0.0", () => {
    console.log(`[render-start] health server listening on ${port}`);
  });

  function startWorker() {
    if (shuttingDown) return;
    const startedAt = Date.now();
    const hasLocalTsx = fs.existsSync("node_modules/.bin/tsx");
    child = hasLocalTsx
      ? spawn("npm", ["run", "worker"], { stdio: "inherit" })
      : spawn("npx", ["--yes", "tsx", "worker/dm-worker.ts"], { stdio: "inherit" });

    child.on("exit", (code, signal) => {
      child = null;
      if (shuttingDown) {
        server.close(() => process.exit(code ?? 0));
        return;
      }
      if (Date.now() - startedAt >= 60_000) {
        backoffIndex = 0;
      }
      const delay = backoffsMs[Math.min(backoffIndex, backoffsMs.length - 1)];
      backoffIndex += 1;
      console.error(
        `[render-start] worker exited (code=${code}, signal=${signal}); restarting in ${delay}ms`,
      );
      restartTimer = setTimeout(() => {
        restartTimer = null;
        startWorker();
      }, delay);
    });
  }

  startWorker();

  const shutdown = (sig) => {
    shuttingDown = true;
    if (restartTimer) {
      clearTimeout(restartTimer);
      restartTimer = null;
    }
    if (child) {
      child.kill(sig);
    } else {
      server.close(() => process.exit(0));
    }
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
} else {
  const child = spawn("npx", ["next", "start"], { stdio: "inherit" });
  child.on("exit", (code) => process.exit(code ?? 1));
}
