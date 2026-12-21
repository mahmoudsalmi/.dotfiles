#!/usr/bin/env node
// Validate user Pi settings against the schema for the active Mise-managed Pi release.
// Fetches only the public, versioned schema; never transmits settings or prints setting values.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

function fail(message) {
  console.error(`Pi settings check: ${message}`);
  process.exit(2);
}

const agentDir = process.env.PI_CODING_AGENT_DIR || path.join(os.homedir(), ".pi", "agent");
let piBinary;
try {
  piBinary = execFileSync("mise", ["which", "pi"], { encoding: "utf8" }).trim();
} catch {
  fail("Mise could not resolve the active Pi executable.");
}
if (!fs.existsSync(piBinary)) fail("Mise's resolved Pi executable is missing.");
let cliVersion;
try {
  cliVersion = execFileSync(piBinary, ["--version"], { encoding: "utf8" }).trim();
} catch {
  fail("Could not read the active Pi CLI version.");
}
if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(cliVersion)) {
  fail("The active Pi CLI did not report a release version this checker recognizes.");
}

const settingsPath = path.join(agentDir, "settings.json");
const validatorPath = path.join(agentDir, "npm", "node_modules", "@earendil-works", "pi-schema", "dist", "index.js");
if (!fs.existsSync(settingsPath)) fail("User settings.json was not found.");
if (!fs.existsSync(validatorPath)) fail("The Pi JSON Schema validator is not installed.");

let settings;
try {
  settings = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
} catch {
  fail("settings.json is not valid JSON.");
}

const cacheRoot = process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache");
const cacheDir = path.join(cacheRoot, "mise", "pi-settings-schema");
const cachePath = path.join(cacheDir, `settings-${cliVersion}.json`);
const schemaUrl = `https://raw.githubusercontent.com/earendil-works/pi/v${cliVersion}/packages/coding-agent/schemas/settings.schema.json`;
let schema;
try {
  if (fs.existsSync(cachePath)) {
    const cached = JSON.parse(fs.readFileSync(cachePath, "utf8"));
    if (cached.piVersion === cliVersion && cached.schema?.$id === "https://pi.dev/schemas/settings.schema.json") {
      schema = cached.schema;
    }
  }
  if (!schema) {
    const response = await fetch(schemaUrl, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) fail(`Could not fetch the official settings schema for Pi ${cliVersion} (HTTP ${response.status}).`);
    schema = await response.json();
    if (schema.$id !== "https://pi.dev/schemas/settings.schema.json") fail("The downloaded settings schema did not have Pi's expected schema ID.");
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(cachePath, JSON.stringify({ piVersion: cliVersion, schema }, null, 2) + "\n", { mode: 0o600 });
  }
} catch (error) {
  if (error?.name === "SystemExit") throw error;
  fail("Could not obtain the version-matched Pi settings schema (network/cache error).");
}

const { compile } = await import(pathToFileURL(validatorPath).href);
let errors;
try {
  errors = compile(schema).errors(settings);
} catch {
  fail("The installed validator could not compile this release's schema; validation stopped rather than using a stale schema.");
}
if (errors.length) {
  console.error(`Pi settings check failed (${errors.length} validation error(s), Pi ${cliVersion}):`);
  for (const error of errors) console.error(`- ${error.path || "/"} [${error.keyword}]`);
  process.exit(1);
}
console.log(`Pi settings check passed (Pi ${cliVersion}; official release schema; 0 errors).`);
