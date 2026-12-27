# Contributing to HAX Commons

Thank you for sharing what you made. This page covers sending something in to Commons. For everything else about contributing to HAX, see the [organization guide](https://github.com/haxtheweb/.github/blob/main/CONTRIBUTING.md) and the [Code of Conduct](https://github.com/haxtheweb/.github/blob/main/CODE_OF_CONDUCT.md).

## What you can send in

Kits. Plugins, themes and Waypoints are not open yet ([README.md](README.md#what-goes-where)).

## Rules a submission keeps

- **One Kit per pull request.** A reviewer says yes or no to one thing at a time.
- **It lives in its own folder,** `kits/<your-kit-id>/`, and a pull request that adds a Kit changes nothing outside that folder.
- **It is yours to share.** You made it, or its license lets you pass it on, and `lineage.json` says where it came from.
- **Its license allows derivatives.**
- **It carries no code, no keys and no personal details.**
- **Plain files and folders only.** No links (symbolic links) and no archives.
- **It passes the checks** before you ask for a review. [`kits/README.md`](kits/README.md) shows how to run them.

## Updating a Kit

Send a pull request that changes only that Kit's folder. Raise `version` in `plugin.yaml` and say what changed in `CHANGELOG.md`. If you are not the Kit's author, say so in the pull request, and add your remix to `lineage.json`.

## What a reviewer looks for

The checks answer "is this a valid Kit?". A person answers the rest:

- **Purpose.** Is it clear what the Kit makes and who it is for?
- **Content.** Is the sample content appropriate, accurate enough to start from, and accessible?
- **Naming.** Does the name describe the Kit without borrowing someone else's name or brand?
- **Rights.** Can every picture, video and piece of text be shared under the Kit's license?

A reviewer may ask for changes, and may decline a Kit that passes every check.

## Taking a Kit down

Anyone can ask for a Kit to be removed by opening an issue at https://github.com/haxtheweb/issues/issues with `[commons]` at the start of the title. Report anything harmful privately, as the [HAX security policy](https://github.com/haxtheweb/.github/blob/main/SECURITY.md) describes.

## Working on the repository itself

Changes to the scripts, checks and guides are welcome too.

```bash
npm ci --ignore-scripts
npm test
npm run lint
```

`npm test` runs the layout checks and their tests. `npm run lint` checks formatting (`npm run format` fixes it). [AGENTS.md](AGENTS.md) has the rules for working here.
