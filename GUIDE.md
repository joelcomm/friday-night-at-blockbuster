# Inside the store

[Play in your browser](https://comm.us/blockbuster) · [Controls and setup](README.md) · [Credits and license scope](NOTICES.md)

## What’s on the shelves

The store carries 2,412 different films. Each of the 12 New Releases racks has two films, with four rows of 11 copies per title. The 24 selections appear on the [December 16, 1995 Billboard rental chart](https://www.worldradiohistory.com/Archive-All-Music/Billboard/90s/1995/BB-1995-12-16.pdf#page=97). The 144 Staff Picks and 2,244 movies in the genre sections each have a single location. Each aisle face holds 30 cases across and six rows high. The cases use the [120 × 205 × 27 mm dimensions of a VHS clamshell](https://www.planetedisque.com/en/vhs-sleeve-and-box/1509-vhs-tape-case-black-with-hubs-6151114161102.html). The large featured posters are clickable rentals in their own right.

The two-sided game rack holds 252 different games at $2.99 for two nights. Press **3** for the 126 Super NES games and **J** for the 126 Sega Genesis games. Click any case or point and press **E** to read the year, genre and description. Select the sign for a random pick on that side. The cases use original illustrated store sleeves. To include scans you supply, see the [front cover file list](covers/README.md).

The horizontal Super NES cartons measure 178 × 125 × 30 mm, based on [US packaging measurements](https://proteccionretro.com/medidas-cajas-super-nintendo-pal-ntsc-japon/). The upright Genesis rental cases use a [135 × 185 × 25 mm cartridge clamshell](https://www.walvisproducts.eu/a-56766400/blue-ray-boxes-game-cases/multiple-game-case-colour-transparent/). The catalog uses North American release listings for [Super NES](https://en.wikipedia.org/wiki/List_of_Super_Nintendo_Entertainment_System_games) and [Genesis](https://en.wikipedia.org/wiki/List_of_Sega_Genesis_games). Store stock and rental prices are a reconstruction. The game boxes are interactive catalog items. The playable kiosk game is Late Fee Rally.

Use the magnifying glass or press **/** to search by movie, game, console, genre, cast, director or year. Filter by section and pick a result to face its exact case or display. The camera moves closer and lowers for bottom rows. Press **E** for the card. Walk to resume your normal view. Try “John Candy”, “1984”, “Spike Lee” or “Kurosawa”.

## Exploring the store

- Walk with WASD or the arrow keys. Hold Shift to move faster.
- Drag to look. Click open floor to capture the mouse and press Escape to release it. Browsers that decline capture can still turn the camera with mouse movement. Scroll to zoom. Press C to crouch while browsing low shelves. Press C again to stand up.
- Walk within about five feet of an item and bring it near the center of your view. Click it or point and press E. Zoom helps you read labels, but you still need to walk over. You can talk across the checkout counter and look up at a TV from just below it. Press E again on a new item to add it. Escape closes a detail card.
- Use B for the basket. Talk to a clerk or use a register to finish your rental. Save a receipt image or open a draft on X. You can take rentals to the blue return bin.
- Press V for camera positions, 0–9 to jump, R for the entrance, G for the demo kiosk, M for sound, F for fullscreen and H for a clean view.
- On touch devices, use the lower left stick to walk, drag elsewhere to look, then tap an object or use E. The camera menu provides shortcuts.

## Things to discover

Press **K** to visit Rosa and her kids Ben and Lucy in the Family aisle. Meet Andre and Dave as well as Amy, Marcus and the two clerks. Ask for their recommendations. Change channels on one of four TVs, pick up the phone on the counter, rewind a returned copy of Speed or look up at the hanging ticket to see your membership card. Look out the entrance at the parking lot. At the demo station, play Late Fee Rally, collect tapes and dodge cones. High scores are stored locally where available. Rentals are fictional and no payments are taken.

## Sharing

After checkout, choose Share on X to preview the receipt PNG and post text. Use Share image and text on devices that support [file sharing](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share), select X, and review the draft. Some apps accept only part of the shared content. The browser fallback is Copy receipt or Save PNG, then Open X draft and paste or attach the image. Nothing posts automatically.

## Catalog and artwork

The games and sleeve assignments are in src/games.json. The film catalog is src/collection.json. It contains film and credit data, shelf assignments and short summaries. The nine atlas images from art/cases0.webp through art/cases8.webp follow catalog order. The older text catalog and credit utilities are reference inputs for the original 60 films only. The build consumes the 2,412-film JSON and the packaged images. The optional atlas packing script requires the cached thumbnails.

The automated checks verify unique titles, IMDb IDs, artwork URLs and plot summaries, then test the camera and ray selection for every film and game. Open index.html#stock-check to run this last check in the browser console.

## Character models

The nine people share an articulated body rig. Each head uses a shaped mesh with separate front and profile photographs of the fictional cast, plus the back of the corresponding hairstyle from the costume sheet. The fitted dimensions and facial landmarks are in src/heads.js. The hair, ears and eyelids use the same coordinate system. The two new portrait sheets are embedded in the HTML and require no external service. The original generated art is in src/textures. Replacing the sheets requires updating their landmarks.

## Music

The embedded [VHS Friday Night playlist](art/playlist.mp3) plays both supplied Suno recordings back to back in a 5 minute 53 second loop. The music drops under speech and returns gradually. Use M to mute or resume store audio. [Soundtrack notes](Soundtrack.md) include the playback order and optional rebuild instructions.

## Voice tracks

The 35 standalone MP3s in art were rendered locally with [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). These are AI voices. Ten voice profiles cover the two employees, seven customers, store announcements, phone and checkout. The announcements and phone use different audio filtering. No paid API, voice model, or credential is needed at runtime.

To use human recordings or alternate performances, replace the same named MP3 files, then run npm run build. The scripts and delivery settings are in src/voices.mjs and src/intercom.mjs. The [20 new tracks](Intercom.md) and three earlier announcements play in a shuffled rotation. The first is due after 32 seconds of audio time, then at intervals of 55–90 seconds while browsing. Open dialogs and conversations delay the next announcement. Local storage remembers the unplayed tracks between visits when available. The optional zsh src/voice.sh regenerates the local AI performances with FFmpeg, kokoro-js 1.2.1 installed under .cache/speech, and the Kokoro-82M-v1.0-ONNX model files including onnx/model_quantized.onnx under .cache/speech/model. It overwrites the 35 voice MP3s, so keep custom performances separately.

## Historical references and scope

This is an unofficial composite store set on Friday, December 15, 1995. The layout, staff, prices, rental policy, programming and game demo are creative reconstructions. The figures are articulated 3D meshes with photographic textures. The PA uses synthesized voices. All the music and effects are recreated. No archival store recording is included.

- The [Chicago Sun-Times collection photograph from January 1994](https://www.gettyimages.com.au/detail/news-photo/view-of-two-customers-talking-about-a-vhs-cassette-before-a-news-photo/2151742734) informed the New Releases wall and browsing poses.
- [A Chicago store in 1993, in a collection of video-store photos](https://www.ebaumsworld.com/pictures/20-pics-of-gen-x-hanging-at-the-vid-store-in-the-90s/87702471/) informed the face-out shelving and light fixtures.
- The [1991 Billboard model store coverage, page 68](https://www.worldradiohistory.com/Archive-All-Music/Billboard/90s/1991/BB-1991-10-26.pdf#page=68) describes display endcaps and candy fixtures. The [December 16, 1995 Billboard home video pages](https://www.worldradiohistory.com/Archive-All-Music/Billboard/90s/1995/BB-1995-12-16.pdf#page=97) guided selection of the featured releases.
- [Apartment 5A](https://apartment-5a-walkthrough.vercel.app) informed the quick views, mouse and keyboard controls, fullscreen and clean view.
- The original 60 films use IMDb title search for IDs and lead credits. The additional 2,352 films use [TMDB movie metadata and poster references](https://huggingface.co/datasets/ada-datadruids/full_tmdb_movies_dataset) and [Cinemeta credits](https://v3-cinemeta.strem.io/meta/movie/tt0088763.json) matched by IMDb ID. Film cards combine original summaries with brief catalog excerpts credited by title in [Artwork.md](Artwork.md). The yellow IMDb link opens the individual title page. Director and running-time details use film listings, including [Outbreak](https://www.rottentomatoes.com/m/outbreak), [Cliffhanger](https://static.rottentomatoes.com/m/1044214-cliffhanger) and [The Mighty Ducks](https://www.rottentomatoes.com/m/mighty_ducks).
- [Poster sources](Artwork.md) and [built-in imagegen prompts and saved assets](Prompts.md) are listed separately. Movie art and brands belong to their respective owners. No rights clearance for public distribution is implied.
