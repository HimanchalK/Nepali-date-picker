#!/usr/bin/env node
// Runs the calendar library tests under several time zones. Date conversion
// depends on the runtime's zone (and its DST rules), and Node only reads TZ at
// startup, so each zone needs its own Jest process.
import { spawnSync } from "node:child_process";

const ZONES = [
  "UTC",
  "Asia/Kathmandu", // UTC+5:45, the primary audience
  "America/New_York", // northern-hemisphere DST, behind UTC
  "Australia/Sydney", // southern-hemisphere DST, ahead of UTC
  "Pacific/Kiritimati", // UTC+14
  "Pacific/Pago_Pago", // UTC-11
];

let failed = [];
for (const tz of ZONES) {
  console.log(`\n=== TZ=${tz} ===`);
  const result = spawnSync("pnpm", ["exec", "jest", "__tests__/nepali-date", "--silent"], {
    stdio: "inherit",
    env: { ...process.env, TZ: tz },
    shell: process.platform === "win32",
  });
  if (result.status !== 0) failed.push(tz);
}

if (failed.length) {
  console.error(`\nFailed in: ${failed.join(", ")}`);
  process.exit(1);
}
console.log(`\nAll calendar tests passed in ${ZONES.length} time zones.`);
