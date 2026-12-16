import { useEffect, useRef, useState } from "react"
import { objectMasks as cleoMasks } from "./generated/objectMasks"
import { dollyMasks } from "./generated/dollyMasks"
import type { ObjectMask } from "./generated/maskTypes"

// Every level is painted at this size; object PNGs and masks use the same pixels.
const SCENE_W = 1320
const SCENE_H = 2868

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`

type LevelId = "cleo" | "dolly"
type Page = "home" | "stages" | LevelId

type Level = {
  /** Chapter number, shown on the stage card and the victory seal. */
  numeral: string
  title: string
  /** Full-frame background the objects sit on. */
  scene: string
  sceneAlt: string
  /** The curtain band at the top of the scene that holds the HUD: where it
   *  ends (% of the frame height) and how many rows of clues fit in it. */
  hud: { height: number; rows: number }
  intro: {
    /** Slides in from `slideFrom`. A full-frame image (like Cleo's) fills the
     *  frame; a cut-out gets `box`: its left/top edge and width in % of the frame. */
    portrait: string
    slideFrom: "left" | "right"
    box?: { left: number; top: number; width: number }
    /** Full-frame image with the speech text at the top; fades in after the slide. */
    text: string
    alt: string
  }
  /** In the same order as the masks: entry 1 is mask 1, and so on. A hint only
   *  points at a `hintLast` object once nothing else is left to find. */
  objects: readonly { name: string; src: string; hintLast?: boolean }[]
  masks: readonly ObjectMask[]
  victory: { title: string; body: string }
}

const LEVELS: Record<LevelId, Level> = {
  cleo: {
    numeral: "I",
    title: "Cleopatra's Chamber",
    scene: "cleotemp.png",
    sceneAlt: "An opulent Egyptian royal chamber",
    hud: { height: 22.4, rows: 4 },
    intro: {
      portrait: "cleo-img.png",
      slideFrom: "left",
      text: "cleo-text.png",
      alt: "Cleopatra VII: My brother's gone mad with power! Let me gather my things and Caesar will surely take me in...",
    },
    objects: [
      { name: "CAT", src: "c01.png" },
      { name: "DAGGER", src: "c02.png" },
      { name: "SCARAB", src: "c03.png" },
      { name: "SNAKE", src: "c04.png", hintLast: true },
      { name: "HAND MIRROR", src: "c05.png" },
      { name: "GOLDEN COIN", src: "c06.png" },
      { name: "HAIR COMB", src: "c07.png" },
      { name: "OIL LAMP", src: "c08.png" },
    ],
    masks: cleoMasks,
    victory: {
      title: "The chamber is restored",
      body: "You recovered every treasure in Cleopatra's private chamber.",
    },
  },
  dolly: {
    numeral: "II",
    title: "Save Washington's Portrait",
    scene: "dollybg.png",
    sceneAlt: "A White House parlor with Washington's portrait as the city burns",
    hud: { height: 30.8, rows: 5 },
    intro: {
      portrait: "dolly-img.png",
      slideFrom: "right",
      // Same spot Dolley had in the old intro art: lower right, running a little
      // past the right and bottom edges.
      box: { left: 23, top: 46.6, width: 87 },
      text: "dolly-text.png",
      alt: "Goodness! The British are burning down the White House! We must save General Washington's portrait at once!",
    },
    // After changing any PNG in public/assets/dolly/, run `npm run masks:dolly`.
    objects: [
      { name: "BRASS KEY", src: "dolly/d01.png" },
      { name: "CANDLESTICK", src: "dolly/d02.png" },
      { name: "LACE FAN", src: "dolly/d03.png" },
      { name: "MINIATURE PORTRAIT", src: "dolly/d04.png" },
      { name: "PEARL NECKLACE", src: "dolly/d05.png" },
      { name: "POCKET WATCH", src: "dolly/d06.png" },
      { name: "QUILL", src: "dolly/d07.png" },
      { name: "SCISSORS", src: "dolly/d08.png" },
      { name: "SCROLL", src: "dolly/d09.png" },
      { name: "SILK PURSE", src: "dolly/d10.png" },
      { name: "SPYGLASS", src: "dolly/d11.png" },
      { name: "TEACUP", src: "dolly/d12.png" },
      { name: "TEAPOT", src: "dolly/d13.png" },
      { name: "TRAVEL JOURNAL", src: "dolly/d14.png" },
      { name: "WAX SEAL", src: "dolly/d15.png" },
    ],
    masks: dollyMasks,
    victory: {
      title: "The portrait is saved",
      body: "You gathered every treasure and carried General Washington's portrait to safety.",
    },
  },
}

if (import.meta.env.DEV) {
  for (const [id, level] of Object.entries(LEVELS)) {
    if (level.objects.length !== level.masks.length)
      console.warn(
        `${id}: ${level.objects.length} objects but ${level.masks.length} masks. Run npm run masks:${id}.`,
      )
  }
}

function Icon({
  name,
}: {
  name: "home" | "settings" | "back" | "close"
}) {
  const paths = {
    home: <path d="M3 10.5 12 3l9 7.5M5.5 9v11h13V9M9.5 20v-6h5v6" />,
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
      </>
    ),
    back: <path d="m15 18-6-6 6-6" />,
    close: <path d="m7 7 10 10M17 7 7 17" />,
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function GoldButton({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode
  onClick: () => void
  className?: string
}) {
  return (
    <button className={`gold-button ${className}`} onClick={onClick}>
      <span>{children}</span>
    </button>
  )
}

function PageFrame({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  return <main className={`app-frame ${className}`}>{children}</main>
}

function HomePage({ onStart }: { onStart: () => void }) {
  return (
    <PageFrame className="home-page">
      <div className="scene-backdrop home-backdrop" />
      <div className="home-vignette" />
      <section className="home-content">
        <div className="eyebrow">Dustin Do presents</div>
        <div className="title-ornament">
          <span />
        </div>
        <h1 className="home-title">
          <img src={asset("title.svg")} alt="Epic Escape" draggable={false} />
        </h1>
        <GoldButton onClick={onStart} className="start-button">
          Begin the journey
        </GoldButton>
      </section>
      <div className="bottom-flourish" aria-hidden="true">
        ◆
      </div>
    </PageFrame>
  )
}

function StageCard({
  id,
  place,
  go,
}: {
  id: LevelId
  place: string
  go: (page: Page) => void
}) {
  const level = LEVELS[id]
  const count = level.objects.length
  return (
    <button className={`stage-card active stage-${id}`} onClick={() => go(id)}>
      <div className="stage-number"><span>{level.numeral}</span></div>
      <div className="stage-copy">
        <small>{place}</small>
        <strong>{level.title}</strong>
        <span>{count ? `${count} treasures await` : "Treasures coming soon"}</span>
      </div>
      <div className="stage-arrow">›</div>
    </button>
  )
}

function StagesPage({ go }: { go: (page: Page) => void }) {
  return (
    <PageFrame className="stages-page">
      <div className="scene-backdrop stage-scene" />
      <div className="dark-wash" />
      <header className="page-header">
        <button
          className="round-button"
          onClick={() => go("home")}
          aria-label="Back home"
        >
          <Icon name="back" />
        </button>
        <div>
          <span>Choose your path</span>
          <h2>Secrets of the Past</h2>
        </div>
        <div className="header-spacer" />
      </header>
      <section className="stage-list">
        <StageCard
          id="cleo"
          place="Nile Valley, Alexandria · Palace wing"
          go={go}
        />
        <StageCard
          id="dolly"
          place="Washington D.C., United States"
          go={go}
        />
        <p className="next-expedition">The next expedition is being prepared.</p>
      </section>
      <div className="progress-label">
        <span />2 of 2 expeditions unlocked
        <span />
      </div>
    </PageFrame>
  )
}

function ObjectIcon({ mask, src }: { mask: ObjectMask; src: string }) {
  const [x1, y1, x2, y2] = mask.bbox
  const scale = Math.min(32 / (x2 - x1 + 1), 32 / (y2 - y1 + 1))
  return (
    <span className="object-icon" aria-hidden="true">
      <img
        src={asset(src)}
        // Laid out in a 40-unit box, expressed as % so the icon scales with its box.
        style={{
          width: `${(SCENE_W * scale) / 0.4}%`,
          height: `${(SCENE_H * scale) / 0.4}%`,
          left: `${(-x1 * scale + (40 - (x2 - x1 + 1) * scale) / 2) / 0.4}%`,
          top: `${(-y1 * scale + (40 - (y2 - y1 + 1) * scale) / 2) / 0.4}%`,
        }}
      />
    </span>
  )
}

function isMaskHit(mask: ObjectMask, x: number, y: number, padding: number) {
  const [x1, y1, x2, y2] = mask.bbox
  if (
    x < x1 - padding ||
    x > x2 + padding ||
    y < y1 - padding ||
    y > y2 + padding
  )
    return false
  const minRow = Math.max(0, Math.floor(y - padding) - y1)
  const maxRow = Math.min(mask.runs.length - 1, Math.ceil(y + padding) - y1)
  for (let rowIndex = minRow; rowIndex <= maxRow; rowIndex++) {
    const dy = Math.abs(y - (y1 + rowIndex))
    const xPad = Math.sqrt(Math.max(0, padding * padding - dy * dy))
    const row = mask.runs[rowIndex]
    for (let i = 0; i < row.length; i += 2) {
      if (x >= row[i] - xPad && x <= row[i + 1] + xPad) return true
    }
  }
  return false
}

/** The magnifying glass. Its gold ring takes 20 seconds to fill (the timing is
 *  `.hint-ring-fill` in index.css); only a full ring gives a hint. `round` goes
 *  up by one each time the ring has to start over. */
function HintButton({
  round,
  ready,
  paused,
  onReady,
  onUse,
}: {
  round: number
  ready: boolean
  paused: boolean
  onReady: () => void
  onUse: () => void
}) {
  return (
    <button
      className={`hint-button ${ready ? "hint-ready" : ""} ${paused ? "hint-paused" : ""}`}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={() => ready && onUse()}
      aria-disabled={!ready}
      aria-label={ready ? "Use a hint" : "Hint is charging"}
    >
      <svg className="hint-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle className="hint-ring-track" cx="50" cy="50" r="46" />
        <circle
          key={round}
          className="hint-ring-fill"
          cx="50"
          cy="50"
          r="46"
          pathLength="1"
          onAnimationEnd={onReady}
        />
      </svg>
      <img src={asset("hint-glass.png")} alt="" draggable={false} />
      {ready && <i className="sparkles hint-sparkles" aria-hidden="true" />}
    </button>
  )
}

/** A thin gold ring that closes in around the hinted object, so a hint still
 *  shows when a gold object is sitting on something gold. */
function HintHalo({ mask }: { mask: ObjectMask }) {
  const [x1, y1, x2, y2] = mask.bbox
  const size = Math.hypot(x2 - x1, y2 - y1) + 70
  return (
    <span
      className="hint-halo"
      aria-hidden="true"
      style={{
        left: `${((x1 + x2) / 2 / SCENE_W) * 100}%`,
        top: `${((y1 + y2) / 2 / SCENE_H) * 100}%`,
        width: `${(size / SCENE_W) * 100}%`,
      }}
    />
  )
}

type Flight = { id: number; dx: number; dy: number } | null

function GamePage({ level, go }: { level: Level; go: (page: Page) => void }) {
  const frameRef = useRef<HTMLElement>(null)
  const clueRefs = useRef<(HTMLDivElement | null)[]>([])
  const [found, setFound] = useState<number[]>([])
  const [flight, setFlight] = useState<Flight>(null)
  const [bursting, setBursting] = useState<number | null>(null)
  const [settings, setSettings] = useState(false)
  const [haptics, setHaptics] = useState(true)
  const [hintRound, setHintRound] = useState(0)
  const [hintReady, setHintReady] = useState(false)
  const [hinted, setHinted] = useState<number | null>(null)
  // Intro plays over the already-rendered scene, so the hidden objects are
  // loaded and on the board before the player ever sees it.
  const [intro, setIntro] = useState<"playing" | "leaving" | "done">("playing")

  // An object only counts once it has a mask to tap.
  const objects = level.objects
    .slice(0, level.masks.length)
    .map((object, i) => ({ ...object, id: i + 1, mask: level.masks[i] }))
  const total = objects.length
  const clueColumns = Math.ceil(total / level.hud.rows)

  useEffect(() => {
    if (intro !== "leaving") return
    const done = window.setTimeout(() => setIntro("done"), 450)
    return () => window.clearTimeout(done)
  }, [intro])

  useEffect(() => {
    if (!flight) return
    const finish = window.setTimeout(() => {
      setFound((current) => [...current, flight.id])
      setBursting(flight.id)
      setFlight(null)
      window.setTimeout(() => setBursting(null), 600)
    }, 820)
    return () => window.clearTimeout(finish)
  }, [flight])

  // The hinted object glows for a few seconds, then blends back in.
  useEffect(() => {
    if (hinted === null) return
    const fade = window.setTimeout(() => setHinted(null), 4200)
    return () => window.clearTimeout(fade)
  }, [hinted])

  const rechargeHint = () => {
    setHintReady(false)
    setHintRound((round) => round + 1)
  }

  const takeHint = () => {
    const unfound = objects.filter(
      (object) => !found.includes(object.id) && object.id !== flight?.id,
    )
    if (!unfound.length) return
    const others = unfound.filter((object) => !object.hintLast)
    const pool = others.length ? others : unfound
    setHinted(pool[Math.floor(Math.random() * pool.length)].id)
    rechargeHint()
  }

  const handleBoardTap = (event: React.PointerEvent<HTMLElement>) => {
    if (flight || settings || intro !== "done") return
    const frame = frameRef.current
    if (!frame) return
    const rect = frame.getBoundingClientRect()
    const naturalX = ((event.clientX - rect.left) / rect.width) * SCENE_W
    const naturalY = ((event.clientY - rect.top) / rect.height) * SCENE_H
    const sourcePadding = (5 / rect.width) * SCENE_W
    // A tap right on an object wins over one that only lands in a neighbour's
    // 5px of slack, so objects that touch each other can both be picked.
    const unfound = [...objects].reverse().filter((object) => !found.includes(object.id))
    const item =
      unfound.find((object) => isMaskHit(object.mask, naturalX, naturalY, 1)) ??
      unfound.find((object) => isMaskHit(object.mask, naturalX, naturalY, sourcePadding))
    if (!item) return
    const clueRect = clueRefs.current[item.id - 1]?.getBoundingClientRect()
    const [x1, y1, x2, y2] = item.mask.bbox
    const objectX = rect.left + ((x1 + x2) / 2 / SCENE_W) * rect.width
    const objectY = rect.top + ((y1 + y2) / 2 / SCENE_H) * rect.height
    const targetX = clueRect
      ? clueRect.left + clueRect.width / 2
      : rect.left + rect.width / 2
    const targetY = clueRect
      ? clueRect.top + clueRect.height / 2
      : rect.top + rect.height / 5
    if (haptics && navigator.vibrate) navigator.vibrate(18)
    if (item.id === hinted) setHinted(null)
    setFlight({ id: item.id, dx: targetX - objectX, dy: targetY - objectY })
  }

  const resetGame = () => {
    setFound([])
    setFlight(null)
    setBursting(null)
    setSettings(false)
    setHinted(null)
    rechargeHint()
  }

  const flying = flight && objects[flight.id - 1]
  const won = total > 0 && found.length === total

  return (
    <main
      ref={frameRef}
      className="app-frame game-page"
      style={
        {
          "--hud-h": `${level.hud.height}%`,
          "--clue-rows": level.hud.rows,
        } as React.CSSProperties
      }
      onPointerUp={handleBoardTap}
    >
      <img
        className="game-background"
        src={asset(level.scene)}
        alt={level.sceneAlt}
        draggable={false}
      />
      {objects.map((object) => {
        const hidden = found.includes(object.id) || flight?.id === object.id
        return (
          <img
            key={object.id}
            className={`placed-object ${hidden ? "object-hidden" : ""} ${
              hinted === object.id ? "object-hinted" : ""
            }`}
            src={asset(object.src)}
            alt=""
            draggable={false}
          />
        )
      })}
      {hinted !== null && <HintHalo key={hinted} mask={objects[hinted - 1].mask} />}
      {flying && (
        <img
          className="flying-object"
          src={asset(flying.src)}
          alt=""
          style={
            {
              "--fly-x": `${flight.dx}px`,
              "--fly-y": `${flight.dy}px`,
              "--origin-x": `${((flying.mask.bbox[0] + flying.mask.bbox[2]) / 2 / SCENE_W) * 100}%`,
              "--origin-y": `${((flying.mask.bbox[1] + flying.mask.bbox[3]) / 2 / SCENE_H) * 100}%`,
            } as React.CSSProperties
          }
        />
      )}

      <section
        className={`game-ui ${intro === "playing" ? "ui-waiting" : ""}`}
        aria-label="Objects to find"
      >
        <div className="game-topbar">
          <button
            className="round-button"
            onPointerUp={(e) => e.stopPropagation()}
            onClick={() => go("stages")}
            aria-label="Exit to stage selection"
          >
            <Icon name="home" />
          </button>
          <div className="game-heading">
            <span>{level.title}</span>
            <strong>
              {total ? `${total - found.length} treasures remain` : "Treasures coming soon"}
            </strong>
          </div>
          <button
            className="round-button"
            onPointerUp={(e) => e.stopPropagation()}
            onClick={() => setSettings(true)}
            aria-label="Open settings"
          >
            <Icon name="settings" />
          </button>
        </div>
        {/* Three or more columns get a smaller, two-line label. */}
        <div className={`clue-grid ${clueColumns > 2 ? "clue-grid-compact" : ""}`}>
          {objects.map((object) => {
            const isFound = found.includes(object.id)
            const isBursting = bursting === object.id
            return (
              <div
                key={object.id}
                ref={(node) => {
                  clueRefs.current[object.id - 1] = node
                }}
                className={`clue ${isFound ? "clue-found" : ""} ${
                  isBursting ? "clue-burst" : ""
                } ${hinted === object.id ? "clue-hinted" : ""}`}
              >
                <ObjectIcon mask={object.mask} src={object.src} />
                <span>{object.name}</span>
                {isBursting && <i className="sparkles" aria-hidden="true" />}
              </div>
            )
          })}
        </div>
      </section>

      {intro === "done" && total > 0 && (
        <div className="board-instruction">Tap the hidden treasures</div>
      )}

      {intro === "done" && total > 0 && !won && (
        <HintButton
          round={hintRound}
          ready={hintReady}
          paused={settings}
          onReady={() => setHintReady(true)}
          onUse={takeHint}
        />
      )}

      {intro !== "done" && (
        <div
          className={`level-intro ${intro === "leaving" ? "intro-leaving" : ""}`}
          onPointerUp={(e) => {
            e.stopPropagation()
            setIntro("leaving")
          }}
        >
          <img
            className={`intro-portrait from-${level.intro.slideFrom} ${
              level.intro.box ? "intro-cutout" : ""
            }`}
            style={
              level.intro.box && {
                left: `${level.intro.box.left}%`,
                top: `${level.intro.box.top}%`,
                width: `${level.intro.box.width}%`,
              }
            }
            src={asset(level.intro.portrait)}
            alt=""
            draggable={false}
          />
          <img
            className="intro-text"
            src={asset(level.intro.text)}
            alt={level.intro.alt}
            draggable={false}
          />
          <div className="intro-continue">Click anywhere to continue</div>
        </div>
      )}

      {settings && (
        <div
          className="modal-backdrop"
          onPointerUp={(e) => e.stopPropagation()}
        >
          <section
            className="settings-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
          >
            <button
              className="modal-close"
              onClick={() => setSettings(false)}
              aria-label="Close settings"
            >
              <Icon name="close" />
            </button>
            <span className="modal-kicker">Game menu</span>
            <h2>Settings</h2>
            <button
              className="setting-row"
              onClick={() => setHaptics(!haptics)}
            >
              <span>
                <Icon name="settings" />
                Haptics
              </span>
              <i className={haptics ? "toggle on" : "toggle"} />
            </button>
            <GoldButton onClick={resetGame}>Restart expedition</GoldButton>
          </section>
        </div>
      )}

      {won && !bursting && (
        <div
          className="modal-backdrop victory"
          onPointerUp={(e) => e.stopPropagation()}
        >
          <section className="victory-panel">
            <div className="victory-seal">{level.numeral}</div>
            <span>Collection complete</span>
            <h2>{level.victory.title}</h2>
            <p>{level.victory.body}</p>
            <GoldButton onClick={() => go("stages")}>Continue</GoldButton>
            <button className="text-button" onClick={resetGame}>
              Play again
            </button>
          </section>
        </div>
      )}
    </main>
  )
}

export default function App() {
  const [page, setPage] = useState<Page>("home")

  return (
    <div className="viewport-shell">
      {page === "home" && <HomePage onStart={() => setPage("stages")} />}
      {page === "stages" && <StagesPage go={setPage} />}
      {(page === "cleo" || page === "dolly") && (
        <GamePage key={page} level={LEVELS[page]} go={setPage} />
      )}
    </div>
  )
}
