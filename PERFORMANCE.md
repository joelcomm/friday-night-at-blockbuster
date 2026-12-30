# Store loading performance

The public store transferred **17.37 MB** on a fresh visit, down from **18.71 MB**. This includes the page, script and all 23 images needed to play. Chrome requested each image once and fetched no audio before input. The next visit reused the cached script and media. The two versions of the public directory measured 31.53 MB and 27.16 MB respectively. Old hashed files inflated the original directory size without affecting initial downloads.

## Controlled comparison

Medians of three Chrome runs per build and screen size. Both builds ran on the same local server with Brotli for HTML and JavaScript, a 20 Mbps download limit and 60 ms latency. Each run used a new browser profile followed by a reload. Desktop used 1440 × 900. Phone emulation used touch input, 390 × 844 and a pixel ratio of 2, with the same computer's CPU and GPU. Real device and network performance will vary.

| Measurement | Desktop before | Desktop after | Phone before | Phone after |
| --- | ---: | ---: | ---: | ---: |
| First visit to playable frame | 10.53 s | 7.89 s | 9.69 s | 7.88 s |
| Cached visit to playable frame | 2.10 s | 1.98 s | 1.52 s | 1.58 s |
| Longest main thread task on first visit | 2,435 ms | 385 ms | 1,571 ms | 372 ms |
| First and largest contentful paint | 120 ms | 120 ms | 116 ms | 112 ms |
| Cumulative layout shift | 0 | 0 | 0 | 0 |

Paint timings measure the loading screen. The playable time uses the second animation frame callback after the store has enabled controls, submitted its first render and removed the loading screen. This gives Chrome a chance to present the frame. Cached timings varied, particularly on phone emulation. These lab tests do not measure real visitors' interaction latency (INP).

## How the build saves time

- The hosted page starts the artwork requests alongside a deferred script. Scene construction begins once the candy and game sheets are ready. The browser can upload movie textures as they arrive. The store still waits for full resolution before opening.
- The JPEG packer removes unused blocks outside the game artwork crops and optimizes JPEG coding. It checks the decoded RGB values of every sampled region against the originals. Movie WebP and MP3 files remain byte-for-byte identical.
- The final shelf label texture allocates only one row of 48 pixels instead of 24. This saves about 17.7 MB of base RGBA texture data before mipmaps. Geometry construction also releases temporary arrays after copying them into typed buffers.

## Rechecking

Run from the project root with Chrome and the project dependencies installed.

```sh
node test-load.mjs https://vhs95.vercel.app/ desktop
node test-load.mjs https://vhs95.vercel.app/ touch phone
```

Each command saves transfer sizes, resource timings and paint metrics for cold and cached visits under `.cache/speed`. A fourth argument changes the download limit in Mbps. Compare repeated runs under the same network conditions. The public server can have variable response times.

To regenerate the optional JPEGs, install Pillow and libjpeg-turbo's `jpegtran`, run `python3 src/pack-media.py`, then rebuild. Keep the game crop bounds in that script aligned with `makeCovers` in `src/art.js` and the kiosk in `src/store.js`. If you change the crop rules, remove the packed manifest until the new regions have been verified. The build automatically falls back to the original assets if a source image, packed file or applicable game catalog hash differs.
