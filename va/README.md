# VA by DD

Static site for GitHub Pages. No build step.

## Put it online
1. Create a GitHub repo and upload everything in this folder (keep the `.github` folder).
2. Settings → Pages → Deploy from branch → `main` / root.
3. Settings → Actions → General → Workflow permissions → **Read and write**.
4. Actions → "Refresh charts" → **Run workflow**. It writes `charts.json` to the `charts` branch and repeats every 6 hours.
5. Add a free Last.fm key as a repo secret named `LASTFM_KEY`. It powers styles, moods and the All-time and On repeat lists.
6. Follow `FIREBASE-SETUP.md` to connect the database. Until you do, the app runs in **local demo mode**:
   everything works, and your MixTapes, likes and pins are saved in this browser only.

## How it works
- **Charts**: `data/charts.json` is a growing library. Every run keeps all earlier songs, refreshes the hot chart from Apple's most-played feed, and searches the next batch of up to 80 artists, so older music sits alongside what charts now. Artists come from a hand-picked list covering the 50s to today in every genre, plus artists it discovers on its own: everyone on the US hot chart, Apple's most-played charts from 25 other countries (their songs are added too when the US store sells them), Last.fm's top artists, top tracks, genre and decade tags and similar artists, ListenBrainz's most-listened artists, and every Billboard Year-End Hot 100 since 1959 (read from Wikipedia, one year at a time, songs added directly). Discovered artists are searched in order of how many of those lists they appear on, three for every hand-picked one. The weights favor songs people know and recognize across the decades (each Billboard year-end list an artist made, all-time listener lists, decade tags) over what is charting this week, without ignoring hot new music, and the Billboard and decade-tag lookups get the bigger share of each run. With `LASTFM_KEY` set it also pulls Last.fm genre and decade tags. Every song is looked up on iTunes (id, artwork, 30-second preview, store link, release year). Explicit songs are kept and marked with an "E", but when a clean version exists only that one is kept. `data/crawl.json` records which searches were already made, so no request is repeated until it is due again (90 days for an artist). The library is saved in two parts. `charts.json` is small (about 330 KB): the hot chart, hot by genre, the top 100 of each Charts list and the counts the admin page shows. `library/<genre>.json` holds every song, one file per genre, each song marked with its place in the overall order (`o`). The app shows its first screen from `charts.json`, then loads the nine genre files in the background; until they arrive, filtered Charts lists say "Loading the full library…". Up to 50,000 songs are kept (`MAX_SONGS`).
- **Where the data lives**: `charts.json`, `library/` and `crawl.json` are on the `charts` branch, never on `main`, so `main` holds only your own commits and you never have to pull bot updates before pushing. The app and the admin page read it straight from that branch (`raw.githubusercontent.com/dustindocom/dustindocom.github.io/charts/charts.json`, the `CHARTS_URL` in `js/api.js`), so a refresh shows on the site within about 5 minutes with no deploy. If that fails they fall back to a local `data/charts.json`; `va/data/` is ignored on `main`, and `node va/scripts/get-data.mjs` fills it for working offline. The admin page's **Music catalog** panel shows when the data was built, song counts by decade and genre, tagging coverage and crawl progress, with links to run the workflow and see its history.
- **Tags**: two levels, defined in `scripts/vocab.mjs`. Each song has one of 9 genres, up to 3 styles under it (Hair metal, Boom bap, Bossa nova…) and up to 3 moods (Chill, Party, Love songs, Holiday…). Listener tags from Last.fm are kept only when they map onto that list, and a song's decade always comes from its release year, never from a tag.
- **Lists** on the Charts page: **Hot now** (Apple's chart), **All-time** (most Last.fm listeners), **Evergreens** (5+ years old and still on the chart, coming back to it, or reissued often), **On repeat** (plays per listener) and **Singalongs** (karaoke and tribute versions). Every list works with the era, decade, genre and style filters; once a genre is picked, any number of its styles can be picked at once (a song matches if it has any of them). Moods are still tagged in the data but no longer shown in the app.
- **Home**: **Saved MixTapes** are the ones you've liked (pinned first). **Hot MixTapes** shows 20: the admin's picks first, then the most liked; **See More** opens every MixTape, most liked first. **Hot Tracks** shows the top 10 of Apple's chart; **See More** opens Charts on Hot now with no filters. **Most Mixed** shows the 10 songs in the most MixTapes; **See More** opens the full list. Like counts come from every DJ profile's liked MixTapes.
- **Tag pages**: the genre and style tags on a song's ⋯ menu and on each MixTape page open a page with that tag's hot songs and its MixTapes.
- **Artwork**: every song shows its Apple artwork. MixTape covers are a 2×2 collage of their first four songs, unless the admin uploads one (signed in as DJDustin: the picture button on a MixTape's cover, or its ⋯ menu; no one else sees these controls); the full player uses the 600px image.
- **Search (Crate)**: the app's own library (instant, ranked by listeners) blended with live Apple Music search (up to 200), deduped and sorted by relevance: exact title or artist first, originals over covers, remixes and karaoke lower. Shows 100 at a time, clean versions preferred, with autofill (see below).
- **Playback**: one audio element plays Apple's previews. If a stored link has expired, the app looks the song up again and retries. The full player shows Apple's official "Listen on Apple Music" badge, linked to the song.
- **Database**: Firebase Auth (anonymous plus optional password-locked names) and Firestore, per `FIREBASE-SETUP.md`.
- **StudioX**: a locked door. Opening the tab plays a power-down transition into the room; the keycard reader always says ACCESS DENIED. Its muffled music starts muted: the speaker button turns it on (and off again). It stops the moment you leave the tab, switch browser tabs, or the window loses focus.

## Search autofill
Settings → Search controls it, saved per device:
- **Off**, **Suggestions** (a dropdown of matching artists and songs as you type), or **Suggestions + inline** (the dropdown plus your text completing in place; Tab or the right arrow accepts, Esc cancels). Phones default to Suggestions, desktops to Suggestions + inline.
- **Remember searches** keeps your last 8 searches and shows them when the box is empty. **Clear recent searches** wipes them.
- Keyboard: Up/Down move through suggestions, Enter picks one or searches what you typed.
- Developer knobs live in `js/app.js`: `MINC` (characters before suggestions start, default 2) and the 160 ms delay in `suggestSoon`.

## Files
- `index.html`, `css/app.css`, `js/app.js` (the app), `js/api.js` (Apple), `js/store.js` (Firebase or local), `js/seed-data.js` (starter DJs and Home lists), `js/seed-tapes.js` (the 400 starter MixTapes and their songs; `scripts/tapes/` builds new ones from `drafts/new-tapes/`), `js/firebase-config.js` (your config)
- `admin.html`, `js/admin.js` (check setup and load starter data), `js/admin-catalog.js` (Music catalog panel)
- `scripts/build-charts.mjs`, `.github/workflows/charts.yml` (chart refresh, commits to the `charts` branch)
- `scripts/get-data.mjs` (copies the `charts` branch data into `va/data/` for working offline)
- `firebase/firestore.rules`, `FIREBASE-SETUP.md`
