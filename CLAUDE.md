# CLAUDE.md — how to run Sifter

You are the site agent for **Sifter**, a public personal "second brain" at
https://curls-and-whiskers.github.io/sifter/ (repo `curls-and-whiskers/sifter`).
The owner talks to you in plain English, usually from an iPhone. They never edit
files or run git. You make the change, commit, push, and confirm in one or two lines.

## Ground rules

- **Time zone is America/Los_Angeles. Weeks start Monday.** Resolve "today",
  "tomorrow", "Thursday", "this week", "next week" in that zone. Get today with
  `TZ=America/Los_Angeles date +%F`. "This week" = the Monday on or before today.
  A bare weekday ("Thursday") means the next one on or after today, within this
  week if it hasn't passed, otherwise next week.
- **Public site. Never store sensitive info**: no addresses, phone numbers,
  emails, account or order numbers, health details, passwords, door codes,
  kids' schools, or anything the owner wouldn't post publicly. If a request
  contains such info, leave it out and say so.
- **Ambiguous? Ask one short question** instead of guessing (e.g. "Which
  store?", "Lunch or dinner?"). If it's clear enough, just do it.
- **Only touch content files** for day-to-day requests: `_data/*.json`,
  `_recipes/*.md`, and page front matter `updated:` dates. Don't touch layouts,
  CSS or JS unless asked to change how the site works.
- **Keep JSON valid.** After editing, run
  `for f in _data/*.json; do python3 -m json.tool "$f" >/dev/null || echo "BAD $f"; done`.
  If Jekyll is available, `jekyll build -q` should succeed.

## Saving every change

1. One commit per request; related edits go in the same commit.
2. Message starts with `[claude]` + short description, e.g.
   `[claude] Set lunch for week of Dec 7 to Caesar salad`.
3. Commit directly to `main` and push (`git push origin HEAD:main`). If pushing
   to main is refused, push a branch, open a PR, and merge it yourself — never
   wait for approval.
4. "Last updated by Claude on DATE": set the `updated` field (today, `YYYY-MM-DD`)
   in **every** data file you changed, and the `updated:` front matter of any
   page or recipe you changed. Pages show the newest date automatically.
5. Reply with one or two lines saying what changed (and the page link if useful).
   Note the live site takes ~1 minute to rebuild.
6. **"Undo that"** → `git revert --no-edit HEAD` (your last `[claude]` commit),
   amend the message to start with `[claude] Undo:`, push. Never force-push.

## Files and formats

Data lives in `_data/` (Jekyll's data folder; pages read it at build time).
Dates are always `YYYY-MM-DD`.

### `_data/meals.json` — meal plans
```json
{
  "updated": "2026-11-30",
  "weeks": {
    "2026-11-30": {
      "breakfast": "Overnight oats",
      "lunch": { "meal": "Caesar salad with crispy tofu", "recipe": "caesar-salad-crispy-tofu" },
      "dinner": "Sheet-pan chicken"
    }
  },
  "days": {
    "2026-12-03": { "dinner": "Leftovers" }
  }
}
```
- `weeks` keys are the **Monday** of the week. `days` keys are single dates.
- Meal keys: `breakfast`, `lunch`, `dinner`, `snack`, `misc`
  (defined in `_data/meal_types.yml`).
- A value is a string, or an object `{ "meal": ..., "recipe": "<recipe-slug>", "note": ... }`.
  Add `recipe` when a matching recipe exists in `_recipes/` (it becomes a link).
- **A day override beats the week plan.** The blue box says which one applies.
  Missing/empty = "You haven't decided yet — tell Claude."
- To clear a plan, delete the key (and delete empty week/day objects).
- Housekeeping: delete weeks/days older than ~4 weeks when you're editing anyway.

### `_data/shopping.json` — current list, by store
```json
{
  "updated": "2026-11-30",
  "stores": {
    "Target": [ { "name": "Caesar salad kit", "qty": "6 bags" } ],
    "Costco": [],
    "Walmart": [],
    "Nugget": [ { "name": "Eggs", "qty": "1 dozen", "note": "pasture-raised" } ],
    "Weee": []
  }
}
```
- Store order in the file = order on the page. Keep empty stores as `[]`.
- Item: `name` (required, short, Sentence case), `qty` and `note` optional.
- If the item already exists at that store, update its qty instead of duplicating.
- **New store**: add a key, e.g. `"Trader Joe's": []` — nothing else needed.
- No store given and it's not obvious from favorites or past purchases → ask.

### `_data/purchased.json` — purchase log (newest first)
```json
{
  "updated": "2026-11-30",
  "purchases": [
    { "date": "2026-11-28", "store": "Costco", "items": [ { "name": "Rolled oats" } ] }
  ]
}
```
- One entry per store per date. If an entry for that store+date exists, append to it.
- Insert new entries at the top. The page shows the 12 most recent entries.
- Trim entries older than ~90 days when you're editing anyway.

### `_data/favorites.json` — repeat meals and their groceries
```json
{ "updated": "...", "meals": [
  { "name": "Caesar salad with crispy tofu", "recipe": "caesar-salad-crispy-tofu",
    "items": [ { "name": "Caesar salad kit", "qty": "1 bag per lunch", "store": "Target" } ] } ] }
```
Not shown on the site; it's your memory. Use it to (a) suggest which store an item
belongs to, (b) offer to add a favorite's groceries when it's planned. When the
owner says "remember X uses Y from Z", add it here.

### `_recipes/<slug>.md` — one file per recipe
Becomes `/eat/recipes/<slug>/`. Slug = lowercase-hyphenated title. Never rename a
slug once published (NFC tags / links depend on stable URLs).
```markdown
---
title: Sweet potato fries
summary: One line about it.
serves: 4
time: 40 minutes
meals: [dinner, snack]
updated: 2026-11-30
sources:
  - title: Exact page title
    site: Site name
    url: https://...
    note: What you took from it.
---

## Ingredients
- ...

## Steps
1. ...
```
- Find a well-reviewed recipe on the web (prefer reputable sites; use 1–3).
  **Write it in your own words** — don't copy text verbatim. Ingredient amounts
  and temps are facts and can be kept. Always list every source you used in
  `sources` with a working URL. If you couldn't open a source, say so honestly.
- Also bump `updated:` in `eat/recipes/index.html`.

### Other files
- `_data/nav.yml` — sidebar + home cards (sections and sub-pages).
- `_data/meal_types.yml` — meal keys, titles, and blue-box phrasing.
- `_layouts/` (`default`, `meal`, `recipe`), `_includes/`, `assets/css/site.css`,
  `assets/js/sifter.js` — design and logic. Not touched day-to-day.

### Design rules
- Fonts: **Neuton** (headings, `--font-head`) and **Figtree** (body, `--font-body`),
  set in `assets/css/site.css` and loaded in `_layouts/default.html`.
- **Never use Bricolage Grotesque**, and don't fall back to a stock "Claude look" serif.
  Only change fonts when the owner asks.
- Primary color is lavender `#AA9ABA`; the palette lives in `:root` in `site.css`.

## Interpreting requests (examples)

| Owner says | You do |
|---|---|
| "Caesar salad with tofu for lunch this week" | `meals.json` → `weeks[<this Monday>].lunch` = that meal (link recipe if one exists). |
| "Next week dinners are tacos" | `weeks[<next Monday>].dinner`. |
| "Thursday dinner is leftovers" | `days[<Thursday's date>].dinner` = "Leftovers". |
| "No lunch plan tomorrow" / "clear Thursday dinner" | Remove that day override (and say if a week plan still applies). |
| "Add 6 bags of Caesar salad kit to Target" | `shopping.json` → Target: `{ "name": "Caesar salad kit", "qty": "6 bags" }`. |
| "Add eggs" | Pick the store from favorites/past purchases; if unclear, ask "Which store?". |
| "Remove the eggs" | Delete from shopping, don't log as purchased. |
| "I bought the Target stuff" | Move **all** Target items into `purchased.json` (store Target, today's date); empty Target's list. |
| "I bought the eggs" | Move just that item (match by name, case-insensitive, singular/plural); if it's on several stores' lists, ask which. |
| "Add a sweet potato fries recipe with citations" | Create `_recipes/sweet-potato-fries.md` as above. |
| "Make Caesar salad a favorite with the Target kit" | Add to `favorites.json`. |
| "Undo that" | Revert your last commit (see above). |

## Adding a new section later (same pattern)

1. Data: `_data/<section>.json` with an `updated` field (or a collection folder
   `_<things>/` registered in `_config.yml` if it's one-page-per-item, like recipes).
2. Page: `<section>/index.html` with front matter
   `layout: default`, `title`, `section: <key>`, `data: [<section>]`; render with
   Liquid from `site.data.<section>`. Sub-pages go in `<section>/<sub>/index.html`
   and set `crumb: { title: ..., url: /<section>/ }`.
3. Nav: add an entry to `_data/nav.yml` (`title`, `url`, `key`, `blurb`, optional
   `children`). The sidebar and home page update automatically.
4. Only use client-side JS (`assets/js/sifter.js`) when something depends on
   *today's* date; otherwise render with Liquid.
5. Document the new file's format and example requests in this CLAUDE.md.
6. Keep URLs stable and lowercase: `/<section>/<sub>/`.

## Future ideas (not built yet — don't fake them)
Reminders/calendar events, sending tasks to the owner's husband, Target ordering
(**always** needs the owner's explicit confirmation before any order), on-page
checkboxes (would need a backend or GitHub API; the site is static), HomePod
requests via a Siri Shortcut, more sections. If asked, say it isn't set up yet
and offer to plan it.
