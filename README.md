# PokeRogue Moveset Planner

Live at https://pokebunny.github.io/pokerogue-moveset-planner/

A moveset planner for [PokeRogue](https://pokerogue.net). Most coverage
calculators treat every move type the same. This one assumes your Pokémon's
best STAB moves are already in the moveset and ranks the moves it can
actually learn (level-up, TM, egg and rare egg moves) by how much damage they
add on top. That way, hitting the Pokémon that resist your STAB counts the most,
and stat-boosting and healing moves compete on equal terms: a boost or a heal
multiplies every hit, so it wins when there's little coverage left to gain. A
moveset gets one boosting move and one healing move at most, so the rest of its
slots go to attacks. Weather counts when your Pokémon sets it itself: a weather
ability does it for free, a weather move costs a turn like any boost.

## How it scores

Each move gets a damage estimate against each target: power × accuracy × hits ×
the attacking stat it uses × STAB × type effectiveness. Both sides' abilities
are taken into account (Levitate, Flash Fire, Thick Fat, Filter, Adaptability,
Pixilate, Technician, Tinted Lens and so on), and your passive can be added.
Against each target you use your hardest-hitting move. The score is the
average of log₂ of that hit, so turning a resisted STAB hit into a neutral one
counts about as much as upgrading neutral STAB to super effective.
[SCORING.md](SCORING.md) has the details and lists what isn't modelled.

Targets can be every fully evolved Pokémon, every Pokémon and form, the Elite
Four and Champion teams, gym leader teams, each type combo once, or a single
Pokémon (scored against its real Defense and Sp. Def).

## Data

`data/pokerogue.json` is generated from PokeRogue's source code by
`scripts/extract.py`. The script reads the TypeScript as text and never runs it.
A GitHub Action (`.github/workflows/update-data.yml`) regenerates the file
every Monday and commits it if anything changed. You can also run it by hand
from the Actions tab.

To regenerate it locally:

```sh
git clone --depth 1 https://github.com/pagefaultgames/pokerogue ../pokerogue
git clone --depth 1 --filter=blob:none --sparse https://github.com/pagefaultgames/pokerogue-locales ../locales
git -C ../locales sparse-checkout set en
python3 scripts/extract.py ../pokerogue ../locales data/pokerogue.json
```

## Running it

It's a static site: `index.html`, `app.js` and the data file. Serve the folder
with something like `python3 -m http.server` and open http://localhost:8000.
Opening `index.html` directly from disk won't load the data.

Every push to `main` deploys it to GitHub Pages
(`.github/workflows/deploy-pages.yml`), and so does the weekly data update.
The repository's Pages source must be set to GitHub Actions.

## License

AGPL-3.0, the same as PokeRogue, whose data this is built from. This is a fan
tool and isn't affiliated with PokeRogue or Pagefault Games. Pokémon is © Nintendo,
Game Freak and The Pokémon Company.
