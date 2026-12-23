# Mango Market source

To play, open [`../index.html`](../index.html). These files are only for changing the game.

| File | What it holds |
|---|---|
| `lang.js` | All words and number names in English, Tagalog, Portuguese and Spanish |
| `game.js` | The sums, levels, steps and buttons |
| `art.mjs` | The drawing of the cart, crates, mangoes and shoppers |
| `styles/` | Fonts, drawing styles and page styles |
| `kit/` | Drawing tools from Anatomy, MIT License |
| `build.mjs` | Puts everything together into `../index.html` |
| `previews.py` | Remakes the preview images |
| `tests/` | Checks the maths and plays the game in every language |

## Change the game

1. Install [Node.js](https://nodejs.org).
2. Edit a file here. To fix a translation, edit `lang.js`.
3. In this folder, run `node build.mjs`, then `node tests/maths.mjs`.

Do not edit `../index.html` directly. The next build replaces it.

`tests/play.py` and `previews.py` also need Python, Google Chrome and Playwright (`pip install playwright`).
