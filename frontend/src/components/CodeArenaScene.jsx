
import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import * as THREE from 'three'

// Cache shared Saturn assets so Login and Register can reuse them.
let cachedSaturnAssets = null

function createSaturnTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 768

  const ctx = canvas.getContext('2d')

  const bands = [
    ['#a18b6c', 0.10],
    ['#d5c3a1', 0.12],
    ['#8c775c', 0.08],
    ['#e0cfad', 0.13],
    ['#b09a78', 0.09],
    ['#e6d5b3', 0.12],
    ['#8a7559', 0.08],
    ['#cbb995', 0.12],
    ['#e2d0ad', 0.08],
    ['#9d896b', 0.08],
  ]

  let y = 0

  bands.forEach(([color, height]) => {
    const bandHeight = height * canvas.height
    const gradient = ctx.createLinearGradient(
      0, y, 0, y + bandHeight
    )

    gradient.addColorStop(0, color)
    gradient.addColorStop(0.5, color)
    gradient.addColorStop(1, '#76664f')

    ctx.fillStyle = gradient
    ctx.fillRect(0, y, canvas.width, bandHeight)

    y += bandHeight
  })

  // Atmospheric cloud streaks
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * canvas.width
    const py = Math.random() * canvas.height
    const width = 10 + Math.random() * 100
    const height = 1 + Math.random() * 5

    ctx.fillStyle = Math.random() > 0.5
      ? 'rgba(255,242,216,0.08)'
      : 'rgba(48,37,25,0.09)'

    ctx.fillRect(x, py, width, height)
  }

  // Atmospheric turbulence
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * canvas.width
    const py = Math.random() * canvas.height

    const gradient = ctx.createRadialGradient(
      x, py, 2, x, py, 35 + Math.random() * 45
    )

    gradient.addColorStop(0, 'rgba(255,245,221,0.12)')
    gradient.addColorStop(1, 'rgba(255,245,221,0)')

    ctx.fillStyle = gradient
    ctx.fillRect(x - 80, py - 80, 160, 160)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  return texture
}

function createSaturnRing() {
  const innerRadius = 1.42
  const outerRadius = 2.55
  const radialSegments = 120
  const angularSegments = 240

  const vertices = []
  const uvs = []
  const indices = []

  for (let r = 0; r <= radialSegments; r++) {
    const radius = THREE.MathUtils.lerp(
      innerRadius,
      outerRadius,
      r / radialSegments
    )

    for (let a = 0; a <= angularSegments; a++) {
      const angle = (a / angularSegments) * Math.PI * 2

      vertices.push(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        0
      )

      uvs.push(r / radialSegments, a / angularSegments)
    }
  }

  for (let r = 0; r < radialSegments; r++) {
    for (let a = 0; a < angularSegments; a++) {
      const current = r * (angularSegments + 1) + a
      const next = current + angularSegments + 1

      indices.push(
        current, next, current + 1,
        next, next + 1, current + 1
      )
    }
  }

  const geometry = new THREE.BufferGeometry()

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(vertices, 3)
  )

  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(uvs, 2)
  )

  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  return geometry
}

function createRingTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 96

  const ctx = canvas.getContext('2d')

  const gradient = ctx.createLinearGradient(
    0, 0, canvas.width, 0
  )

  gradient.addColorStop(0, 'rgba(143,119,83,0.1)')
  gradient.addColorStop(0.08, 'rgba(191,167,126,0.8)')
  gradient.addColorStop(0.18, 'rgba(224,210,180,0.95)')
  gradient.addColorStop(0.28, 'rgba(151,128,96,0.7)')
  gradient.addColorStop(0.38, 'rgba(226,212,184,0.95)')
  gradient.addColorStop(0.47, 'rgba(95,79,59,0.15)')
  gradient.addColorStop(0.51, 'rgba(92,77,58,0.05)')
  gradient.addColorStop(0.56, 'rgba(210,194,163,0.85)')
  gradient.addColorStop(0.7, 'rgba(173,149,112,0.8)')
  gradient.addColorStop(0.82, 'rgba(224,208,176,0.9)')
  gradient.addColorStop(1, 'rgba(126,106,77,0.15)')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Ring divisions and dust
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * canvas.width
    const alpha = 0.08 + Math.random() * 0.25

    ctx.fillStyle = `rgba(255,245,222,${alpha})`
    ctx.fillRect(x, 0, 1 + Math.random() * 2, canvas.height)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  return texture
}

function getSaturnAssets() {
  if (!cachedSaturnAssets) {
    cachedSaturnAssets = {
      planetTexture: createSaturnTexture(),
      ringTexture: createRingTexture(),
      ringGeometry: createSaturnRing(),
    }
  }

  return cachedSaturnAssets
}

function Saturn() {
  const group = useRef()
  const planet = useRef()

  const drag = useRef({
    active: false,
    x: 0,
    y: 0,
  })

  const velocity = useRef({ x: 0, y: 0 })

  const assets = useMemo(() => getSaturnAssets(), [])

  useFrame((state, delta) => {
    if (!group.current) return

    if (!drag.current.active) {
      group.current.rotation.x += velocity.current.x
      group.current.rotation.y += velocity.current.y

      velocity.current.x *= Math.pow(0.92, delta * 60)
      velocity.current.y *= Math.pow(0.92, delta * 60)

      group.current.rotation.y += delta * 0.025
    }

    if (planet.current) {
      planet.current.rotation.y += delta * 0.055
    }
  })

  const handlePointerDown = (event) => {
    event.stopPropagation()

    drag.current.active = true
    drag.current.x = event.clientX
    drag.current.y = event.clientY

    velocity.current.x = 0
    velocity.current.y = 0

    event.target.setPointerCapture(event.pointerId)
    document.body.style.cursor = 'grabbing'
  }

  const handlePointerMove = (event) => {
    if (!drag.current.active || !group.current) return

    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y

    drag.current.x = event.clientX
    drag.current.y = event.clientY

    const sensitivity = 0.008

    group.current.rotation.y += dx * sensitivity
    group.current.rotation.x += dy * sensitivity

    velocity.current.y = dx * sensitivity * 0.15
    velocity.current.x = dy * sensitivity * 0.15
  }

  const handlePointerUp = (event) => {
    drag.current.active = false

    if (event.target.hasPointerCapture(event.pointerId)) {
      event.target.releasePointerCapture(event.pointerId)
    }

    document.body.style.cursor = ''
  }

  return (
    <group
      ref={group}
      rotation={[0.18, 0, -0.15]}
      scale={1.05}
    >
      {/* Invisible interaction surface */}
      <mesh
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <sphereGeometry args={[2.85, 24, 24]} />
        <meshBasicMaterial
          transparent
          opacity={0}
          colorWrite={false}
          depthWrite={false}
        />
      </mesh>

      {/* Saturn */}
      <mesh ref={planet} rotation={[0.1, 0, 0.08]}>
        <sphereGeometry args={[1.12, 112, 112]} />

        <meshStandardMaterial
          map={assets.planetTexture}
          roughness={0.96}
          metalness={0}
        />
      </mesh>

      {/* Rings */}
      <mesh
        geometry={assets.ringGeometry}
        rotation={[Math.PI / 2.45, 0, -0.12]}
      >
        <meshStandardMaterial
          map={assets.ringTexture}
          side={THREE.DoubleSide}
          transparent
          opacity={0.94}
          roughness={0.92}
          metalness={0}
          depthWrite={false}
        />
      </mesh>

      {/* Atmospheric edge */}
      <mesh scale={1.025}>
        <sphereGeometry args={[1.12, 64, 64]} />

        <meshBasicMaterial
          color="#e8cda2"
          transparent
          opacity={0.055}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

export default function CodeArenaScene() {
  return (
    <div className="codearena-torus-scene">
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 38 }}
        dpr={[1, 1.25]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
      >
        <ambientLight intensity={0.42} />

        <directionalLight
          position={[-4, 4, 5]}
          intensity={3.8}
          color="#fff0d4"
        />

        <directionalLight
          position={[4, -2, -4]}
          intensity={1.4}
          color="#a8c5d8"
        />

        <pointLight
          position={[-3, 1, 2]}
          intensity={14}
          color="#e6cda6"
          distance={9}
        />

        <pointLight
          position={[2, 3, -3]}
          intensity={12}
          color="#d2dced"
          distance={10}
        />

        <Stars
          radius={80}
          depth={55}
          count={1100}
          factor={2.2}
          saturation={0.2}
          fade
          speed={0.25}
        />

        <Saturn />
      </Canvas>

      <style>{`
        .codearena-torus-scene {
          position: relative;
          width: 100%;
          height: 450px;
          overflow: visible;
          background: transparent !important;
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          cursor: grab;
          touch-action: pan-y;
        }

        .codearena-torus-scene canvas {
          display: block;
          background: transparent !important;
          outline: none;
        }

        @media (max-width: 600px) {
          .codearena-torus-scene {
            height: 320px;
          }
        }
      `}</style>
    </div>
  )
}
