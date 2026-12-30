# License scope and credits

## Original software

Copyright © 2026 Joel Comm. The [MIT License](LICENSE) applies to the original software and technical documentation for *Friday Night at Blockbuster*. This includes the store engine, scene and interaction code, interface, kiosk game logic, build tools and tests. Keep the copyright and license notice with copies or substantial portions of that software.

## Bundled files

The standalone `index.html` and hosted builds combine the project code with third-party software, data and media. Packaging them together does not change the rights in each part. A distribution of the code should include [LICENSE](LICENSE) and preserve applicable third-party notices.

- [Three.js](https://github.com/mrdoob/three.js) has its own MIT license. The build embeds the Three.js copyright and license in the HTML.
- [esbuild](https://github.com/evanw/esbuild) and [Playwright](https://github.com/microsoft/playwright) are development dependencies. Their respective licenses apply.

## Content outside the project MIT license

The project’s MIT grant excludes media and catalog content, including copies embedded in other files. It does not grant permission to use trademarks. Check the applicable terms or substitute material you have permission to use before redistributing these items.

| Material | Where to look |
| --- | --- |
| Movie posters, stills, metadata, credits and synopsis excerpts | [Title-by-title references](Artwork.md), the film catalog in `src/collection.json` and the `art/cases*.webp` sheets |
| Game catalog, illustrations, character and store textures | [Game sleeve notes](covers/README.md), [art prompts](Prompts.md), `src/games.json`, `art/`, `src/textures/` and `src/packed/` |
| Music, recorded speech and other audio | [Suno soundtrack notes](Soundtrack.md), [intercom scripts](Intercom.md) and [Kokoro voice production](GUIDE.md#voice-tracks) |
| Screenshots, walkthrough video, promotional artwork and other image files | Media in the repository root and embedded previews |

This product uses the TMDB API but is not endorsed or certified by TMDB. The [store guide](GUIDE.md#historical-references-and-scope) describes the film data sources and historical references.

This independent fan project is unaffiliated with Blockbuster. Blockbuster, Nintendo, Sega, film and game titles, logos, product packaging and other third-party marks and works belong to their respective owners. The fictional rentals and receipts have no monetary value.
