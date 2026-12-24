DUSTIN DO SITE: HOW TO USE AND EDIT
====================================
Open index.html in any browser. It works with no internet connection.
Edit any file in a plain text editor, save, and refresh the browser.

FOLDERS
  index.html              Home (hero + scroll-driven binder dividers)
  works/index.html        Works list
  works/one/index.html    Project pages (also two, three)
  contact/ and about/     Each has an index.html
  assets/js/shell.js      THE SHARED PARTS: head extras, header + nav, footer (edit once, every page updates).
                          Search and link-preview tags are NOT here: they are in each page (see SEARCH AND SHARING)
  assets/css/style.css    All colors, sizes, breakpoints (see the top of the file)
  assets/js/site.js       Small script (accordion, offline links). Loaded by shell.js.
  assets/js/hero-ascii.js Moving ASCII picture behind the homepage hero. Settings at the top; open index.html?tune for sliders
  assets/img/             Logo, favicon and placeholder images (replace them)
  assets/img/stickers/    Placeholder stickers for the tabs and dividers (replace them)

SHARED HEAD, HEADER, NAV AND FOOTER (ONE FILE)
  Open assets/js/shell.js. It has four labelled sections: settings (name, domain, email),
  head extras (viewport, icons, stylesheet), header + nav, and footer. The header and footer are plain HTML between
  backtick marks. Change them there and every page changes.

  Every page is now just this:
    <!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="utf-8">
    <title>About | Dustin Do</title>
    <meta name="description" content="A sentence about this page.">
    <script src="../assets/js/shell.js"></script>
    </head>
    <body>
    <site-header></site-header>
    <main id="main"> ...this page's own content... </main>
    <site-footer></site-footer>
    </body>
    </html>
  The only thing that changes is the path in the script line: no ../ for the home page,
  ../ for works, contact and about, ../../ for the project pages. To make a new page, copy an
  existing one and change the title, description and content.

  Why the title and description stay in each page: every page needs its own, and search
  engines and link previews read them straight from the page.

SEARCH AND SHARING (SEO)
  Each public page has a block in its <head> marked "SEARCH AND SHARING", above the script
  line. It holds the canonical address, the link-preview tags (og: and twitter:) and, on the home,
  about and project pages, a small ld+json block that tells Google who you are and what each
  project is. They are typed into each page, not added by shell.js, because link-preview
  robots (iMessage, Slack, LinkedIn, Facebook, X) never run JavaScript.
  To make a new page: copy the block from a similar page and change
    - the address in canonical and og:url (the page's full https://dustindo.com/... address)
    - og:title and og:description (usually the same as <title> and the description)
    - og:image and its width, height and alt (a JPG or PNG, ideally 1200 x 630)
  then add the address to sitemap.xml.
  Titles: about 60 characters at most. Descriptions: about 150. Longer ones get cut off in results.
  Pages that should stay out of search results get <meta name="robots" content="noindex">.
  After a change, check a page with https://search.google.com/test/rich-results and a link
  preview with https://www.opengraph.xyz/.

  Good to know: the header, nav and footer are added by JavaScript. Visitors with JavaScript
  turned off would not see them. Google runs JavaScript, so it still finds the nav links.

URLS
  Each page is a folder containing index.html, so on a web server the address is
  /works/one/ (no .html). Offline, site.js quietly adds index.html to folder links.

UPLOAD (FTP)
  Upload everything inside this folder to your web root, including the hidden
  .htaccess file, 404.html, robots.txt, sitemap.xml and site.webmanifest.

REPLACE THESE PLACEHOLDERS
  * Name, domain and email: the settings at the top of assets/js/shell.js. Also search
    sitemap.xml and robots.txt for dustindo.com, and the contact page for the email.
  * LinkedIn / Behance links: commented out on the contact page (not in the footer).
  * All text on the project, about and contact pages.
  * Link-preview pictures: home, about and contact use portrait.jpg for now. A 1200x630 JPG
    made for sharing would look better: save it in assets/img/ and change the og:image lines
    (and their width and height) in those pages.

STICKERS ON THE TABS
  Each tab button in index.html holds an <img class="tab-sticker">. Swap the file in src for your
  own image (a PNG or WebP with a transparent background, ideally square, about 200x200 so it
  stays crisp on high-density screens). The sticker is centered on the tab and hangs above and
  below it. It is sized from the tab's height (--tab-h, 40px), not its width, so it looks the same
  on phones and desktops. A square or roughly square sticker is best on phones, where each tab
  is about 85px wide.
  Per-tab tweaks go in that button's style attribute:
    --sticker-h   height in px (default is 1.7 times the tab height)
    --sx / --sy   nudge sideways / up and down in px (default --sy is -6px)
    --sr          tilt, for example 6deg
  In style.css, :root has --sticker-h (the default size) and --tab-overhang (keeps docked tabs
  far enough below the nav that hanging stickers are not hidden by it).
  The tab's words (one, two, three) stay in the page for screen readers. To show words
  instead of a sticker, delete the <img> and remove has-sticker from that button's class.

STICKERS ON THE DIVIDERS
  Each <article class="sheet"> in index.html has a <div class="sheet__stickers"> frame. Put
  <img class="sticker" ...> lines inside it. Placement is set in the style attribute:
    --l or --r    distance from the left or right edge of the content area, in % (works on any screen)
    --t or --b    distance from the top or bottom edge, in px (negative hangs outside the divider)
    --w           width in px        --rot   tilt in degrees
  The frame is never clipped, so stickers can hang over the divider's edge, over the divider
  above it, and past the content area. The stickers tilt along with their divider. Divider one
  has a demo sticker; delete that <img> line when you have your own.
  Two limits: nothing can show outside the browser window itself, and the dividers are trimmed at
  the bottom edge of the window so they never spill onto the footer.

CASE STUDY PAGE (works/va/index.html)
  Seven full-width sections, one idea each, condensed from the case study slideshow. To use it for
  another project, copy the page and change the text, pictures and colors.
  Section ........ <section class="cs" id="idea" style="--n:2;--c:#16140f">. --n is its number (places its
                   tab), --c its color. Add cs--dark for white text. The id must match its link in
                   <nav class="cs-rail"> at the bottom (the dots on the right).
  Placeholders ... search for cs-ph. Each one says which picture is needed. Replace the whole
                   <div class="cs-ph">...</div> with an <img>. The two in VA are hidden: also
                   delete the HIDDEN and END HIDDEN lines around each one.
  Carousel ....... each <li> is a slide. data-stage says which button (Sketches, Roughs, Final) it's under.
  Prototypes ..... inside cs-proto__screen: the task title card, then one screen per tap.
                   data-say is the caption under it.
  Pictures ....... assets/img/va/. The full PDFs are dubl-case-study.pdf and ee-case-study.pdf in
                   assets/files/: to update one, save the new one over it with the same name.
                   VA's PDF isn't on the site: its buttons open the "Email me for it" popup
                   (the <dialog> near the bottom of works/va/index.html).

IMAGE SIZES (CONTENT IS CAPPED AT 1600 PX WIDE)
  Hero ...................... 1600 x 900   (optional 3200 x 1800 for retina)
  Project / divider images .. 1600 x 1000
  Portrait .................. 800 x 1000
  Colors stretch edge to edge on any screen; images never grow past 1600 px,
  so they are never stretched on 2K and 4K monitors. Use JPG or WebP at about
  80% quality. When you swap an image, keep the file name or edit the src.

FOCAL POINT
  Each image tag has style="--fx:800;--fy:380;--iw:1600;--ih:900". fx and fy are
  the pixel position of the spot to keep centered when the frame is cropped
  (for example on a phone). iw and ih are the image's real pixel size.

DIVIDER TILT
  Each divider, with all of its content, is tilted by the --tilt value in its style
  attribute in index.html (for example --tilt:0.45deg). Positive leans clockwise,
  negative the other way. Keep them between 0.1deg and 0.6deg for a casual,
  hand-placed look. The tab for each divider (further down the same block) has the
  same --tilt value, so change both together.

CHANGING COLORS
  Divider colors: the style="--c:#8fa58f" on each <article class="sheet"> and its tab
  in index.html, and the matching color in works/index.html and each project page.
  Everything else: the :root block at the top of assets/css/style.css.
