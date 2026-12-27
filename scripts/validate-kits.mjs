#!/usr/bin/env node
// Runs the HAX CLI's Kit checks (`hax kit validate`) on every Kit in kits/, with the CLI this repository installs.
// `hax kit validate` stops with an error when a folder holds no Kit at all, so with no Kits yet this says so and
// passes. An error fails the run. A warning is printed for the reviewer and does not fail it: some warnings are facts
// to weigh, not faults (a ShareAlike license is one). The checks only report: a person still reviews purpose, content,
// naming and media rights.
//
//   node scripts/validate-kits.mjs [kits folder]     default is this repository's kits/
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const requireHere = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));

/** The `hax` program of the CLI installed here (never one a submission brings). */
export function haxProgram() {
  const manifest = requireHere.resolve("@haxtheweb/create/package.json");
  const { bin } = JSON.parse(readFileSync(manifest, "utf8"));
  return join(dirname(manifest), bin.hax);
}

/** The folders in kits/, one per Kit. */
export function kitFolders(kitsDir) {
  let found;
  try {
    found = readdirSync(kitsDir, { withFileTypes: true });
  } catch {
    return [];
  }
  return found
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

/** @returns {number} the exit code: 0 when no Kit has an error, or there are no Kits */
export function validateKits(kitsDir, { stdio = "inherit" } = {}) {
  const kits = kitFolders(kitsDir);
  if (!kits.length) {
    console.log("No Kits in kits/ yet, so there is nothing to check.");
    return 0;
  }
  const run = spawnSync(
    process.execPath,
    [haxProgram(), "kit", "validate", kitsDir, "--no-i", "--y"],
    { stdio },
  );
  return run.status ?? 1;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  process.exit(
    validateKits(resolve(process.argv[2] || join(HERE, "..", "kits"))),
  );
