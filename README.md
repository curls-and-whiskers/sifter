# Sifter

A calm, mobile-first personal second brain, published at
**https://curls-and-whiskers.github.io/sifter/**. Claude updates it from plain-English
requests; see [`CLAUDE.md`](CLAUDE.md) for the agent's rules and every data format.

## How it's built
Plain Jekyll, which GitHub Pages builds automatically (no Actions, no plugins).
Content lives in data/markdown files; layouts never need editing for day-to-day updates.
Today's meal is worked out in the browser (America/Los_Angeles, weeks start Monday),
so the page is right every day without a rebuild.

```
_data/meals.json        week plans + day overrides per meal
_data/shopping.json     current list, grouped by store
_data/purchased.json    purchase log (store + date)
_data/favorites.json    repeat meals and their groceries (Claude's memory)
_data/nav.yml           sidebar + home page sections
_data/meal_types.yml    meal types and blue-box wording
_recipes/*.md           one recipe per file -> /eat/recipes/<slug>/
eat/...                 page shells (Eat, each meal, shopping, recipes)
_layouts/ _includes/    templates
assets/css/site.css     design (lavender #AA9ABA palette; Neuton headings + Figtree body)
assets/js/sifter.js     mobile menu + "today" meal logic
assets/*.png, .ico      logo, favicon, iPhone home-screen icon (icon-512.png is the master)
```

## Stable URLs
`/sifter/` · `/sifter/eat/` · `/sifter/eat/breakfast/` · `/lunch/` · `/dinner/` ·
`/snack/` · `/misc/` · `/sifter/eat/shopping/` · `/sifter/eat/recipes/` ·
`/sifter/eat/recipes/<slug>/`

## Preview locally (optional)
`gem install jekyll && jekyll serve` then open http://localhost:4000/sifter/

## Clearing the example content
Just tell Claude "clear the example data". (By hand: empty `weeks`/`days` in
`meals.json`, set every store to `[]` in `shopping.json`, empty `purchases` and
favorites `meals`, and delete `_recipes/caesar-salad-crispy-tofu.md`.)
