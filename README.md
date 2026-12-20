# Blox

Blox is a creative playground inspired by NFT art. Paint translucent blocks over soft washes of color, change the palette, and export a print-size PNG or an editable project. Everything runs in your browser.

![First Light in Blox, with interlocking blue and teal blocks over a pink and violet wash](docs/blox.jpg)

## Run locally

From the repository root, start a local server with Python 3.

```sh
python3 -m http.server 4177 --bind 127.0.0.1 --directory dist
```

Open [Blox](http://127.0.0.1:4177/) in a modern browser. The files in `dist/` are ready to serve without a build step or package installation.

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

The project stores normalized paths and rectangles, palette indices or custom colors, seeds, background and effects. The renderer keeps sharp grid coverage separate from a continuous wash, diffuses a copy of the ink for softened transitions and adds seeded grain. Export uses the same rendering pipeline at full size.

## Tests

Run the test suite with a current version of Node.js.

```sh
node --test test/*.test.mjs
```

## Credits

Martin Grasser’s *Squares* inspired Blox. The studio includes its own editable artwork. The bundled Inter typeface is distributed under the [SIL Open Font License](dist/font/LICENSE.txt).
