# HAX Commons

HAX Commons is where the [HAX](https://haxtheweb.org) community shares Kits. A **Kit** is a starting point for a HAX site: the pages, the look and the questions to ask, ready to assemble. You send one in as a pull request. Automated checks run on it, a person reviews it, and an accepted Kit is listed here.

Commons is HAX's own community **supplier**. A supplier is anything that serves Kits (and later plugins, themes and Waypoints) to a HAX install. Anyone can run one. Commons is the one that takes pull requests from everyone.

## Where things stand

This repository is new. Today it holds the layout, the checks and this guide.

| Piece                                                          | Status                                                                                             |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Sending in a Kit by pull request                               | Open                                                                                               |
| Automated Kit checks on every pull request                     | Working                                                                                            |
| Plugins, themes and Waypoints                                  | Not open yet. Commons starts with Kits                                                             |
| The website at `commons.hax.cloud`                             | Not live yet                                                                                       |
| The supplier file HAX reads (`/.well-known/kit-supplier.json`) | Not built yet. See [The supplier file](#the-supplier-file)                                         |
| A HAX install connecting to Commons and offering its Kits      | Not built yet. Tracked in [haxtheweb/issues#3534](https://github.com/haxtheweb/issues/issues/3534) |

## What goes where

| Folder                     | Holds                                               | Taking submissions |
| -------------------------- | --------------------------------------------------- | ------------------ |
| [`kits/`](kits/)           | File Kits, one folder each                          | Yes                |
| [`plugins/`](plugins/)     | HAXcms plugins                                      | Not yet            |
| [`themes/`](themes/)       | Themes                                              | Not yet            |
| [`waypoints/`](waypoints/) | Waypoints: places a site can be stored or published | Not yet            |

## Send in a Kit

1. Make your Kit. A file Kit is a folder with a `plugin.yaml` of `kind: pack`, a skeleton and a few documents. [`kits/README.md`](kits/README.md) lists what goes in it.
2. Fork this repository and put the Kit in `kits/<your-kit-id>/`. The folder name is the Kit's `id`.
3. Run the checks:

   ```bash
   npm ci --ignore-scripts
   npm test
   npm run kits
   ```

4. Open a pull request with that one Kit in it, and fill in the template.

[CONTRIBUTING.md](CONTRIBUTING.md) has the rules a submission keeps and what a reviewer looks for.

## What happens to a pull request

1. **Checks run.** `npm test` checks the layout: the Kit is in its own folder, the folder is named for its `id`, and nothing in it is a link. `npm run kits` runs [`hax kit validate`](https://github.com/haxtheweb/create#readme), the same Kit checks the HAX CLI gives everyone:
   - it is a valid plugin of `kind: pack`
   - it carries no code of its own
   - it uses only plugins, elements and themes HAX ships
   - its license allows derivatives
   - it says where it came from (`lineage.json`)
   - it holds no keys or personal details
   - its skeleton and questions are valid, and a test site can be laid out from it
   - it has a README, an AGENTS file and a changelog
     An error fails the check. A warning is shown to the reviewer and does not fail it.

2. **A person reviews it.** The checks only report. A person decides whether the Kit's purpose, content, naming and media rights are right for Commons. No check accepts a Kit, and no agent does.
3. **It is merged and listed.**

## The supplier file

A HAX install learns about a Kit supplier from one file the supplier serves at `/.well-known/kit-supplier.json` ([the Kit spec](https://github.com/haxtheweb/kit-schema/blob/main/SPEC.md)). It says who the supplier is, what its Kits can do, and which Kits it offers.

[`supplier.json`](supplier.json) holds the first part for Commons: who it is and what its Kits can do. `npm test` checks it against the Kit spec. The list of Kits is not written by hand. It will be made from the folders in `kits/`.

The served file is not built yet, for two reasons:

- The Kit spec does not allow a supplier with no Kits, so there is nothing valid to serve until the first Kit is accepted.
- Each Kit in the list needs an address where its pack downloads, and how a pack is packaged and signed is still being worked out ([haxtheweb/issues#3463](https://github.com/haxtheweb/issues/issues/3463), [haxtheweb/issues#3534](https://github.com/haxtheweb/issues/issues/3534)).

## How Commons fits with the rest

- **[suppliers.hax.cloud](https://github.com/haxtheweb/issues/issues/3534)** is the directory of certified suppliers. Commons will be one supplier listed there.
- **Built-in Kits** ship with HAX itself and do not come through Commons.
- **Other suppliers**, such as a hosted Kit service or an organization's own, run on their own and can be listed beside Commons.
- An install chooses which suppliers it uses. The plan is for a new install to start with Commons, and for whoever runs the install to be able to turn it off.

## Questions and problems

Questions, ideas and bugs go to the one HAX issue queue: https://github.com/haxtheweb/issues/issues (start the title with `[commons]`).

If you find something harmful in a Kit, report it privately. The [HAX security policy](https://github.com/haxtheweb/.github/blob/main/SECURITY.md) says how.

## License

The files that make up this repository (its scripts, checks and guides) are Apache-2.0. See [LICENSE](LICENSE). Each Kit names its own license in its `plugin.yaml` and carries its own `LICENSE` file. A Kit's license must allow derivatives, because a Kit exists to be built on.
