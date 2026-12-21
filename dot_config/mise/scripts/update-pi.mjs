#!/usr/bin/env node
// Select/install a Mise-managed Pi version, reconcile Pi extension packages, then validate settings.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

function fail(message) {
  console.error(`pi:update: ${message}`);
  process.exit(2);
}

function run(command, args, { capture = false } = {}) {
  try {
    const result = execFileSync(command, args, {
      encoding: "utf8",
      stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
    });
    return capture ? result.trim() : "";
  } catch (error) {
    if (capture) {
      const stderr = typeof error?.stderr === "string" ? error.stderr.trim() : "";
      fail(stderr || `Command failed: ${command} ${args.join(" ")}`);
    }
    process.exit(error?.status || 1);
  }
}

const requested = process.env.usage_version || "latest";
const dryRun = process.env.usage_dry_run === "true";
if (requested !== "latest" && !/^\d+(?:\.\d+){0,2}(?:-[0-9A-Za-z.-]+)?$/.test(requested)) {
  fail("provide 'latest' or a Pi release version/prefix such as 1.10.0 or 1.10");
}

let resolved;
try {
  resolved = run("mise", ["latest", requested === "latest" ? "pi" : `pi@${requested}`], { capture: true });
} catch {
  fail(`Mise could not resolve Pi version '${requested}'.`);
}
if (!resolved) {
  fail(`Mise has no available Pi release matching '${requested}'. Check availability with: mise latest pi@${requested}`);
}
if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(resolved)) {
  fail("Mise returned a version format this task does not recognize.");
}
if (/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(requested) && requested !== resolved) {
  fail(`requested exact version ${requested}, but Mise resolved ${resolved}; pin was not changed.`);
}

function activePiVersion() {
  const activePi = run("mise", ["which", "pi"], { capture: true });
  if (!fs.existsSync(activePi)) fail("Mise's active Pi executable is missing.");
  return { path: activePi, version: run(activePi, ["--version"], { capture: true }) };
}

let currentVersion;
try {
  currentVersion = activePiVersion().version;
} catch {
  fail("could not determine the currently active Pi version.");
}

console.log(`Mise Pi version: ${currentVersion} -> ${resolved}${dryRun ? " (dry run)" : ""}`);
if (dryRun) {
  if (currentVersion !== resolved) run("mise", ["use", "--global", "--pin", "--dry-run", `pi@${resolved}`]);
  else console.log("Pi is already at the selected version.");
  console.log("Dry run only: extension packages will not be updated.");
  process.exit(0);
}

if (currentVersion !== resolved) {
  run("mise", ["use", "--global", "--pin", `pi@${resolved}`]);
  const configHome = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config");
  run("chezmoi", ["add", "--secrets", "error", path.join(configHome, "mise", "config.toml")]);
  console.log("Synchronized the Pi version pin into the chezmoi source; review and commit/push that dotfiles change.");
  console.log(`If rollback is needed: mise run pi:update --version ${currentVersion}`);
}

let installed;
try {
  installed = activePiVersion();
  if (installed.version !== resolved) fail(`expected Pi ${resolved} after Mise install, found ${installed.version}.`);
} catch {
  fail("could not verify the Pi version after the Mise operation.");
}

console.log("Reconciling all configured Pi extension packages...");
run(installed.path, ["update", "--extensions"]);
console.log("Validating user Pi settings against the selected Pi release...");
run("mise", ["run", "pi:settings-check"]);
