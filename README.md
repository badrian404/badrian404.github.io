# badrian404.github.io

My personal landing page: a single welcome page that links to every public site I've
published, each with a one-sentence description. Live at **https://badrian404.github.io/**.

## How it stays current

`index.html` is **generated**, not hand-edited. A GitHub Action
([`.github/workflows/update.yml`](.github/workflows/update.yml)) runs every day (and on
demand) and:

1. asks the GitHub API for every public, non-fork repo on this account that has GitHub
   Pages enabled,
2. keeps the ones with a built Pages site,
3. also picks up any folder in this repo that has its own `index.html` (for example
   [`lost-in-space/`](lost-in-space/)), which is served at `https://badrian404.github.io/<folder>/`,
4. adds the pages listed in [`extra.json`](extra.json), for pages that live inside another
   project,
5. rewrites `index.html` with a card per site, and
6. commits the result if anything changed.

So when I publish a new Pages site, it shows up here on its own within a day — no manual
step.

## Changing a description

One-sentence descriptions live in [`descriptions.json`](descriptions.json), keyed by repo
name. Edit a line there (or add a new repo) and the next run picks it up. A repo not listed
in that file falls back to its GitHub "About" description.

A different display name for a card goes in [`titles.json`](titles.json), also keyed by repo name.

The falling-block title is drawn by [`scripts/title.mjs`](scripts/title.mjs).

## Logos, screenshots and hiding a site

- `home/icons/<name>.svg` is the small logo and `home/shots/<name>.webp` (800x500) is the
  screenshot for the site with that name. Both are optional.
- Names listed in [`hidden.json`](hidden.json) are left off the welcome page. The sites
  themselves stay online; remove the name to list one again.

## Visitor counter

Every page carries the [GoatCounter](https://badrian404.goatcounter.com/) tag. The same workflow runs
[`scripts/counter.mjs`](scripts/counter.mjs) daily and whenever a page changes, and adds the tag to any page in this repo
that lacks it. Sites in their own repo need the tag in their own `index.html`.

## Run it locally

```bash
node scripts/generate.mjs        # no token: works but may hit API rate limits
GH_TOKEN=xxxx node scripts/generate.mjs   # authenticated, recommended
```
