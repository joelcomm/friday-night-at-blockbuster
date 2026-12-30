# Friday Night at Blockbuster

**[Walk into the store](https://comm.us/blockbuster)** · [Store guide](GUIDE.md) · [Build locally](#build-locally) · [Code and media rights](NOTICES.md)

It’s 8:42 on Friday, December 15, 1995. The popcorn is hot, the clerk has a recommendation, and you have two nights to finish whatever you take home. What are you renting?

[![View from the entrance with the popcorn counter, overhead CRTs and New Releases wall](friday-night.jpg)](https://comm.us/blockbuster)

Explore a 3D video store in your browser. Browse **2,412 films** and **252 Super NES and Sega Genesis games**, grab candy at checkout, and save a picture of your receipt. No account or payment required.

This is an unofficial fan project by **Joel Comm**. It has no affiliation with or endorsement from Blockbuster or the featured studios and publishers. The store is a reconstruction based on [period photographs and rental charts](GUIDE.md#historical-references-and-scope).

## Your first rental

Press **/** and search for *John Candy*, or wander over to Staff Picks. Get close to a case, point at it and press **E** to read the details. Press **E** again to add it. Take your picks to the counter, or press **B** to check out. You can save the receipt or prepare a post for X. Nothing posts automatically.

| In the Family aisle | At the checkout counter |
| --- | --- |
| ![A mother and two kids browsing the family shelves](family-aisle.jpg) | ![A clerk standing next to the popcorn machine](checkout-closeup.jpg) |

| Action | Desktop controls |
| --- | --- |
| Walk or move faster | WASD or arrow keys, hold Shift for speed |
| Look and zoom | Drag to look or click the floor for mouse capture. Scroll to zoom |
| Inspect, talk or select | Click nearby or press E |
| Crouch or stand | C toggles your stance |
| Search, basket, camera menu | /, B, V |
| Sound, fullscreen, hide controls | M, F, H |
| Close a panel or release the mouse | Esc |

**On a phone or tablet**, walk with the lower-left stick, drag elsewhere to look and tap a nearby object or the E button. Tap or press a key to start the soundtrack.

Try **3** for Super NES, **J** for Genesis or **G** to play *Late Fee Rally*. The rental boxes open game details. The kiosk has its own playable game. See the [store guide](GUIDE.md) for more discoveries, camera shortcuts and the story behind the shelves.

## Run offline

Download the repository ZIP from GitHub’s **Code** menu, extract it and open `index.html` in a WebGL 2 browser. That file includes the engine, artwork, catalog and audio. External links to IMDb and X need an internet connection.

## Build locally

Use a current Node.js LTS release with npm. The following commands recreate the standalone file from the included assets. No API keys, model downloads or data scraping are required.

```sh
git clone https://github.com/joelcomm/friday-night-at-blockbuster.git
cd friday-night-at-blockbuster
npm ci
npm run build
```

Open `index.html` to play. Edit the source under `src/` and rebuild to see changes. The [game sleeve guide](covers/README.md) explains how to use your own box art.

### Host a copy

Set `SITE_URL` to your own origin so receipts, share links and preview images point to your site. In a POSIX shell, run the following with your domain.

```sh
SITE_URL=https://example.org npm run build:hosted
```

Serve only `.cache/friday-night-at-blockbuster/public/` at the site root. This version loads cacheable media separately. Keep the rest of `.cache/` private. Review [media rights](NOTICES.md) before publishing a copy.

### Test a build

With Google Chrome installed, run the browser tests from the project root.

```sh
npm test
node test-crouch.mjs
```

The tests check the catalogs, every case’s location and selection, the controls, checkout, receipts, audio and mobile layouts. See [loading performance](PERFORMANCE.md) for cold and cached browser measurements.

## Credits and license

Joel Comm created this project with OpenAI Codex. It uses [Three.js](https://threejs.org/) for rendering, esbuild for bundling and Playwright for browser tests. [Apartment 5A](https://apartment-5a-walkthrough.vercel.app) inspired the walkthrough controls.

- [Film artwork and catalog sources](Artwork.md) · [Character and texture prompts](Prompts.md)
- [Soundtrack](Soundtrack.md) · [Intercom scripts](Intercom.md) · [Voice production](GUIDE.md#voice-tracks)

The **[MIT License](LICENSE)** covers the original project code and accompanying technical documentation. Artwork, media, catalog content, third-party code and brand rights are separate. The [license scope and credits](NOTICES.md) explain what is included, including in the bundled HTML.
