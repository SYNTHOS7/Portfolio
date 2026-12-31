import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Html, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { ArrowUpRight, Globe } from 'lucide-react'

const LINK_COUNT = 42

// Reusable stadium-like chrome chain link mesh
function ChainLink({ position, rotation, scale = [1.35, 0.72, 1] }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <torusGeometry args={[0.24, 0.055, 14, 28]} />
      <meshStandardMaterial
        color="#d4d4d8"
        metalness={0.96}
        roughness={0.14}
        envMapIntensity={1.6}
      />
    </mesh>
  )
}

// Single hanging charm attached to the chain with damped pendulum physics
function HangingCharm({
  project,
  anchorPos,
  index,
  isSelected,
  onSelect,
  pointerVelRef,
  metric,
}) {
  const pivotRef = useRef()
  const angleRef = useRef((index % 2 === 0 ? 1 : -1) * 0.04)
  const velRef = useRef(0)
  const [hovered, setHovered] = useState(false)

  // Slight natural length variation so charms stagger organically like a real keychain
  const dropLen = 0.52 + (index % 3) * 0.22

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.04)
    const t = state.clock.elapsedTime

    // Gentle ambient sway + spring pendulum restoring force
    const ambientTarget = Math.sin(t * 1.15 + index * 1.1) * 0.032
    const k = 14.0
    const damping = 3.2
    const accel = -k * (angleRef.current - ambientTarget) - damping * velRef.current

    // Couple subtle mouse swipe impulse when hovering near the chain
    const mousePush = hovered ? pointerVelRef.current * 0.14 : pointerVelRef.current * 0.012
    velRef.current += (accel + mousePush) * dt
    angleRef.current += velRef.current * dt

    if (pivotRef.current) {
      pivotRef.current.rotation.z = angleRef.current
    }
  })

  const kick = (dir = 1) => {
    velRef.current += dir * (2.6 + Math.random() * 0.8)
  }

  return (
    <group position={anchorPos}>
      {/* Clasp ring looped onto main chain */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[0, -0.05, 0]}>
        <torusGeometry args={[0.14, 0.032, 10, 22]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.96} roughness={0.14} />
      </mesh>

      {/* Swinging pendulum pivot */}
      <group ref={pivotRef} position={[0, -0.1, 0]}>
        {/* Short vertical connecting chain links */}
        <mesh position={[0, -dropLen * 0.32, 0]} scale={[0.72, 1.25, 1]}>
          <torusGeometry args={[0.1, 0.024, 10, 20]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.96} roughness={0.16} />
        </mesh>
        {dropLen > 0.6 && (
          <mesh
            position={[0, -dropLen * 0.64, 0]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[0.72, 1.25, 1]}
          >
            <torusGeometry args={[0.1, 0.024, 10, 20]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.96} roughness={0.16} />
          </mesh>
        )}

        {/* Small jump ring gripping the charm eyelet */}
        <mesh position={[0, -dropLen, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.075, 0.02, 10, 18]} />
          <meshStandardMaterial color="#fafafa" metalness={0.96} roughness={0.12} />
        </mesh>

        {/* Hanging HTML tag charm for ultra-crisp project name typography */}
        <Html
          position={[0, -dropLen - 0.56, 0]}
          center
          zIndexRange={[30, 5]}
          style={{ pointerEvents: 'auto' }}
        >
          <button
            type="button"
            className={`chain-charm ${isSelected ? 'selected' : ''} ${hovered ? 'hovered' : ''} variant-${index % 4}`}
            onPointerEnter={() => {
              setHovered(true)
              kick(pointerVelRef.current >= 0 ? 1 : -1)
            }}
            onPointerLeave={() => setHovered(false)}
            onClick={(e) => {
              e.stopPropagation()
              kick(1.2)
              onSelect(project.name)
            }}
          >
            <span className="charm-hole" aria-hidden="true" />
            <span className="charm-index">{String(index + 1).padStart(2, '0')}</span>
            <span className="charm-name">{project.name}</span>
            <span className="charm-tag">{project.status}</span>
            {metric && isSelected && <span className="charm-dot" aria-hidden="true" />}
          </button>
        </Html>
      </group>
    </group>
  )
}

function CatenaryChainRow({
  projects,
  startIndex,
  yOffset,
  sag,
  spanX,
  selectedName,
  onSelect,
  pointerVelRef,
  metrics,
}) {
  const curve = useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-spanX, yOffset + sag * 0.45, 0),
        new THREE.Vector3(0, yOffset - sag, 0),
        new THREE.Vector3(spanX, yOffset + sag * 0.45, 0)
      ),
    [spanX, yOffset, sag]
  )

  const links = useMemo(() => {
    const items = []
    for (let i = 0; i < LINK_COUNT; i++) {
      const t = i / (LINK_COUNT - 1)
      const pt = curve.getPoint(t)
      const tan = curve.getTangent(t)
      const angleZ = Math.atan2(tan.y, tan.x)
      // Alternate flat link & perpendicular interlocking link
      const flipX = i % 2 === 0 ? 0 : Math.PI / 2
      items.push({
        key: i,
        position: [pt.x, pt.y, pt.z],
        rotation: [flipX, 0, angleZ],
      })
    }
    return items
  }, [curve])

  const anchors = useMemo(() => {
    return projects.map((proj, i) => {
      // Spread charms evenly inside the visible center viewport while chain extends edge-to-edge
      const t = 0.25 + (projects.length === 1 ? 0.25 : (i / (projects.length - 1)) * 0.5)
      const pt = curve.getPoint(t)
      return { proj, pos: [pt.x, pt.y, pt.z], globalIndex: startIndex + i }
    })
  }, [projects, curve, startIndex])

  return (
    <group>
      {links.map((l) => (
        <ChainLink key={l.key} position={l.position} rotation={l.rotation} />
      ))}
      {anchors.map(({ proj, pos, globalIndex }) => (
        <HangingCharm
          key={proj.name}
          project={proj}
          anchorPos={pos}
          index={globalIndex}
          isSelected={selectedName === proj.name}
          onSelect={onSelect}
          pointerVelRef={pointerVelRef}
          metric={metrics[proj.name]}
        />
      ))}
    </group>
  )
}

function ChainScene({ projects, selectedName, onSelect, pointerVelRef, metrics }) {
  const topRow = projects.slice(0, 6)
  const bottomRow = projects.slice(6)

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 8, 6]} intensity={2.3} color="#ffffff" />
      <directionalLight position={[-6, -2, 4]} intensity={1.15} color="#a1a1aa" />
      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#ffffff"
          scale={[16, 3, 1]}
          position={[0, 6, 4]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#d4d4d8"
          scale={[12, 4, 1]}
          position={[0, -5, 5]}
          rotation={[-Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={2.5}
          color="#ffffff"
          scale={5}
          position={[-8, 2, 2]}
        />
      </Environment>

      {/* Top draped chrome chain — runs edge-to-edge */}
      <CatenaryChainRow
        projects={topRow}
        startIndex={0}
        yOffset={1.68}
        sag={0.95}
        spanX={11.8}
        selectedName={selectedName}
        onSelect={onSelect}
        pointerVelRef={pointerVelRef}
        metrics={metrics}
      />

      {/* Bottom draped chrome chain — runs edge-to-edge */}
      {bottomRow.length > 0 && (
        <CatenaryChainRow
          projects={bottomRow}
          startIndex={topRow.length}
          yOffset={-0.62}
          sag={0.9}
          spanX={11.8}
          selectedName={selectedName}
          onSelect={onSelect}
          pointerVelRef={pointerVelRef}
          metrics={metrics}
        />
      )}
    </>
  )
}

export default function ProjectChain3D({ projects, metrics, selectedName, onSelect }) {
  const pointerVelRef = useRef(0)
  const lastXRef = useRef(null)
  const selectedProject = projects.find((p) => p.name === selectedName) || projects[0]

  const handlePointerMove = (e) => {
    if (lastXRef.current !== null) {
      const dx = e.clientX - lastXRef.current
      pointerVelRef.current = THREE.MathUtils.clamp(dx * 0.25, -4, 4)
    }
    lastXRef.current = e.clientX
    clearTimeout(handlePointerMove._t)
    handlePointerMove._t = setTimeout(() => {
      pointerVelRef.current = 0
      lastXRef.current = null
    }, 90)
  }

  return (
    <div className="chain-section-wrap" onPointerMove={handlePointerMove}>
      <div className="chain-canvas-box">
        <Canvas dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }} camera={{ position: [0, 0.15, 7.8], fov: 44 }}>
          <ChainScene
            projects={projects}
            selectedName={selectedProject?.name}
            onSelect={onSelect}
            pointerVelRef={pointerVelRef}
            metrics={metrics}
          />
        </Canvas>
        <span className="chain-hint">Hover or click any hanging project charm</span>
      </div>

      {/* Selected Project Detail Drawer */}
      {selectedProject && (
        <div className="chain-detail-card">
          <div className="chain-detail-main">
            <div className="chain-detail-meta">
              <span className="chain-pill">{selectedProject.status}</span>
              <span className="chain-metric">
                {metrics[selectedProject.name] || selectedProject.tagline}
              </span>
            </div>
            <h3>{selectedProject.name}</h3>
            <p className="proj-tagline">{selectedProject.tagline}</p>
            <p className="proj-desc">{selectedProject.text}</p>
            <div className="proj-tags">
              {selectedProject.tech.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>

          <div className="proj-detail-links">
            <a
              href={selectedProject.link}
              target="_blank"
              rel="noreferrer"
              className="mono-btn solid"
            >
              <span>GitHub</span>
              <ArrowUpRight size={14} />
            </a>
            {selectedProject.live && (
              <a
                href={selectedProject.live}
                target="_blank"
                rel="noreferrer"
                className="mono-btn"
              >
                <Globe size={14} />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
