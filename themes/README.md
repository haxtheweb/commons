# Themes

**Not open yet.** Commons starts with Kits. This folder is here so the layout is settled: one folder per theme, named for the theme.

A theme is code that runs in every visitor's browser, so themes wait until signing is worked out for them ([haxtheweb/issues#3534](https://github.com/haxtheweb/issues/issues/3534)). Until then the checks refuse anything added here.

When this folder opens, a theme will be checked with the HAX CLI's own audits: `hax audit theme` (the theme contract), `hax audit` (the DDD design system) and `hax audit schema`.

The themes HAX ships live in https://github.com/haxtheweb/webcomponents, not here. A Kit in [`kits/`](../kits/) can use any of them.
