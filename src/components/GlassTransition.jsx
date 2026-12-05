import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const SHATTER_DURATION_MS = 600
const GRID_COLS = 6
const GRID_ROWS = 4 // 6 * 4 * 2 = 48 triangular glass shards

function buildTriangleShard(v0, v1, v2) {
  const cx = (v0[0] + v1[0] + v2[0]) / 3
  const cy = (v0[1] + v1[1] + v2[1]) / 3

  const localPositions = new Float32Array([
    v0[0] - cx, v0[1] - cy, 0,
    v1[0] - cx, v1[1] - cy, 0,
    v2[0] - cx, v2[1] - cy, 0,
  ])

  const faceGeom = new THREE.BufferGeometry()
  faceGeom.setAttribute('position', new THREE.BufferAttribute(localPositions, 3))

  const faceMat = new THREE.MeshBasicMaterial({
    color: 0x061229,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
    depthWrite: false,
  })

  const edgeGeom = new THREE.BufferGeometry()
  edgeGeom.setAttribute('position', new THREE.BufferAttribute(localPositions.slice(), 3))

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })

  const group = new THREE.Group()
  group.position.set(cx, cy, 0)
  group.add(new THREE.Mesh(faceGeom, faceMat))
  group.add(new THREE.LineLoop(edgeGeom, edgeMat))

  return { group, cx, cy, faceGeom, faceMat, edgeGeom, edgeMat }
}

/**
 * 3D Glass Shatter overlay powered by Three.js.
 * Renders 48 dark-tinted (#061229) triangular shards with glowing electric-cyan (#00E5FF) edges
 * radiating from click coordinates for ~600ms, then unmounts cleanly.
 */
export default function GlassTransition({ shatter, onComplete }) {
  const mountRef = useRef(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (!shatter) return undefined
    const container = mountRef.current
    if (!container) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      const fallbackTimer = setTimeout(() => onCompleteRef.current?.(shatter.id), 50)
      return () => clearTimeout(fallbackTimer)
    }

    const width = window.innerWidth || 1280
    const height = window.innerHeight || 720

    const scene = new THREE.Scene()
    const fov = 45
    const cameraZ = 10
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 100)
    camera.position.set(0, 0, cameraZ)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.className = 'h-full w-full block pointer-events-none'
    container.appendChild(renderer.domElement)

    // Compute world bounds at z = 0 matching the full viewport
    const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * cameraZ
    const viewWidth = viewHeight * (width / height)
    const halfW = viewWidth / 2
    const halfH = viewHeight / 2

    // Map click coordinates (or screen center) to world coordinates
    const clickPxX = typeof shatter.x === 'number' ? shatter.x : width / 2
    const clickPxY = typeof shatter.y === 'number' ? shatter.y : height / 2
    const originX = (clickPxX / width - 0.5) * viewWidth
    const originY = (0.5 - clickPxY / height) * viewHeight

    // Build jittered grid vertices spanning slightly past viewport edges
    const grid = []
    const cellW = viewWidth / GRID_COLS
    const cellH = viewHeight / GRID_ROWS

    // Deterministic pseudo-random helper per cell index so layout is crisp & jagged
    const jitter = (seed) => {
      const s = Math.sin(seed * 127.1 + shatter.id * 31.7) * 43758.5453
      return s - Math.floor(s) - 0.5
    }

    for (let r = 0; r <= GRID_ROWS; r += 1) {
      const row = []
      for (let c = 0; c <= GRID_COLS; c += 1) {
        const isBorderC = c === 0 || c === GRID_COLS
        const isBorderR = r === 0 || r === GRID_ROWS
        const baseX = -halfW + c * cellW
        const baseY = -halfH + r * cellH
        const jx = isBorderC ? 0 : jitter(r * 13 + c * 7) * cellW * 0.42
        const jy = isBorderR ? 0 : jitter(r * 29 + c * 19) * cellH * 0.42
        row.push([baseX + jx, baseY + jy])
      }
      grid.push(row)
    }

    const shards = []
    for (let r = 0; r < GRID_ROWS; r += 1) {
      for (let c = 0; c < GRID_COLS; c += 1) {
        const tl = grid[r][c]
        const tr = grid[r][c + 1]
        const bl = grid[r + 1][c]
        const br = grid[r + 1][c + 1]

        const flipDiag = (r + c) % 2 === 0
        const pair = flipDiag
          ? [
              [tl, tr, br],
              [tl, br, bl],
            ]
          : [
              [tl, tr, bl],
              [tr, br, bl],
            ]

        pair.forEach(([a, b, d], idx) => {
          const shard = buildTriangleShard(a, b, d)
          const dx = shard.cx - originX
          const dy = shard.cy - originY
          const dist = Math.hypot(dx, dy)
          const invDist = dist > 0.001 ? 1 / dist : 1

          const n1 = jitter(r * 17 + c * 11 + idx * 5)
          const n2 = jitter(r * 23 + c * 31 + idx * 9)
          const n3 = jitter(r * 41 + c * 47 + idx * 13)

          const radialPush = 5.5 + Math.max(0, 1 - dist / Math.max(viewWidth, 1)) * 7.5
          shard.vx = dx * invDist * radialPush + n1 * 2.2
          shard.vy = dy * invDist * radialPush + 1.4 + n2 * 1.8
          shard.vz = 2.6 + Math.abs(n3) * 5.2
          shard.rxSpeed = n1 * 7.5
          shard.rySpeed = n2 * 8.5
          shard.rzSpeed = n3 * 6.5
          shard.delay = Math.min(0.11, dist * 0.012)

          scene.add(shard.group)
          shards.push(shard)
        })
      }
    }

    const startTime = performance.now()
    let prevTime = startTime
    let frameId = 0
    let finished = false

    const animate = (now) => {
      const elapsedMs = now - startTime
      const elapsedSec = elapsedMs / 1000
      const dt = Math.min((now - prevTime) / 1000, 0.05)
      prevTime = now

      const progress = Math.min(1, elapsedMs / SHATTER_DURATION_MS)
      const gravity = 14.5

      shards.forEach((shard) => {
        if (elapsedSec < shard.delay) return

        shard.vy -= gravity * dt
        shard.group.position.x += shard.vx * dt
        shard.group.position.y += shard.vy * dt
        shard.group.position.z += shard.vz * dt

        shard.group.rotation.x += shard.rxSpeed * dt
        shard.group.rotation.y += shard.rySpeed * dt
        shard.group.rotation.z += shard.rzSpeed * dt

        const fade = Math.max(0, 1 - Math.pow(progress, 1.35))
        shard.faceMat.opacity = 0.75 * fade
        shard.edgeMat.opacity = 0.95 * fade
      })

      renderer.render(scene, camera)

      if (progress < 1) {
        frameId = requestAnimationFrame(animate)
      } else if (!finished) {
        finished = true
        onCompleteRef.current?.(shatter.id)
      }
    }

    frameId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frameId)
      shards.forEach((shard) => {
        shard.faceGeom.dispose()
        shard.faceMat.dispose()
        shard.edgeGeom.dispose()
        shard.edgeMat.dispose()
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [shatter])

  if (!shatter) return null

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  )
}
