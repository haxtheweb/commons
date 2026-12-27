#!/usr/bin/env node
// The repository's own checks: is everything where the layout says it goes, and is supplier.json still valid against
// the Kit spec? It reads files and reports. It never runs anything from a submission, and it does not judge whether a
// Kit is a good Kit: that is `hax kit validate` (npm run kits) and then a person.
//
//   node scripts/check.mjs [folder]     folder: a copy of this repository (the tests pass one); default is this one
import {
  closeSync,
  constants,
  fstatSync,
  openSync,
  readdirSync,
  readFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { load as loadYaml } from "js-yaml";

const requireHere = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));

/** One folder per kind of thing a supplier can serve. Commons starts with Kits; the others open later. */
export const KINDS = {
  kits: { open: true, name: "Kits" },
  plugins: { open: false, name: "plugins" },
  themes: { open: false, name: "themes" },
  waypoints: { open: false, name: "Waypoints" },
};

/** A submission's folder name. The same pattern as a Kit's `id` in the supplier definition (kit-schema). */
export const ID = /^[a-z0-9][a-z0-9-]{0,62}$/;

/** The parts of the supplier definition supplier.json holds. The Kits are added when the served file is built. */
const SUPPLIER_PARTS = ["kitSupplier", "identity", "capabilities", "cost"];

/** The Kit spec's supplier schema, from this repository's own install (never from a submission). */
export function supplierSchema() {
  return JSON.parse(
    readFileSync(
      requireHere.resolve(
        "@haxtheweb/kit-schema/schemas/kit-supplier.schema.json",
      ),
      "utf8",
    ),
  );
}

function validator(schema) {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  return ajv.compile(schema);
}

const told = (errors) =>
  (errors || []).map((e) => `${e.instancePath || "/"} ${e.message}`);

/** What a folder holds, as readdir reports it (a link is reported as a link, never followed); null when it is no folder. */
function entries(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true });
  } catch {
    return null;
  }
}

/** Every link (symbolic link) at or under a folder. A submission is plain files and folders only. */
function links(dir, found = []) {
  for (const entry of entries(dir) || []) {
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) found.push(path);
    else if (entry.isDirectory()) links(path, found);
  }
  return found;
}

/** A file's text, read without following a link; null when it is missing or is not a plain file. */
function readPlainFile(file) {
  let fd;
  try {
    fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW);
    return fstatSync(fd).isFile() ? readFileSync(fd, "utf8") : null;
  } catch {
    return null;
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

/**
 * Is everything where the layout says it goes?
 * @param {string} root a copy of this repository
 * @returns {string[]} what is wrong, one line each; empty when nothing is
 */
export function checkLayout(root) {
  const problems = [];
  const where = (path) => relative(root, path) || ".";
  for (const [kind, { open, name }] of Object.entries(KINDS)) {
    const dir = join(root, kind);
    const found = entries(dir);
    if (!found) {
      problems.push(`${kind}/ is missing`);
      continue;
    }
    if (!found.some((entry) => entry.name === "README.md" && entry.isFile()))
      problems.push(`${kind}/README.md is missing`);
    for (const entry of found) {
      if (entry.name === "README.md") continue;
      const path = join(dir, entry.name);
      if (entry.isSymbolicLink()) {
        problems.push(
          `${where(path)} is a link; a submission is plain files and folders`,
        );
        continue;
      }
      if (!entry.isDirectory()) {
        problems.push(
          `${where(path)}: only README.md and one folder per submission go in ${kind}/`,
        );
        continue;
      }
      if (!open) {
        problems.push(
          `${where(path)}: Commons is not taking ${name} yet (see ${kind}/README.md)`,
        );
        continue;
      }
      if (!ID.test(entry.name))
        problems.push(
          `${where(path)}: the folder name is the Kit's id: lowercase letters, numbers and hyphens, 63 at most, starting with a letter or number`,
        );
      for (const link of links(path))
        problems.push(
          `${where(link)} is a link; a submission is plain files and folders`,
        );
      problems.push(
        ...checkKitFolder(path, entry.name).map((p) => `${where(path)}: ${p}`),
      );
    }
  }
  return problems;
}

/** What the layout needs from a Kit's folder: a plugin.yaml of kind pack whose id is the folder's name. */
function checkKitFolder(dir, folder) {
  const text = readPlainFile(join(dir, "plugin.yaml"));
  if (text === null)
    return ["plugin.yaml is missing; a file Kit is a plugin of kind: pack"];
  let manifest;
  try {
    manifest = loadYaml(text);
  } catch (e) {
    // the reason only: a YAML error's full message quotes the file
    return [`plugin.yaml could not be read: ${e.reason || "not valid YAML"}`];
  }
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest))
    return ["plugin.yaml is not a list of fields"];
  const problems = [];
  if (manifest.kind !== "pack")
    problems.push("plugin.yaml: kind must be pack; a file Kit carries no code");
  if (manifest.id !== folder)
    problems.push(
      `plugin.yaml: id is ${JSON.stringify(manifest.id)}, and the folder is ${JSON.stringify(folder)}; they must match`,
    );
  return problems;
}

/**
 * Is supplier.json still what the Kit spec asks of a supplier definition, apart from its Kits?
 * @param {string} root a copy of this repository
 * @returns {string[]} what is wrong, one line each; empty when nothing is
 */
export function checkSupplier(root) {
  const text = readPlainFile(join(root, "supplier.json"));
  if (text === null) return ["supplier.json is missing"];
  let supplier;
  try {
    supplier = JSON.parse(text);
  } catch (e) {
    return [`supplier.json is not valid JSON: ${e.message}`];
  }
  if (!supplier || typeof supplier !== "object" || Array.isArray(supplier))
    return ["supplier.json is not an object"];
  const problems = [];
  if ("kits" in supplier)
    problems.push(
      "supplier.json: kits does not go here; each Kit is a folder in kits/, and the list is made from those folders",
    );
  const base = supplierSchema();
  const parts = {
    $schema: base.$schema,
    type: "object",
    required: SUPPLIER_PARTS,
    additionalProperties: false,
    properties: Object.fromEntries(
      SUPPLIER_PARTS.map((part) => [part, base.properties[part]]),
    ),
    $defs: base.$defs,
  };
  const { kits: _kits, ...rest } = supplier;
  const check = validator(parts);
  if (!check(rest))
    problems.push(...told(check.errors).map((p) => `supplier.json: ${p}`));
  return problems;
}

/**
 * The supplier definition a Workbench would read, with the Kits given. Used to show that supplier.json plus a Kit
 * makes a definition the Kit spec accepts; the served file is not built yet (README.md says why).
 * @returns {{ definition: object, problems: string[] }}
 */
export function supplierDefinition(root, kits) {
  const supplier = JSON.parse(
    readFileSync(join(root, "supplier.json"), "utf8"),
  );
  const definition = { ...supplier, kits };
  const check = validator(supplierSchema());
  return {
    definition,
    problems: check(definition) ? [] : told(check.errors),
  };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const root = resolve(process.argv[2] || join(HERE, ".."));
  const problems = [...checkLayout(root), ...checkSupplier(root)];
  for (const problem of problems) console.error(`FAIL ${problem}`);
  if (problems.length) {
    console.error(`\n${problems.length} problem(s) in ${root}`);
    process.exit(1);
  }
  console.log("ok   the layout and supplier.json");
}
