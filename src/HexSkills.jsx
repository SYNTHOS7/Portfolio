import { useEffect, useMemo, useRef, useState } from 'react'
import { Lock, RotateCcw, Unlock, Volume2 } from 'lucide-react'

// Lightweight Web Audio API synth — zero external audio files required
function getAudioCtx() {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!window.__portfolioAudioCtx) {
    window.__portfolioAudioCtx = new Ctx()
  }
  if (window.__portfolioAudioCtx.state === 'suspended') {
    window.__portfolioAudioCtx.resume().catch(() => {})
  }
  return window.__portfolioAudioCtx
}

function playPowerUpSound() {
  const ctx = getAudioCtx()
  if (!ctx) return
  const now = ctx.currentTime

  // Low sub-bass pulse
  const sub = ctx.createOscillator()
  const subGain = ctx.createGain()
  sub.type = 'sine'
  sub.frequency.setValueAtTime(110, now)
  sub.frequency.exponentialRampToValueAtTime(220, now + 0.35)
  subGain.gain.setValueAtTime(0.001, now)
  subGain.gain.linearRampToValueAtTime(0.18, now + 0.04)
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65)
  sub.connect(subGain).connect(ctx.destination)
  sub.start(now)
  sub.stop(now + 0.7)

  // Futuristic shimmer chord sweep
  ;[261.63, 392.0, 523.25].forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq * 0.9, now + i * 0.05)
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.2 + i * 0.05)
    g.gain.setValueAtTime(0.001, now + i * 0.05)
    g.gain.linearRampToValueAtTime(0.06, now + 0.08 + i * 0.05)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.65 + i * 0.05)
    osc.connect(g).connect(ctx.destination)
    osc.start(now + i * 0.05)
    osc.stop(now + 0.75 + i * 0.05)
  })
}

function playUnlockTick(index) {
  const ctx = getAudioCtx()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'sine'
  // Subtle ascending pentatonic chime as each ring unlocks
  const base = 420 + (index % 12) * 32
  osc.frequency.setValueAtTime(base, now)
  osc.frequency.exponentialRampToValueAtTime(base * 1.15, now + 0.07)
  g.gain.setValueAtTime(0.001, now)
  g.gain.linearRampToValueAtTime(0.045, now + 0.012)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.14)
  osc.connect(g).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.16)
}

function playResetSound() {
  const ctx = getAudioCtx()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(420, now)
  osc.frequency.exponentialRampToValueAtTime(120, now + 0.28)
  g.gain.setValueAtTime(0.001, now)
  g.gain.linearRampToValueAtTime(0.08, now + 0.02)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
  osc.connect(g).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.32)
}

// Axial hex grid coordinates (pointy-top)
// Center (0,0) = LOAD SKILLS
// Ring 1 (6 hexes) = Core pillars
// Ring 2 (12 hexes) = Extended stack
const HEX_RADIUS = 56
const GAP = 6
const R = HEX_RADIUS + GAP * 0.55

const RING_1 = [
  { q: 1, r: -1, label: 'React /\nTypeScript', group: 'WEB', used: 'Talk-to-Data, PhotoSearch, SupportDeskAi', level: 5 },
  { q: 1, r: 0, label: 'Node /\nExpress', group: 'WEB', used: 'All full-stack backends', level: 5 },
  { q: 0, r: 1, label: 'PostgreSQL', group: 'DATA', used: 'Neon, RLS, schema design', level: 5 },
  { q: -1, r: 1, label: 'RAG &\nCitations', group: 'AI', used: 'SupportDeskAi', level: 5 },
  { q: -1, r: 0, label: 'LLM\nAPIs', group: 'AI', used: 'Talk-to-Data, Reven, AURA', level: 5 },
  { q: 0, r: -1, label: 'pgvector', group: 'DATA', used: 'PhotoSearch, SupportDeskAi', level: 5 },
]

const RING_2 = [
  { q: 2, r: -2, label: 'Recharts', group: 'WEB', used: 'Talk-to-Data analytics charts', level: 4 },
  { q: 2, r: -1, label: 'SSE\nStreaming', group: 'WEB', used: 'SupportDeskAi token stream', level: 5 },
  { q: 2, r: 0, label: 'Zod /\nAST', group: 'SEC', used: '5-layer SQL safety validation', level: 5 },
  { q: 1, r: 1, label: 'Row-Level\nSecurity', group: 'SEC', used: 'SupportDeskAi FORCE RLS', level: 5 },
  { q: 0, r: 2, label: 'pg-boss\nQueues', group: 'DATA', used: 'PhotoSearch async ingest', level: 4 },
  { q: -1, r: 2, label: 'Docker', group: 'OPS', used: 'CLIP embedding service', level: 4 },
  { q: -2, r: 2, label: 'GitHub\nActions', group: 'OPS', used: '42-q CI eval gate', level: 4 },
  { q: -2, r: 1, label: 'Vitest /\nk6', group: 'OPS', used: 'Auth, RLS & load tests', level: 4 },
  { q: -2, r: 0, label: 'FastAPI', group: 'DATA', used: 'PhotoSearch ML microservice', level: 4 },
  { q: -1, r: -1, label: 'CLIP &\nRRF', group: 'AI', used: '0.9556 hit@5 hybrid search', level: 5 },
  { q: 0, r: -2, label: 'MCP\nServers', group: 'AI', used: 'Airlock financial safety', level: 4 },
  { q: 1, r: -2, label: 'Text-to\nSQL', group: 'AI', used: '28/28 attacks blocked', level: 5 },
]

const SECTORS = [
  { label: '01 · AI', angle: -150 },
  { label: '02 · WEB', angle: -30 },
  { label: '03 · OPS', angle: 90 },
  { label: '04 · DATA', angle: 30 },
  { label: '05 · SEC', angle: 150 },
  { label: '06 · EVAL', angle: -90 },
]

function axialToPixel(q, r) {
  const x = R * Math.sqrt(3) * (q + r / 2)
  const y = R * (3 / 2) * r
  return { x, y }
}

function hexPoints(cx, cy, radius) {
  const pts = []
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30)
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`)
  }
  return pts.join(' ')
}

export default function HexSkills() {
  const [loaded, setLoaded] = useState(false)
  const [pulseKey, setPulseKey] = useState(0)
  const [unlockedCount, setUnlockedCount] = useState(0)
  const [selected, setSelected] = useState(RING_1[0])
  const [progressMap, setProgressMap] = useState({})
  const timersRef = useRef([])

  const allHexes = useMemo(() => {
    const r1 = RING_1.map((h, i) => ({ ...h, ring: 1, idx: i, ...axialToPixel(h.q, h.r) }))
    const r2 = RING_2.map((h, i) => ({ ...h, ring: 2, idx: i + 6, ...axialToPixel(h.q, h.r) }))
    return [...r1, ...r2]
  }, [])

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const triggerLoad = () => {
    clearTimers()
    if (loaded) {
      playResetSound()
      setLoaded(false)
      setUnlockedCount(0)
      setProgressMap({})
      return
    }

    playPowerUpSound()
    setLoaded(true)
    setPulseKey((k) => k + 1)

    // Staggered concentric wave unlock animation matching geoffreyheckmann.com
    allHexes.forEach((hex, i) => {
      const delay = hex.ring === 1 ? 140 + i * 90 : 720 + (i - 6) * 85
      const tid = setTimeout(() => {
        playUnlockTick(i)
        setUnlockedCount((c) => Math.max(c, i + 1))
        for (let step = 1; step <= hex.level; step++) {
          const stid = setTimeout(() => {
            setProgressMap((prev) => ({ ...prev, [hex.label]: step }))
          }, step * 70)
          timersRef.current.push(stid)
        }
      }, delay)
      timersRef.current.push(tid)
    })
  }

  return (
    <div className="hex-wrapper">
      <div className="hex-stage">
        <svg viewBox="-320 -290 640 580" className="hex-svg" role="img" aria-label="Interactive skill tree">
          <defs>
            <radialGradient id="hexGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
            <filter id="glowLine" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Ambient center glow */}
          <circle cx="0" cy="0" r="240" fill="url(#hexGlow)" opacity={loaded ? 0.85 : 0.35} />

          {/* Outer subtle radar ring & spoke ticks */}
          <circle cx="0" cy="0" r="236" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
          <circle cx="0" cy="0" r="256" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" strokeDasharray="4 8" />
          {SECTORS.map((s) => {
            const rad = (s.angle * Math.PI) / 180
            const x1 = Math.cos(rad) * 228
            const y1 = Math.sin(rad) * 228
            const x2 = Math.cos(rad) * 244
            const y2 = Math.sin(rad) * 244
            const tx = Math.cos(rad) * 268
            const ty = Math.sin(rad) * 268
            return (
              <g key={s.label}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                <text
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="hex-sector-label"
                >
                  {s.label}
                </text>
              </g>
            )
          })}

          {/* Expanding Shockwave Pulse Ring when LOAD SKILLS is clicked */}
          {pulseKey > 0 && loaded && (
            <circle
              key={pulseKey}
              cx="0"
              cy="0"
              r="50"
              fill="none"
              stroke="#fafafa"
              strokeWidth="2.5"
              className="hex-shockwave"
            />
          )}

          {/* Ring 1 & Ring 2 Hex Nodes */}
          {allHexes.map((hex) => {
            const isUnlocked = loaded && unlockedCount > hex.idx
            const isSelected = selected?.label === hex.label
            const curLvl = progressMap[hex.label] || 0
            const lines = hex.label.split('\n')

            return (
              <g
                key={`${hex.q},${hex.r}`}
                className={`hex-node ${isUnlocked ? 'unlocked' : 'locked'} ${isSelected ? 'selected' : ''}`}
                style={{ cursor: isUnlocked ? 'pointer' : 'default' }}
                onClick={() => isUnlocked && setSelected(hex)}
              >
                <polygon
                  points={hexPoints(hex.x, hex.y, HEX_RADIUS - 3)}
                  className="hex-poly"
                  filter={isSelected && isUnlocked ? 'url(#glowLine)' : undefined}
                />
                <polygon
                  points={hexPoints(hex.x, hex.y, HEX_RADIUS - 9)}
                  className="hex-poly-inner"
                />
                {lines.map((line, li) => (
                  <text
                    key={line}
                    x={hex.x}
                    y={hex.y - (lines.length === 2 ? 12 : 4) + li * 14}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="hex-title"
                  >
                    {line}
                  </text>
                ))}
                {isUnlocked ? (
                  <text
                    x={hex.x}
                    y={hex.y + 24}
                    textAnchor="middle"
                    className="hex-lvl"
                  >
                    {curLvl}/5
                  </text>
                ) : (
                  <g transform={`translate(${hex.x - 5}, ${hex.y + 18})`} opacity="0.45">
                    <rect x="0" y="4" width="10" height="7" rx="1.5" fill="none" stroke="#a1a1aa" strokeWidth="1.2" />
                    <path d="M2.5,4 V2.5 a2.5,2.5 0 0 1 5,0 V4" fill="none" stroke="#a1a1aa" strokeWidth="1.2" />
                  </g>
                )}
              </g>
            )
          })}

          {/* Center LOAD SKILLS Trigger Hexagon */}
          <g className={`hex-center ${loaded ? 'active' : ''}`} onClick={triggerLoad} role="button" tabIndex={0}>
            <polygon
              points={hexPoints(0, 0, HEX_RADIUS - 1)}
              className="hex-center-poly"
              filter="url(#glowLine)"
            />
            <polygon
              points={hexPoints(0, 0, HEX_RADIUS - 7)}
              className="hex-center-inner"
            />
            <text x="0" y="-6" textAnchor="middle" dominantBaseline="middle" className="hex-center-text">
              {loaded ? 'RESET' : 'LOAD'}
            </text>
            <text x="0" y="10" textAnchor="middle" dominantBaseline="middle" className="hex-center-text">
              {loaded ? 'TREE' : 'SKILLS'}
            </text>
          </g>
        </svg>
      </div>

      {/* Live Readout Strip */}
      <div className="hex-readout">
        <div className="hex-readout-left">
          <span className="hex-status-pill">
            {loaded ? <Unlock size={12} /> : <Lock size={12} />}
            <span>{loaded ? `${unlockedCount} / ${allHexes.length} UNLOCKED` : 'LOCKED — CLICK LOAD SKILLS'}</span>
          </span>
          {selected && (
            <div className="hex-selected-info">
              <strong>{selected.label.replace('\n', ' ')}</strong>
              <span>{selected.group} · Used in: {selected.used}</span>
            </div>
          )}
        </div>
        <button type="button" className="mono-btn" onClick={triggerLoad}>
          {loaded ? <RotateCcw size={13} /> : <Volume2 size={13} />}
          <span>{loaded ? 'Replay animation' : 'Load skills'}</span>
        </button>
      </div>
    </div>
  )
}
