# Formula0

Design it. Tune it. Race it.

A 3D open-wheel racing game that runs in the browser, on phones and computers. Shape your own car, plan your tires and fuel, then race a full championship on real circuit layouts, with a paddock that remembers what you did.

**Play:** https://f-zero.daviddavid.world

## Run it on your computer

There is nothing to build. Serve the folder and open it:

```
python3 -m http.server 8000
```

Then go to http://localhost:8000. Opening `index.html` directly will not work, because browsers block game files loaded that way.

## Where things are

| Folder | What it holds |
| --- | --- |
| `js/` | The game. `main.js` runs it, `sim.js` is the physics and race rules, `life.js` is the career |
| `js/mind.js` | What the paddock learns about you: how you drive, answer and spend your days |
| `js/asks.js`, `js/room.js` | Press conferences |
| `js/story.js`, `js/scenes.js`, `js/sets.js` | Days off: the people, the playable scenes and the places |
| `js/grounds.js`, `js/paddock.js` | The paddock model and its screens |
| `js/book.js` | Records, season by season |
| `heads/`, `bodies/` | Driver faces, outfits and recorded movement, one small file each |
| `voice/` | Recorded clips for the commentators and race engineers |
| `models/` | Safety car and marshals |
| `tex/` | Skies, ground, leaves and buildings |
| `lib/`, `fonts/` | The 3D engine and the typefaces |

## Publishing

GitHub Pages serves the `main` branch, so every push goes live within a few minutes. `CNAME` holds the web address.

## Credits

See [CREDITS.md](CREDITS.md). Teams, drivers and sponsors are invented. This game has no connection with Formula 1, any team or any circuit.
