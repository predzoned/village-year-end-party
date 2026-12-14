import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(fileURLToPath(import.meta.url), "../../..");
// No encryption needed: the connection never leaves this computer.
const DATABASE_URL =
  "postgresql://postgres:postgres@127.0.0.1:55322/postgres?sslmode=disable";

/**
 * @param {string} command
 * @param {string[]} args
 * @param {{ input?: string; failureHint: string }} options
 */
function run(command, args, { input, failureHint }) {
  const result = spawnSync(command, args, {
    cwd: REPO_ROOT,
    encoding: "utf8",
    input,
  });
  if (result.status !== 0) {
    const details = result.error?.message ?? `${result.stdout}${result.stderr}`;
    throw new Error(`${failureHint}\n\nDetails: ${details}`);
  }
}

/** @param {string} sql */
export function runSql(sql) {
  run(
    "docker",
    [
      "compose",
      "exec",
      "-T",
      "database",
      "psql",
      "-q",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "postgres",
    ],
    { input: sql, failureHint: "The database refused the change." },
  );
}

export function startPartyDatabase() {
  run("docker", ["info"], {
    failureHint:
      "Docker is not running. Open Docker Desktop, wait until it says it is running, then try again.",
  });
  run("docker", ["compose", "up", "--detach", "--wait"], {
    failureHint: "The database did not start.",
  });
  run("supabase", ["migration", "up", "--db-url", DATABASE_URL], {
    failureHint: "The database tables could not be updated.",
  });
}
