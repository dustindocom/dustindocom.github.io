# Epic Escape (EE)

Hidden-object mobile game, imported from the Figma Make file "Epic Escape".

- **Play it:** open `ee/index.html` (works from a double-click, or at `/ee/` on the site). No internet needed; the Cinzel font is bundled.
- **Edit it:** the React + Vite + Tailwind project is in `ee/source/`.
  - `src/App.tsx` game logic and screens (each chapter is an entry in `LEVELS`), `src/index.css` all styling, `src/generated/` click-hit masks.
  - Images live in `source/public/assets/` (keep file names). `c01-c08.png` are Cleopatra's hidden objects; `dollybg.png` and `dolly/d01-d15.png` are Dolley's scene and hidden objects.
  - Intros: `cleo-img.png` / `dolly-img.png` slide in (Cleo from the left, Dolley from the right), then `cleo-text.png` / `dolly-text.png` fade in. Dolley's portrait is a cut-out placed by `LEVELS.dolly.intro.box`; replacing it with another image of the same shape needs no code change.
  - The home-screen title is `assets/title.svg` (letters as outlines, no font needed). Replace it with any SVG or PNG; for a PNG, also change `title.svg` in `HomePage` in `App.tsx`.
  - `cd ee/source && npm install` once, then `npm run dev` to edit live, or `npm run build` to rebuild the playable `ee/index.html` + `ee/assets/`.

## Changing Dolley's hidden objects (Chapter II)

1. Each object is a 1320 x 2868 transparent PNG, positioned exactly where it sits in the scene, in `source/public/assets/dolly/` as `d01.png`, `d02.png`, ... (one object per file).
2. `LEVELS.dolly.objects` in `src/App.tsx` lists their clue names in the same order, e.g. `{ name: "POCKET WATCH", src: "dolly/d06.png" }`.
3. After adding, removing or redrawing any of them, run `npm run masks:dolly` to remake the tap masks, then `npm run build`.

The stage card, counter and clue list follow the number of objects; the victory seal shows the chapter numeral (`numeral` in `LEVELS`). The HUD sits in the red curtain at the top of the scene: `hud.height` is where that curtain ends (% of the frame height) and `hud.rows` is how many rows of clues fit in it. With three or more columns of clues, the labels switch to a smaller two-line style.

## Hints

The magnifying glass (`assets/hint-glass.png`) fades in at the bottom right when a chapter's intro ends. Its gold ring takes 20 seconds to fill, then one tap circles a random unfound object in gold for about 4 seconds and the ring starts over. An object marked `hintLast: true` in `LEVELS` (Cleopatra's snake) is never hinted until it is the only one left. The wait pauses while Settings is open. To change it, edit `20s` on `.hint-ring-fill` in `src/index.css` (and the copy at the bottom for people with reduced motion on). The button sits a little above the corner because Dolley's scissors are hidden there.

Files and code ids still say `dolly`; only her displayed name matters to players, and it is spelled Dolley.
