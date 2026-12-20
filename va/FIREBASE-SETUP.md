# Firebase setup (about 15 minutes, free Spark plan)

Do these in order. Nothing here needs a credit card.

1. **Create the project.** console.firebase.google.com → Add project (turn Google Analytics off). Stay on the Spark plan.
2. **Add the web app.** Project overview → the `</>` icon → register an app (skip Firebase Hosting). Copy the `firebaseConfig` values into `js/firebase-config.js` (replace `null` with the object shown in the comment). Commit it. These values are safe to publish.
3. **Turn on sign-in.** Build → Authentication → Get started → Sign-in method → enable **Anonymous** and **Email/Password**.
4. **Create the database.** Build → Firestore Database → Create database → Production mode → pick a region near you.
5. **Paste the rules.** Firestore → Rules → replace everything with the contents of `firebase/firestore.rules` → Publish.
6. **Create the admin login.** Authentication → Users → Add user.
   - Email: `djdustin@vabydd.users`
   - Password: your choice (6+ characters). This is the DJDustin password.
   - Copy the **User UID** shown for that user.
7. **Create three documents by hand** (Firestore → Start collection):
   - Collection `admins`, document ID = the UID from step 6, one field `active` (boolean) = true.
   - Collection `usernames`, document ID `djdustin`: `name` (string) `DJDustin`, `protected` (boolean) true, `ownerUid` (string) the UID, `premium` (boolean) true.
   - Document ID `guestdj` in `usernames`: `name` `GuestDJ`, `protected` false, `premium` false.
8. **Allow your site.** Authentication → Settings → Authorized domains → add `yourname.github.io`.
9. **Make sure charts exist.** Actions → Refresh charts → Run workflow (see README). The Music catalog panel at the top of `admin.html` shows the song count once it has run.
10. **Load the starter data.** Open `https://yourname.github.io/yourrepo/admin.html`, enter the DJDustin password (the page shows nothing else until you do), click **Check setup**, then **Load starter data**. This creates the 80 starter DJs (24 are premium) in `starterDjs`, 840 premade MixTapes with real Apple songs in `starterMixtapes`, and the Home lists (6 Hot MixTapes, 8 DJs on the Rise).
11. **Try it.** Open the site, sign in with a new name, like a MixTape, create one, reload.

## What is in the database
| Collection | Holds |
|---|---|
| `starterDjs`, `starterMixtapes` | The app's own DJs and MixTapes. Only the admin can change them. |
| `usernames`, `profiles`, `playlists` | People who sign up and what they make, plus DJDustin and Guest DJ. |
| `covers`, `featured`, `admins` | Uploaded cover art, the Home lists, and who is an admin. |
| `reports` | MixTapes and DJ names people reported. Only an admin reads them, in the Reports panel on `admin.html`. |
| `premiumRequests` | Who asked for Premium, with their name, email and reason. Only an admin and the sender can read one. DJDustin answers them in the app, under the avatar. |

After updating the site, publish the current `firebase/firestore.rules` again (step 5). Reports, Premium requests, and deleting an account from the app, need these rules.

### Moving an older database to this layout
Starter content used to sit among people's. Do these in order; the site keeps working throughout.
1. Put the current version of the site online.
2. Publish the current `firebase/firestore.rules` (step 5).
3. On `admin.html`, sign in and press **Move starter content**. It copies and checks, and deletes nothing.
4. Open the site and look around. Then press **Delete the old copies**. Likes, pins, covers and the Home lists keep working, because the ids stay the same.

## How editing works
- A name with no password is open: anyone who signs in as that name can edit its MixTapes.
- Guest DJ is the exception: it is the default every new visitor starts from. Its liked MixTapes are all of DJDustin's own plus the ones DJDustin likes, with DJDustin's pins, read from that account on every load, so to change them just use the app as DJDustin. Its avatar, banner, liked songs and any MixTapes of its own are separate: sign in on `admin.html`, then click **Edit the Guest DJ default**; the app opens as Guest DJ and saves to the database. Visitors' changes stay in their own browser (they can use "Reset to default" in the account menu), and everything they haven't changed keeps following DJDustin.
- A name with a password is locked to its owner. The 80 starter DJs are not accounts: nobody can sign in as one or take its name.
- Free names hold 12 songs per MixTape. To raise a name to 20, upgrade it from its Premium request in the app, or set `premium` to true on its `usernames` document (`starterDjs` for a starter DJ).
- When DJs, MixTapes or songs have been added to the starter files (`js/seed-data.js`, `js/seed-tapes.js`), press **Add new starter content** on the admin page. It only adds what the database is missing, and updates a starter MixTape name that differs from the file only by emoji; **Load starter data** would also reset names, descriptions and the Home lists.
- Only DJDustin can upload MixTape cover art. Covers are stored in the `covers` collection (600px JPEGs, one document per MixTape), so they survive re-loading the starter data.
- Only DJDustin can change `featured/home` (the Hot MixTapes and DJs on the Rise). Edit it in the console, or re-run "Load starter data".

## If something fails
- "The database refused that": the rules were not published, or a document from step 7 is missing.
- "This name is locked": the name already exists with a password.
- Sign-in does nothing: check step 3 and the authorized domain in step 8.
