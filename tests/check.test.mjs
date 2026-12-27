// The layout checks (scripts/check.mjs) and the Kit runner (scripts/validate-kits.mjs), on copies of this repository
// made in a temporary folder: one that follows the layout, and one for each thing the checks must catch.
import assert from "node:assert/strict";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  checkLayout,
  checkSupplier,
  KINDS,
  supplierDefinition,
} from "../scripts/check.mjs";
import { kitFolders, validateKits } from "../scripts/validate-kits.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const made = [];
after(() =>
  made.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
);

/** A copy of the layout: the four folders with their READMEs, and supplier.json. */
function copy() {
  const root = mkdtempSync(join(tmpdir(), "commons-"));
  made.push(root);
  for (const kind of Object.keys(KINDS)) {
    mkdirSync(join(root, kind));
    cpSync(join(REPO, kind, "README.md"), join(root, kind, "README.md"));
  }
  cpSync(join(REPO, "supplier.json"), join(root, "supplier.json"));
  return root;
}

/** The least a Kit's folder needs for the layout: a plugin.yaml of kind pack with the folder's name as its id. */
function kit(root, folder, manifest = `id: ${folder}\nkind: pack\n`) {
  const dir = join(root, "kits", folder);
  mkdirSync(dir, { recursive: true });
  if (manifest !== null) writeFileSync(join(dir, "plugin.yaml"), manifest);
  return dir;
}

const has = (problems, pattern) =>
  assert.ok(
    problems.some((p) => pattern.test(p)),
    `expected ${pattern} in ${JSON.stringify(problems)}`,
  );

test("this repository follows its own layout", () => {
  assert.deepEqual(checkLayout(REPO), []);
  assert.deepEqual(checkSupplier(REPO), []);
});

test("an empty copy of the layout passes", () => {
  const root = copy();
  assert.deepEqual(checkLayout(root), []);
  assert.deepEqual(checkSupplier(root), []);
});

test("a Kit in a folder named for its id passes", () => {
  const root = copy();
  kit(root, "pizza-shop");
  assert.deepEqual(checkLayout(root), []);
});

test("a folder name that is not an id is refused", () => {
  for (const folder of ["Pizza-Shop", "pizza_shop", "-pizza", "a".repeat(64)]) {
    const root = copy();
    kit(root, folder);
    has(checkLayout(root), /folder name is the Kit's id/);
  }
});

test("a plugin.yaml whose id is not the folder's name is refused", () => {
  const root = copy();
  kit(root, "pizza-shop", "id: taco-stand\nkind: pack\n");
  has(checkLayout(root), /id is "taco-stand", and the folder is "pizza-shop"/);
});

test("a plugin that is not a pack is refused", () => {
  const root = copy();
  kit(root, "pizza-shop", "id: pizza-shop\nkind: plugin\n");
  has(checkLayout(root), /kind must be pack/);
  const none = copy();
  kit(none, "pizza-shop", "id: pizza-shop\n");
  has(checkLayout(none), /kind must be pack/);
});

test("a Kit folder with no plugin.yaml, or one that cannot be read, is refused", () => {
  const missing = copy();
  kit(missing, "pizza-shop", null);
  has(checkLayout(missing), /plugin\.yaml is missing/);
  const broken = copy();
  kit(broken, "pizza-shop", "id: [pizza-shop\n");
  has(checkLayout(broken), /plugin\.yaml could not be read/);
  const list = copy();
  kit(list, "pizza-shop", "- pizza-shop\n");
  has(checkLayout(list), /not a list of fields/);
});

test("a link anywhere in a submission is refused", () => {
  const inside = copy();
  const dir = kit(inside, "pizza-shop");
  mkdirSync(join(dir, "registries"));
  symlinkSync("/etc", join(dir, "registries", "skeletons"));
  has(checkLayout(inside), /kits\/pizza-shop\/registries\/skeletons is a link/);
  const top = copy();
  symlinkSync(join(top, "plugins"), join(top, "kits", "pizza-shop"));
  has(checkLayout(top), /kits\/pizza-shop is a link/);
});

test("a loose file beside the Kit folders is refused", () => {
  const root = copy();
  writeFileSync(join(root, "kits", "pizza-shop.zip"), "");
  has(checkLayout(root), /only README\.md and one folder per submission/);
});

test("a submission to a folder that is not open yet is refused", () => {
  for (const kind of ["plugins", "themes", "waypoints"]) {
    const root = copy();
    mkdirSync(join(root, kind, "something"));
    has(
      checkLayout(root),
      /Commons is not taking (plugins|themes|Waypoints) yet/,
    );
  }
});

test("a missing folder or README is reported", () => {
  const root = copy();
  rmSync(join(root, "themes"), { recursive: true });
  rmSync(join(root, "kits", "README.md"));
  const problems = checkLayout(root);
  has(problems, /^themes\/ is missing$/);
  has(problems, /^kits\/README\.md is missing$/);
});

test("supplier.json: what the Kit spec refuses is refused here", () => {
  const edit = (change) => {
    const root = copy();
    const { definition } = supplierDefinition(root, []);
    delete definition.kits;
    change(definition);
    writeFileSync(join(root, "supplier.json"), JSON.stringify(definition));
    return checkSupplier(root);
  };
  has(
    edit((s) => (s.identity.machineName = "Commons HAX Cloud")),
    /\/identity\/machineName/,
  );
  has(
    edit((s) => (s.cost = "$5")),
    /\/cost/,
  );
  has(
    edit((s) => (s.price = 5)),
    /must NOT have additional properties/,
  );
  has(
    edit((s) => delete s.capabilities.customCode),
    /\/capabilities/,
  );
  has(
    edit((s) => delete s.identity.owner),
    /\/identity/,
  );
  has(
    edit((s) => (s.kits = [])),
    /kits does not go here/,
  );
});

test("supplier.json: missing or not JSON is reported", () => {
  const root = copy();
  writeFileSync(join(root, "supplier.json"), "{ not json");
  has(checkSupplier(root), /not valid JSON/);
  rmSync(join(root, "supplier.json"));
  has(checkSupplier(root), /supplier\.json is missing/);
});

test("supplier.json plus a Kit makes a supplier definition the Kit spec accepts", () => {
  const { definition, problems } = supplierDefinition(REPO, [
    {
      id: "pizza-shop",
      name: "Pizza shop",
      kind: "file",
      url: "https://commons.hax.cloud/kits/pizza-shop.zip",
      includes: { theme: "clean-one", customCode: false, choices: true },
    },
  ]);
  assert.deepEqual(problems, []);
  assert.equal(definition.identity.machineName, "commons.hax.cloud");
  // the Kit spec does not allow a supplier with no Kits, which is why no served file is built yet
  assert.notDeepEqual(supplierDefinition(REPO, []).problems, []);
  // a Kit may not use more than its supplier declares: Commons Kits carry no code of their own
  assert.equal(definition.capabilities.customCode.available, false);
});

test("the Kit runner passes when there are no Kits, and lists Kit folders by name", () => {
  const root = copy();
  assert.deepEqual(kitFolders(join(root, "kits")), []);
  assert.equal(validateKits(join(root, "kits")), 0);
  kit(root, "taco-stand");
  kit(root, "pizza-shop");
  assert.deepEqual(kitFolders(join(root, "kits")), [
    "pizza-shop",
    "taco-stand",
  ]);
  assert.deepEqual(kitFolders(join(root, "nowhere")), []);
});

// tests/fixtures/example-kit is a copy of the HAX CLI's own passing example Kit:
// https://github.com/haxtheweb/create/tree/main/test/fixtures/kit/example-kit
test("the Kit runner passes a Kit the HAX CLI's Kit checks pass, and fails one they fail", () => {
  const root = copy();
  const dir = join(root, "kits", "example-kit");
  cpSync(join(REPO, "tests", "fixtures", "example-kit"), dir, {
    recursive: true,
  });
  assert.deepEqual(checkLayout(root), []);
  assert.equal(validateKits(join(root, "kits"), { stdio: "ignore" }), 0);
  rmSync(join(dir, "lineage.json"));
  assert.equal(validateKits(join(root, "kits"), { stdio: "ignore" }), 1);
});
