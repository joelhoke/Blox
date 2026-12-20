# Blox

Blox is a browser-based studio inspired by Martin Grasser’s *Squares*. Every composition is generated and painted locally. No artwork from the collection is embedded or requested at runtime.

## Run locally

From this folder, run `python3 -m http.server 4177 --bind 127.0.0.1 --directory dist` and open [Blox](http://127.0.0.1:4177/). No build step or package installation is needed. Run the tests with `node --test test/*.test.mjs` on a current Node.js installation.

## Paint

- Drag with **Brush** to layer translucent color. A radius of 0.5 paints individual cells. Increase the radius with the slider or the bracket keys. Switch to **Palette** mode to vary the color across a stroke.
- **Wash** paints behind the grid. The eraser can target either the blocks or the wash.
- **Rectangle** snaps to the grid. Choose **Frame** for a hollow outline and hold Shift to constrain it to a square.
- Select a named palette or click the rotating arrows to recolor a piece. Custom colors stay fixed. **Remix** generates an editable arrangement with the current palette.
- The grid button shows guides. The zoom controls and hand tool change the view without changing the exported image. Press **?** for shortcuts.

## Keep a piece

The latest composition autosaves to IndexedDB in this browser and origin. Undo history lasts for the current session. Use **Export** to download a 4096 × 4096 PNG or a versioned, editable `.blox` file. To open a project, drop the file onto Blox or choose **Open project** under the document title. The same menu can restore the starting example.

## How it works

The starting artwork is an editable Blox project in `dist/first-light.blox.json`. A fresh session and **Restore example** each load a separate copy. Existing autosaves take precedence on startup.

The project stores normalized paths and rectangles, palette indices or custom colors, seeds, background and effects. The renderer keeps sharp grid coverage separate from a continuous wash, diffuses a copy of the ink for softened transitions and adds seeded grain. Export uses the same rendering pipeline at full size. Only the files in `dist` are served. Inter is included under its OFL license.
