#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { startPartyDatabase } from "../db-start/party-database.mjs";

const REPO_ROOT = resolve(fileURLToPath(import.meta.url), "../../..");
const NEXT_CLI_PATH = createRequire(import.meta.url).resolve(
  "next/dist/bin/next",
);
const THIS_COMPUTER_ONLY = "127.0.0.1";
const PORT = "3000";

function buildApp() {
  const result = spawnSync(process.execPath, [NEXT_CLI_PATH, "build"], {
    cwd: REPO_ROOT,
    stdio: "inherit",
  });
  if (result.status !== 0) throw new Error("The app could not be built.");
}

function serveApp() {
  const server = spawn(
    process.execPath,
    [NEXT_CLI_PATH, "start", "-H", THIS_COMPUTER_ONLY, "-p", PORT],
    { cwd: REPO_ROOT, stdio: "inherit" },
  );
  server.on("exit", (exitCode) => {
    process.exitCode = exitCode ?? 1;
  });
}

try {
  console.log("1/3 Starting the database…");
  startPartyDatabase();
  console.log("2/3 Preparing the app…");
  buildApp();
  console.log(`3/3 Open http://localhost:${PORT} in Chrome.`);
  serveApp();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
