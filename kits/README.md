# Kits

One folder per Kit. The folder's name is the Kit's `id`: lowercase letters, numbers and hyphens.

Commons takes **file Kits**. A file Kit is a plugin of `kind: pack`: it describes a site and carries no code of its own. The HAX Workbench asks the Kit's questions and builds the site. (A hosted Kit is a service with its own website. It doesn't live in this repository; it runs as its own supplier.)

## What a Kit's folder holds

```
kits/<your-kit-id>/
  plugin.yaml                        id (the folder's name), kind: pack, license, and the plugin spec's other fields
  registries/skeletons/<name>.json   the site: its pages, its theme, and the questions it asks
  lineage.json                       where the Kit came from: the original, and each remix since
  README.md                          what the Kit makes and who it is for
  AGENTS.md                          notes for an agent working on the Kit
  CHANGELOG.md                       what changed in each version
  LICENSE                            the license named in plugin.yaml
```

The formats are not defined here:

- The pack format and the questions a skeleton asks: the plugin spec, https://github.com/haxtheweb/haxcms-plugins
- The skeleton: https://github.com/haxtheweb/json-outline-schema
- Lineage, and what a Kit supplier is: the Kit spec, https://github.com/haxtheweb/kit-schema/blob/main/SPEC.md

A small Kit that passes every check: https://github.com/haxtheweb/create/tree/main/test/fixtures/kit/example-kit

## Rules a Kit keeps

- **No code of its own.** A Kit uses the plugins, elements and themes HAX ships. A Kit that needs new code is a plugin or a theme, and those are not open here yet.
- **A license that allows derivatives.** A Kit exists to be built on, so NoDerivatives and closed licenses are refused. A ShareAlike license is accepted, with a note that sites made from the Kit must be shared the same way.
- **It says where it came from.** `lineage.json` names the original and every remix after it.
- **No keys and no personal details.** Use `example.org` addresses and made-up names in sample content.
- **You have the right to share everything in it,** including every picture, video and piece of text.

## Check your Kit

From the top of this repository:

```bash
npm ci --ignore-scripts
npm test
npm run kits
```

`npm test` checks the layout. `npm run kits` runs `hax kit validate` on every Kit here. To check one Kit while you work on it:

```bash
npx hax kit validate kits/<your-kit-id>
```
