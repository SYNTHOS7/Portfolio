import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Continuous 3D camera path from Opening (0) -> Contact (1)
const CAM_POINTS = [
  new THREE.Vector3(0, 0.2, 8.8),
  new THREE.Vector3(-2.6, 0.8, -1.5),
  new THREE.Vector3(2.4, -0.4, -12.5),
  new THREE.Vector3(-2.2, 0.6, -23.0),
  new THREE.Vector3(0, 0.1, -33.5),
]

const LOOK_POINTS = [
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(0, 0.2, -9.5),
  new THREE.Vector3(0, -0.1, -19.5),
  new THREE.Vector3(0, 0.1, -29.5),
  new THREE.Vector3(0, 0, -40.0),
]

function MonochromeWorld({ scrollRef }) {
  const smoothScroll = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })
  const knotRef = useRef()
  const slabsRef = useRef()
  const monolithRef = useRef()
  const latticeRef = useRef()
  const ringsRef = useRef()

  const camCurve = useMemo(() => new THREE.CatmullRomCurve3(CAM_POINTS), [])
  const lookCurve = useMemo(() => new THREE.CatmullRomCurve3(LOOK_POINTS), [])
  const tmpCam = useMemo(() => new THREE.Vector3(), [])
  const tmpLook = useMemo(() => new THREE.Vector3(), [])

  // 1,600 crisp monochrome dust/star particles spanning the full 3D tunnel
  const dustGeo = useMemo(() => {
    const count = 1600
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16
      pos[i * 3 + 2] = 10 - Math.random() * 54
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])

  // 23-node monochrome sphere lattice (Capabilities section)
  const latticeData = useMemo(() => {
    const N = 23
    const r = 2.4
    const golden = Math.PI * (3 - Math.sqrt(5))
    const pts = Array.from({ length: N }, (_, i) => {
      const y = 1 - (i / (N - 1)) * 2
      const rad = Math.sqrt(1 - y * y)
      const theta = golden * i
      return new THREE.Vector3(Math.cos(theta) * rad * r, y * r, Math.sin(theta) * rad * r)
    })
    const linePos = []
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        if (pts[i].distanceTo(pts[j]) < 1.8) {
          linePos.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z)
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3))
    return { pts, lineGeo }
  }, [])

  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state, dt) => {
    const cdt = Math.min(dt, 0.05)
    const elapsed = state.clock.elapsedTime
    const k = prefersReduced ? 1 : 1 - Math.exp(-6 * cdt)
    smoothScroll.current += (scrollRef.current - smoothScroll.current) * k
    const t = THREE.MathUtils.clamp(smoothScroll.current, 0, 1)

    camCurve.getPointAt(t, tmpCam)
    lookCurve.getPointAt(t, tmpLook)

    if (!prefersReduced) {
      tmpCam.x += pointer.current.x * 0.45
      tmpCam.y += pointer.current.y * 0.25
    }

    state.camera.position.copy(tmpCam)
    state.camera.lookAt(tmpLook)

    if (!prefersReduced) {
      if (knotRef.current) {
        knotRef.current.rotation.x = elapsed * 0.14
        knotRef.current.rotation.y = elapsed * 0.18 + pointer.current.x * 0.2
      }
      if (slabsRef.current) {
        slabsRef.current.children.forEach((child, i) => {
          child.rotation.y += cdt * (0.08 + i * 0.02)
          child.position.y += Math.sin(elapsed * 0.6 + i) * 0.0012
        })
      }
      if (monolithRef.current) {
        monolithRef.current.rotation.y = elapsed * 0.12
      }
      if (latticeRef.current) {
        latticeRef.current.rotation.y = elapsed * 0.16
        latticeRef.current.rotation.x = Math.sin(elapsed * 0.22) * 0.15
      }
      if (ringsRef.current) {
        ringsRef.current.children.forEach((r, i) => {
          r.rotation.z += cdt * (i % 2 === 0 ? 0.14 : -0.1)
        })
      }
    }
  })

  return (
    <>
      <points geometry={dustGeo}>
        <pointsMaterial color="#e4e4e7" size={0.045} transparent opacity={0.38} sizeAttenuation />
      </points>

      {/* 1. Opening Hero (z = 0): Monumental Monochrome Wireframe Sculpture */}
      <group position={[0, 0, -2.2]} ref={knotRef}>
        <mesh>
          <torusKnotGeometry args={[2.5, 0.68, 160, 28, 2, 3]} />
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.08} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.9, 0.012, 12, 120]} />
          <meshBasicMaterial color="#a1a1aa" transparent opacity={0.22} />
        </mesh>
      </group>

      {/* 2. Work Index (z = -10): Floating Architectural Wireframe Planes */}
      <group ref={slabsRef} position={[0, 0, -10]}>
        {[
          { p: [-3.2, 0.8, 0.4], s: [2.2, 3.0, 0.08] },
          { p: [3.1, -0.5, -1.2], s: [2.6, 2.2, 0.08] },
          { p: [-0.8, 1.4, -3.2], s: [3.0, 1.8, 0.08] },
        ].map((item, idx) => (
          <mesh key={idx} position={item.p} scale={item.s}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color="#d4d4d8" wireframe transparent opacity={0.14} />
          </mesh>
        ))}
      </group>

      {/* 3. About (z = -20): Stacked Architectural Monolith */}
      <group ref={monolithRef} position={[0.4, 0, -20]}>
        <mesh rotation={[0.2, 0.4, 0.1]}>
          <boxGeometry args={[3.2, 4.2, 3.2]} />
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.1} />
        </mesh>
        <mesh rotation={[-0.2, -0.3, 0.15]}>
          <octahedronGeometry args={[1.6, 0]} />
          <meshBasicMaterial color="#a1a1aa" wireframe transparent opacity={0.2} />
        </mesh>
      </group>

      {/* 4. Capabilities (z = -30): 23-Node Monochrome Neural Lattice */}
      <group ref={latticeRef} position={[0, 0.1, -30]}>
        <lineSegments geometry={latticeData.lineGeo}>
          <lineBasicMaterial color="#a1a1aa" transparent opacity={0.22} />
        </lineSegments>
        {latticeData.pts.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshBasicMaterial color="#fafafa" transparent opacity={0.72} />
          </mesh>
        ))}
      </group>

      {/* 5. Contact Horizon (z = -40): Calm Concentric Rings */}
      <group ref={ringsRef} position={[0, 0, -40]}>
        {[2.4, 3.4, 4.6].map((radius, idx) => (
          <mesh key={radius} rotation={[idx * 0.28, idx * 0.2, 0]}>
            <torusGeometry args={[radius, 0.015, 16, 140]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.24 - idx * 0.05} />
          </mesh>
        ))}
      </group>
    </>
  )
}

export default function ScrollWorld3D({ scrollRef }) {
  return (
    <div className="world3d-bg" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.2, 8.8], fov: 44, near: 0.1, far: 90 }}>
        <color attach="background" args={['#050505']} />
        <fog attach="fog" args={['#050505', 10, 38]} />
        <MonochromeWorld scrollRef={scrollRef} />
      </Canvas>
    </div>
  )
}
