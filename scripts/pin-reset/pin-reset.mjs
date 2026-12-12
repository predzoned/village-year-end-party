#!/usr/bin/env node
import { runSql } from "../db-start/party-database.mjs";

const FORGET_PIN_SQL = "delete from staff_sessions; delete from staff_pin;";

try {
  runSql(FORGET_PIN_SQL);
  console.log("The staff PIN is gone. Open the staff area to set a new one.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
