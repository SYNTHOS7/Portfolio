import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Html } from '@react-three/drei'
import * as THREE from 'three'
import { Briefcase, Code2, Mail, Phone } from 'lucide-react'

const ORBIT_CHIPS = [
  {
    id: 'email',
    label: 'Email',
    href: 'mailto:1207Shlokshah@gmail.com',
    icon: Mail,
    angleOffset: 0,
    radiusX: 2.35,
    radiusZ: 1.45,
    yBase: 0.42,
    yAmp: 0.22,
  },
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/SYNTHOS7',
    external: true,
    icon: Code2,
    angleOffset: Math.PI * 0.5,
    radiusX: 2.55,
    radiusZ: 1.55,
    yBase: 0.12,
    yAmp: 0.28,
  },
  {
    id: 'phone',
    label: 'Phone',
    href: 'tel:+918955484317',
    icon: Phone,
    angleOffset: Math.PI,
    radiusX: 2.35,
    radiusZ: 1.45,
    yBase: 0.35,
    yAmp: 0.24,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/shlok-shah-415841370',
    external: true,
    icon: Briefcase,
    angleOffset: Math.PI * 1.5,
    radiusX: 2.55,
    radiusZ: 1.55,
    yBase: 0.08,
    yAmp: 0.26,
  },
]

// Sample Shlok's real cutout portrait (./shlok-hero.png) into a crisp 3D point cloud
function PortraitPointCloud() {
  const ptsRef = useRef()
  const [geo, setGeo] = useState(null)

  useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = './shlok-hero.png'
    img.onload = () => {
      const w = 130
      const h = Math.round((img.height / img.width) * w)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, w, h)
      const data = ctx.getImageData(0, 0, w, h).data

      const positions = []
      const colors = []
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4
          const r = data[idx]
          const g = data[idx + 1]
          const b = data[idx + 2]
          const a = data[idx + 3]
          if (a < 80) continue

          const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255
          if (Math.random() > 0.35 + luma * 0.65) continue

          const px = (x / w - 0.5) * 3.1
          const py = -(y / h - 0.5) * 3.1 * (h / w) + 0.15
          const pz = luma * 0.55 - 0.15 + (Math.random() - 0.5) * 0.05

          positions.push(px, py, pz)
          const v = 0.25 + luma * 0.75
          colors.push(v, v, v)
        }
      }

      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
      setGeo(geometry)
    }
  }, [])

  useFrame((state) => {
    if (!ptsRef.current) return
    const mx = state.pointer.x
    const my = state.pointer.y
    ptsRef.current.rotation.y += (mx * 0.38 - ptsRef.current.rotation.y) * 0.06
    ptsRef.current.rotation.x += (-my * 0.14 - ptsRef.current.rotation.x) * 0.06
  })

  if (!geo) return null

  return (
    <points ref={ptsRef} geometry={geo}>
      <pointsMaterial
        size={0.026}
        vertexColors
        transparent
        opacity={0.95}
        sizeAttenuation
      />
    </points>
  )
}

function OrbitingChip({ chip, angleRef, pausedRef }) {
  const groupRef = useRef()
  const domRef = useRef()
  const Icon = chip.icon

  useFrame((state) => {
    if (!groupRef.current) return
    const t = angleRef.current + chip.angleOffset
    const x = Math.cos(t) * chip.radiusX
    const z = Math.sin(t) * chip.radiusZ
    const y = chip.yBase + Math.sin(state.clock.elapsedTime * 1.4 + chip.angleOffset) * chip.yAmp

    groupRef.current.position.set(x, y, z)

    if (domRef.current) {
      // Depth factor: 1 in front (+radiusZ), 0 behind (-radiusZ)
      const depth = (z / chip.radiusZ + 1) * 0.5
      const scale = 0.72 + depth * 0.42
      const opacity = 0.42 + depth * 0.58
      domRef.current.style.transform = `scale(${scale.toFixed(3)}) rotate(${(Math.cos(t) * 10).toFixed(1)}deg)`
      domRef.current.style.opacity = opacity.toFixed(3)
      domRef.current.parentElement.style.zIndex = Math.round(depth * 20)
    }
  })

  return (
    <group ref={groupRef}>
      <Html center zIndexRange={[20, 0]}>
        <a
          ref={domRef}
          href={chip.href}
          target={chip.external ? '_blank' : undefined}
          rel={chip.external ? 'noreferrer' : undefined}
          className="orbit-chip-3d"
          aria-label={chip.label}
          title={chip.label}
          onPointerEnter={() => {
            pausedRef.current = true
          }}
          onPointerLeave={() => {
            pausedRef.current = false
          }}
        >
          <Icon size={20} />
        </a>
      </Html>
    </group>
  )
}

function OrbitingChipsRing() {
  const angleRef = useRef(0.35)
  const pausedRef = useRef(false)

  useFrame((_, delta) => {
    if (!pausedRef.current) {
      angleRef.current += Math.min(delta, 0.05) * 0.42
    }
  })

  return (
    <group>
      {/* Subtle 3D orbital guide rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.25, 0]} scale={[2.45, 1.5, 1]}>
        <torusGeometry args={[1, 0.004, 8, 96]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.14} />
      </mesh>
      {ORBIT_CHIPS.map((chip) => (
        <OrbitingChip key={chip.id} chip={chip} angleRef={angleRef} pausedRef={pausedRef} />
      ))}
    </group>
  )
}

function PedestalAndRoom() {
  const ringRef = useRef()
  useFrame((state) => {
    if (ringRef.current) ringRef.current.rotation.z = state.clock.elapsedTime * 0.12
  })

  return (
    <>
      {/* 3D Perspective Wireframe Room Box (andreysol.in signature) */}
      <group position={[0, 0.2, -1.5]}>
        <mesh>
          <boxGeometry args={[12.5, 6.2, 8.5]} />
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.06} />
        </mesh>
      </group>

      {/* Dark Circular Pedestal Platform under the Portrait */}
      <group position={[0, -1.32, 0]}>
        <mesh>
          <cylinderGeometry args={[3.4, 3.4, 0.22, 96]} />
          <meshStandardMaterial color="#141416" metalness={0.5} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.115, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.35, 3.4, 96]} />
          <meshBasicMaterial color="#52525b" side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={ringRef} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.65, 1.67, 64]} />
          <meshBasicMaterial color="#71717a" side={THREE.DoubleSide} transparent opacity={0.55} />
        </mesh>
      </group>

      <Float speed={1.5} floatIntensity={0.08} rotationIntensity={0}>
        <PortraitPointCloud />
      </Float>

      <OrbitingChipsRing />
    </>
  )
}

export default function ContactScene3D({ onCopyEmail, copied }) {
  return (
    <div className="andrey-contact-wrap">
      <div className="andrey-canvas-box">
        <Canvas dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }} camera={{ position: [0, 0.25, 6.4], fov: 40 }}>
          <ambientLight intensity={0.85} />
          <directionalLight position={[4, 6, 5]} intensity={1.2} />
          <PedestalAndRoom />
        </Canvas>

        {/* Curved-feel Pedestal Email Banner */}
        <button
          type="button"
          className="pedestal-email"
          onClick={onCopyEmail}
          title="Click to copy email"
        >
          <span>{copied ? 'COPIED TO CLIPBOARD' : '1207SHLOKSHAH@GMAIL.COM'}</span>
        </button>
      </div>

      {/* Horizontal Career Timeline Strip along bottom (andreysol.in signature) */}
      <div className="andrey-timeline-bar">
        <a href="#top" className="back-start">Back to start ↑</a>
        <div className="at-track">
          <div className="at-node">
            <small>2025</small>
            <strong>VGU / NIAT</strong>
          </div>
          <div className="at-node">
            <small>2025</small>
            <strong>IIT Madras BS</strong>
          </div>
          <div className="at-node">
            <small>Jun 2026</small>
            <strong>Zenher Tech</strong>
          </div>
          <div className="at-node">
            <small>2026</small>
            <strong>Hackathons</strong>
          </div>
          <div className="at-node active">
            <small>Now</small>
            <strong>Contact</strong>
          </div>
        </div>
      </div>
    </div>
  )
}
