#!/usr/bin/env node
import { startPartyDatabase } from "./party-database.mjs";

try {
  startPartyDatabase();
  console.log("The party database is ready.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
