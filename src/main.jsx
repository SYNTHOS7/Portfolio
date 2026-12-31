import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight,
  Check,
  Command,
  Copy,
  Download,
  FileText,
  Globe,
  Search,
  X,
} from 'lucide-react'
import ParticleHero from './ParticleHero'
import ScrollWorld3D from './ScrollWorld3D'
import HexSkills from './HexSkills'
import ContactScene3D from './ContactScene3D'
import ProjectChain3D from './ProjectChain3D'
import * as d from './data'
import './style.css'

const PROJECT_METRICS = {
  'Talk-to-Data': '28/28 attacks blocked · 66-q eval',
  PhotoSearch: '0.9556 hit@5 RRF · 45-q bench',
  SupportDeskAi: 'FORCE RLS · 42-q CI eval gate',
  Airlock: 'Hash-bound approvals · MCP',
  Reven: 'Top 100 · Razorpay Buildathon',
  'AegisGraph AI': 'MLH Winner · Hacktoberfest 2026',
  SafeBand: 'Finalist · Makers Conclave',
  'Raksha Band': 'SIH 2026 · Qualcomm (SIH26181)',
  AURA: 'Autonomous Python workflow',
  ZENHER: 'Production web platform',
  Nosleep: 'Keep-awake utility',
}

function LiveClock() {
  const [time, setTime] = useState('')

  useEffect(() => {
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }).format(new Date())
        )
      } catch {
        setTime('')
      }
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])

  return <span className="live-clock">IN · {time} IST</span>
}

function CommandPalette({ open, onClose, onCopyEmail }) {
  const [q, setQ] = useState('')

  useEffect(() => {
    if (open) setQ('')
  }, [open])

  const actions = useMemo(() => {
    const base = [
      { label: 'Work / Projects', group: 'Jump', href: '#work' },
      { label: 'About & Experience', group: 'Jump', href: '#about' },
      { label: 'Stack & Credentials', group: 'Jump', href: '#stack' },
      { label: 'Resume (View & Download PDF)', group: 'Jump', href: '#resume' },
      { label: 'Contact', group: 'Jump', href: '#contact' },
      { label: 'Download Resume PDF', group: 'Action', href: './Shlok-Shah-Resume.pdf', download: true },
      { label: 'Copy email (1207Shlokshah@gmail.com)', group: 'Action', action: onCopyEmail },
      { label: 'GitHub — SYNTHOS7', group: 'Link', href: 'https://github.com/SYNTHOS7', ext: true },
      { label: 'LinkedIn — shlok-shah', group: 'Link', href: 'https://www.linkedin.com/in/shlok-shah-415841370', ext: true },
      ...d.projects.map((p) => ({
        label: `${p.name} — ${p.tagline}`,
        group: 'Repo',
        href: p.link,
        ext: true,
      })),
    ]
    if (!q.trim()) return base
    const term = q.toLowerCase()
    return base.filter((a) => a.label.toLowerCase().includes(term) || a.group.toLowerCase().includes(term))
  }, [q, onCopyEmail])

  if (!open) return null

  return (
    <div className="cmd-backdrop" onClick={onClose}>
      <div className="cmd-box" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Command menu">
        <div className="cmd-input-row">
          <Search size={15} />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Type a command or project..."
          />
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={14} />
          </button>
        </div>
        <div className="cmd-list">
          {actions.length === 0 && <div className="cmd-empty">No matches for "{q}"</div>}
          {actions.map((item) =>
            item.action ? (
              <button
                key={item.label}
                type="button"
                className="cmd-item"
                onClick={() => {
                  item.action()
                  onClose()
                }}
              >
                <span>{item.label}</span>
                <small>{item.group}</small>
              </button>
            ) : (
              <a
                key={item.label}
                href={item.href}
                download={item.download ? 'Shlok_Shah_Resume.pdf' : undefined}
                target={item.ext ? '_blank' : undefined}
                rel={item.ext ? 'noreferrer' : undefined}
                className="cmd-item"
                onClick={onClose}
              >
                <span>{item.label}</span>
                <small>{item.group}</small>
              </a>
            )
          )}
        </div>
      </div>
    </div>
  )
}

function App() {
  const scrollRef = useRef(0)
  const [expanded, setExpanded] = useState('Talk-to-Data')
  const [cmdOpen, setCmdOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const copyEmail = () => {
    navigator.clipboard?.writeText('1207Shlokshah@gmail.com')
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      scrollRef.current = max > 0 ? window.scrollY / max : 0
    }
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((v) => !v)
      }
      if (e.key === 'Escape') setCmdOpen(false)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const tiltMove = (e) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transform = `perspective(1000px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg)`
  }
  const tiltReset = (e) => {
    e.currentTarget.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)'
  }

  return (
    <>
      <ScrollWorld3D scrollRef={scrollRef} />
      <div className="shell">
      {/* Minimal Monochrome Header */}
      <header className="topbar">
        <a href="#top" className="wordmark">
          Shlok Shah
        </a>

        <nav className="topnav" aria-label="Primary">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#stack">Stack</a>
          <a href="#resume">Resume</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="topbar-right">
          <LiveClock />
          <button type="button" className="cmd-btn" onClick={() => setCmdOpen(true)} aria-label="Command palette">
            <Command size={13} />
            <kbd>K</kbd>
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero — Interactive Particle Typography (uixmat.dev signature) */}
        <section className="hero">
          <div className="hero-meta-top">
            <span className="avail">
              <i />
              Available for Full-Stack AI Internships
            </span>
            <span className="hero-hint">Move cursor across name</span>
          </div>

          <ParticleHero text="SHLOK SHAH" />

          <div className="hero-footer">
            <p className="hero-bio">
              Full-Stack AI Developer shipping React, TypeScript, Express, PostgreSQL,
              pgvector, and streaming LLM products with security and evaluation built in.
            </p>

            <div className="hero-actions">
              <a href="#work" className="mono-btn solid">
                Selected Work
              </a>
              <button type="button" className="mono-btn" onClick={copyEmail}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : '1207Shlokshah@gmail.com'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Selected Work — 3D Metallic Chain with Hanging Project Charms */}
        <section id="work" className="section">
          <div className="sec-header">
            <span className="sec-label">Work</span>
            <span className="sec-count">{String(d.projects.length).padStart(2, '0')} projects hanging · click any charm</span>
          </div>

          <ProjectChain3D
            projects={d.projects}
            metrics={PROJECT_METRICS}
            selectedName={expanded}
            onSelect={setExpanded}
          />
        </section>

        {/* About — Monochrome Portrait + Career Timeline */}
        <section id="about" className="section">
          <div className="sec-header">
            <span className="sec-label">About</span>
            <span className="sec-count">Jaipur, India</span>
          </div>

          <div className="about-grid">
            <div className="portrait-wrap" onPointerMove={tiltMove} onPointerLeave={tiltReset}>
              <img src="./shlok-portrait.jpg" alt="Shlok Shah" />
              <div className="portrait-meta">
                <span>Shlok Shah</span>
                <span>B.Tech SE · IIT Madras BS</span>
              </div>
            </div>

            <div className="about-content">
              <p className="about-lead">
                Second-year Software Engineering student at NIAT / Vivekananda Global University
                (CGPA 8.23) studying BS in Data Science at IIT Madras in parallel.
              </p>
              <p className="about-body">
                I build AI systems as complete, tested products — from schema-validated SQL agents
                and async CLIP pipelines to multi-tenant RAG platforms enforced with Postgres
                row-level security.
              </p>

              <div className="timeline">
                <div className="tl-row">
                  <span className="tl-year">Jun – Aug 2026</span>
                  <div>
                    <strong>Web Development Intern</strong>
                    <span>Zenher Technologies Private Limited · Remote</span>
                  </div>
                </div>
                <div className="tl-row">
                  <span className="tl-year">2025 – 2029</span>
                  <div>
                    <strong>B.Tech Software Engineering (CSE)</strong>
                    <span>NIAT / Vivekananda Global University · CGPA 8.23</span>
                  </div>
                </div>
                <div className="tl-row">
                  <span className="tl-year">2025 – Present</span>
                  <div>
                    <strong>BS in Data Science</strong>
                    <span>Indian Institute of Technology Madras</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Skills — Interactive Hex Skill Tree (geoffreyheckmann.com exact layout in monochrome theme) */}
        <section id="stack" className="section">
          <div className="sec-header">
            <span className="sec-label">Stack</span>
            <span className="sec-count">Click LOAD SKILLS in the center hex</span>
          </div>

          <HexSkills />

          <div className="honours-grid" style={{ marginTop: 28 }}>
            <div className="honours-card">
              <h3>Hackathon Honours</h3>
              <ul className="ledger-list">
                {d.wins.map((w, i) => (
                  <li key={w}>
                    <span className="ledger-num">{String(i + 1).padStart(2, '0')}</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="honours-card">
              <h3>Certifications (Anthropic)</h3>
              <div className="cert-ledger">
                {d.certs.map(([label, href]) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" className="cert-ledger-row">
                    <span>{label}</span>
                    <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Resume — One-Click Download & Embedded Preview */}
        <section id="resume" className="section">
          <div className="sec-header">
            <span className="sec-label">Resume</span>
            <span className="sec-count">Shlok Shah · Full-Stack AI Developer (Intern)</span>
          </div>

          <div className="resume-bar">
            <div className="resume-info">
              <FileText size={20} />
              <div>
                <strong>Shlok-Shah-Resume.pdf</strong>
                <span>B.Tech SE (CGPA 8.23) · IIT Madras BS · Claude Certified Architect &amp; Developer</span>
              </div>
            </div>
            <div className="resume-actions">
              <a
                href="./Shlok-Shah-Resume.pdf"
                download="Shlok_Shah_Resume.pdf"
                className="mono-btn solid"
              >
                <Download size={14} />
                <span>Download Resume</span>
              </a>
              <a
                href="./Shlok-Shah-Resume.pdf"
                target="_blank"
                rel="noreferrer"
                className="mono-btn"
              >
                <span>Open PDF</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          <div className="resume-frame-wrap">
            <iframe
              src="./Shlok-Shah-Resume.pdf#view=FitH"
              title="Shlok Shah Resume"
              className="resume-iframe"
            />
          </div>
        </section>

        {/* Contact — 3D Point-Cloud Bust + Pedestal + Orbiting Chips (andreysol.in exact layout) */}
        <section id="contact" className="section contact">
          <div className="sec-header">
            <span className="sec-label">Contact</span>
            <span className="sec-count">Click any orbiting chip or the email pedestal</span>
          </div>

          <ContactScene3D onCopyEmail={copyEmail} copied={copied} />
        </section>
      </main>

      <footer className="footer">
        <span>© 2026 Shlok Shah</span>
        <a href="#top" className="footer-top">Back to top ↑</a>
      </footer>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} onCopyEmail={copyEmail} />
      </div>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
