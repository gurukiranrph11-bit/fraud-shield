import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const STATE_THEMES = {
  idle: {
    primary: 0x00e5ff,
    accent: 0x7df3ff,
    ringSecondary: 0x8b5cf6,
    ringTertiary: 0x0088cc,
    emissive: 0x006688,
    emissiveIntensity: 1.25,
    bloomOpacity: 0.72,
    spinSpeed: 0.48,
    ringSpeed: 0.65,
    pulseSpeed: 2.1,
    pulseAmp: 0.04,
  },
  scanning: {
    primary: 0x00e5ff,
    accent: 0x8b5cf6,
    ringSecondary: 0x8b5cf6,
    ringTertiary: 0x00e5ff,
    emissive: 0x00a8cc,
    emissiveIntensity: 2.1,
    bloomOpacity: 0.95,
    spinSpeed: 2.6,
    ringSpeed: 3.4,
    pulseSpeed: 9.2,
    pulseAmp: 0.11,
  },
  safe: {
    primary: 0x00ff9d,
    accent: 0x8cffd1,
    ringSecondary: 0x00f5ff,
    ringTertiary: 0x00c97a,
    emissive: 0x008a54,
    emissiveIntensity: 1.65,
    bloomOpacity: 0.85,
    spinSpeed: 0.52,
    ringSpeed: 0.72,
    pulseSpeed: 2.3,
    pulseAmp: 0.045,
  },
  verify: {
    primary: 0xffb800,
    accent: 0xffe07d,
    ringSecondary: 0xff2e93,
    ringTertiary: 0xe69500,
    emissive: 0x996600,
    emissiveIntensity: 1.7,
    bloomOpacity: 0.86,
    spinSpeed: 0.95,
    ringSpeed: 1.4,
    pulseSpeed: 4.4,
    pulseAmp: 0.06,
  },
  high_risk: {
    primary: 0xff2a5f,
    accent: 0xff7aa0,
    ringSecondary: 0xff2e93,
    ringTertiary: 0xffb800,
    emissive: 0xb3002d,
    emissiveIntensity: 2.3,
    bloomOpacity: 1.0,
    spinSpeed: 1.65,
    ringSpeed: 2.7,
    pulseSpeed: 10.5,
    pulseAmp: 0.125,
  },
}

const GLOW_CLASSES = {
  idle: 'bg-[#00F5FF]/25',
  scanning: 'bg-[#00F5FF]/40 animate-pulse',
  safe: 'bg-[#00FF9D]/30',
  verify: 'bg-[#FFB800]/30',
  high_risk: 'bg-[#FF2A5F]/40 animate-pulse',
}

function checkWebGLSupport() {
  if (typeof document === 'undefined') return true
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function createShieldGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(0, 1.08)
  shape.lineTo(0.84, 0.72)
  shape.quadraticCurveTo(0.88, -0.18, 0, -1.08)
  shape.quadraticCurveTo(-0.88, -0.18, -0.84, 0.72)
  shape.closePath()

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.05,
    bevelThickness: 0.05,
  })
  geometry.center()
  return geometry
}

function createRadialGlowTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  )
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
  gradient.addColorStop(0.25, 'rgba(255, 255, 255, 0.55)')
  gradient.addColorStop(0.58, 'rgba(255, 255, 255, 0.16)')
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function createParticleField(count, texture) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const colorCyan = new THREE.Color(0x00f5ff)
  const colorMagenta = new THREE.Color(0xff2e93)
  const colorViolet = new THREE.Color(0x8b5cf6)

  for (let i = 0; i < count; i += 1) {
    const theta = (i / count) * Math.PI * 2 + (i % 7) * 0.31
    const phi = Math.acos(2 * ((i * 0.6180339887) % 1) - 1)
    const radius = 1.65 + (i % 5) * 0.16

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = radius * Math.cos(phi) * 0.85
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)

    const palettePick = i % 3 === 0 ? colorCyan : i % 3 === 1 ? colorMagenta : colorViolet
    colors[i * 3] = palettePick.r
    colors[i * 3 + 1] = palettePick.g
    colors[i * 3 + 2] = palettePick.b
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const material = new THREE.PointsMaterial({
    size: 0.12,
    map: texture,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })

  const points = new THREE.Points(geometry, material)
  return { points, geometry, material }
}

/**
 * Interactive Three.js 3D geometric shield centerpiece with additive neon bloom,
 * glowing orbiting security rings, and cyber-neon particle cloud.
 */
export default function Shield3D({ status = 'idle' }) {
  const mountRef = useRef(null)
  const statusRef = useRef(status)
  const [webglSupported] = useState(checkWebGLSupport)

  useEffect(() => {
    statusRef.current = status
  }, [status])

  useEffect(() => {
    const container = mountRef.current
    if (!container || !webglSupported) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return undefined
    }

    const scene = new THREE.Scene()
    const initialWidth = container.clientWidth || 480
    const initialHeight = container.clientHeight || 280

    const camera = new THREE.PerspectiveCamera(40, initialWidth / initialHeight, 0.1, 100)
    camera.position.set(0, 0.08, 5.1)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(initialWidth, initialHeight)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xf1f5f9, 1.0)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8)
    keyLight.position.set(3, 4, 5)
    scene.add(keyLight)

    const magentaRim = new THREE.DirectionalLight(0xff2e93, 1.65)
    magentaRim.position.set(-4, -2, -3)
    scene.add(magentaRim)

    const coreLight = new THREE.PointLight(0x00f5ff, 3.8, 10)
    coreLight.position.set(0, 0, 1.9)
    scene.add(coreLight)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    const glowTexture = createRadialGlowTexture()

    // Dual additive bloom halos for vivid cyber depth
    const bloomMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0x00f5ff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const bloomSprite = new THREE.Sprite(bloomMat)
    bloomSprite.scale.set(4.1, 4.1, 1)
    bloomSprite.position.z = -0.35
    rootGroup.add(bloomSprite)

    const secondaryBloomMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xff2e93,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const secondaryBloomSprite = new THREE.Sprite(secondaryBloomMat)
    secondaryBloomSprite.scale.set(3.2, 3.2, 1)
    secondaryBloomSprite.position.set(0.35, -0.2, -0.5)
    rootGroup.add(secondaryBloomSprite)

    // Orbiting additive particles
    const particleField = createParticleField(84, glowTexture)
    rootGroup.add(particleField.points)

    // Shield assembly
    const shieldGroup = new THREE.Group()
    rootGroup.add(shieldGroup)

    const shieldGeom = createShieldGeometry()
    const shieldMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1224,
      emissive: 0x0088aa,
      emissiveIntensity: 1.25,
      metalness: 0.75,
      roughness: 0.16,
      transparent: true,
      opacity: 0.94,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    })
    const shieldMesh = new THREE.Mesh(shieldGeom, shieldMat)
    shieldGroup.add(shieldMesh)

    const shieldEdges = new THREE.EdgesGeometry(shieldGeom, 16)
    const edgesMat = new THREE.LineBasicMaterial({
      color: 0x80fbff,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
    })
    const shieldWire = new THREE.LineSegments(shieldEdges, edgesMat)
    shieldWire.scale.setScalar(1.01)
    shieldGroup.add(shieldWire)

    // Inner faceted energy core + additive cage
    const coreGeom = new THREE.OctahedronGeometry(0.38, 0)
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x00f5ff,
      emissive: 0x00f5ff,
      emissiveIntensity: 2.0,
      metalness: 0.18,
      roughness: 0.08,
    })
    const coreMesh = new THREE.Mesh(coreGeom, coreMat)
    coreMesh.position.z = 0.25
    shieldGroup.add(coreMesh)

    const coreCageGeom = new THREE.IcosahedronGeometry(0.56, 0)
    const coreCageMat = new THREE.MeshBasicMaterial({
      color: 0x80fbff,
      wireframe: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    })
    const coreCage = new THREE.Mesh(coreCageGeom, coreCageMat)
    coreCage.position.z = 0.25
    shieldGroup.add(coreCage)

    // Orbiting additive security rings + glowing nodes
    const ringConfigs = [
      { radius: 1.48, tube: 0.022, tiltX: 1.15, tiltY: 0.35, speedMult: 1.0 },
      { radius: 1.74, tube: 0.017, tiltX: -0.95, tiltY: 0.85, speedMult: -0.84 },
      { radius: 1.98, tube: 0.014, tiltX: 0.45, tiltY: -1.1, speedMult: 0.62 },
    ]

    const rings = ringConfigs.map((cfg, index) => {
      const pivot = new THREE.Group()
      pivot.rotation.x = cfg.tiltX
      pivot.rotation.y = cfg.tiltY

      const torusGeom = new THREE.TorusGeometry(cfg.radius, cfg.tube, 14, 108)
      const torusMat = new THREE.MeshBasicMaterial({
        color: index === 0 ? 0x00f5ff : index === 1 ? 0xff2e93 : 0x8b5cf6,
        transparent: true,
        opacity: index === 0 ? 0.95 : 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const torusMesh = new THREE.Mesh(torusGeom, torusMat)
      pivot.add(torusMesh)

      const nodeGeom = new THREE.SphereGeometry(0.068, 12, 12)
      const nodeMat = new THREE.MeshBasicMaterial({
        color: 0x80fbff,
        blending: THREE.AdditiveBlending,
      })
      const nodeA = new THREE.Mesh(nodeGeom, nodeMat)
      nodeA.position.set(cfg.radius, 0, 0)
      pivot.add(nodeA)

      const nodeB = new THREE.Mesh(nodeGeom, nodeMat)
      nodeB.position.set(-cfg.radius, 0, 0)
      pivot.add(nodeB)

      rootGroup.add(pivot)
      return { pivot, torusGeom, torusMat, nodeGeom, nodeMat, speedMult: cfg.speedMult, index }
    })

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const handlePointerMove = (event) => {
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      pointer.targetX = THREE.MathUtils.clamp(nx, -1, 1) * 0.42
      pointer.targetY = THREE.MathUtils.clamp(ny, -1, 1) * 0.25
    }
    const handlePointerLeave = () => {
      pointer.targetX = 0
      pointer.targetY = 0
    }

    container.addEventListener('pointermove', handlePointerMove)
    container.addEventListener('pointerleave', handlePointerLeave)

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 0 && height > 0) {
          camera.aspect = width / height
          camera.updateProjectionMatrix()
          renderer.setSize(width, height)
        }
      }
    })
    resizeObserver.observe(container)

    const currentPrimary = new THREE.Color(STATE_THEMES.idle.primary)
    const currentAccent = new THREE.Color(STATE_THEMES.idle.accent)
    const currentRingSecondary = new THREE.Color(STATE_THEMES.idle.ringSecondary)
    const currentRingTertiary = new THREE.Color(STATE_THEMES.idle.ringTertiary)
    const currentEmissive = new THREE.Color(STATE_THEMES.idle.emissive)

    const targetPrimary = new THREE.Color()
    const targetAccent = new THREE.Color()
    const targetRingSecondary = new THREE.Color()
    const targetRingTertiary = new THREE.Color()
    const targetEmissive = new THREE.Color()

    let currentSpinSpeed = STATE_THEMES.idle.spinSpeed
    let currentRingSpeed = STATE_THEMES.idle.ringSpeed
    let currentPulseSpeed = STATE_THEMES.idle.pulseSpeed
    let currentPulseAmp = STATE_THEMES.idle.pulseAmp
    let currentEmissiveIntensity = STATE_THEMES.idle.emissiveIntensity
    let currentBloomOpacity = STATE_THEMES.idle.bloomOpacity

    const clock = new THREE.Clock()
    let frameId = 0

    const animate = () => {
      frameId = requestAnimationFrame(animate)
      const delta = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime

      const theme = STATE_THEMES[statusRef.current] || STATE_THEMES.idle
      const colorLerp = Math.min(1, delta * 14)
      const motionLerp = Math.min(1, delta * 9)

      targetPrimary.setHex(theme.primary)
      targetAccent.setHex(theme.accent)
      targetRingSecondary.setHex(theme.ringSecondary)
      targetRingTertiary.setHex(theme.ringTertiary)
      targetEmissive.setHex(theme.emissive)

      currentPrimary.lerp(targetPrimary, colorLerp)
      currentAccent.lerp(targetAccent, colorLerp)
      currentRingSecondary.lerp(targetRingSecondary, colorLerp)
      currentRingTertiary.lerp(targetRingTertiary, colorLerp)
      currentEmissive.lerp(targetEmissive, colorLerp)

      currentSpinSpeed = THREE.MathUtils.lerp(currentSpinSpeed, theme.spinSpeed, motionLerp)
      currentRingSpeed = THREE.MathUtils.lerp(currentRingSpeed, theme.ringSpeed, motionLerp)
      currentPulseSpeed = THREE.MathUtils.lerp(currentPulseSpeed, theme.pulseSpeed, motionLerp)
      currentPulseAmp = THREE.MathUtils.lerp(currentPulseAmp, theme.pulseAmp, motionLerp)
      currentEmissiveIntensity = THREE.MathUtils.lerp(
        currentEmissiveIntensity,
        theme.emissiveIntensity,
        colorLerp,
      )
      currentBloomOpacity = THREE.MathUtils.lerp(
        currentBloomOpacity,
        theme.bloomOpacity,
        colorLerp,
      )

      const pulse = 0.5 + 0.5 * Math.sin(elapsed * currentPulseSpeed)

      shieldMat.emissive.copy(currentEmissive)
      shieldMat.emissiveIntensity = currentEmissiveIntensity + pulse * 0.75
      edgesMat.color.copy(currentAccent)

      coreMat.color.copy(currentPrimary)
      coreMat.emissive.copy(currentPrimary)
      coreMat.emissiveIntensity = 1.55 + pulse * 1.4
      coreCageMat.color.copy(currentAccent)

      coreLight.color.copy(currentPrimary)
      coreLight.intensity = 3.1 + pulse * 2.4

      bloomMat.color.copy(currentPrimary)
      bloomMat.opacity = currentBloomOpacity + pulse * 0.2
      const bloomScale = 3.85 + pulse * 0.65
      bloomSprite.scale.set(bloomScale, bloomScale, 1)

      secondaryBloomMat.color.copy(currentRingSecondary)
      secondaryBloomMat.opacity = 0.28 + pulse * 0.16

      shieldGroup.rotation.y = Math.sin(elapsed * currentSpinSpeed) * 0.38
      shieldGroup.position.y = Math.sin(elapsed * 1.7) * 0.055
      shieldGroup.scale.setScalar(1 + (pulse - 0.5) * currentPulseAmp)

      coreMesh.rotation.y += delta * (currentSpinSpeed * 2.0)
      coreMesh.rotation.x += delta * (currentSpinSpeed * 0.85)
      coreCage.rotation.y -= delta * (currentSpinSpeed * 1.4)

      particleField.points.rotation.y += delta * currentRingSpeed * 0.42
      particleField.points.rotation.x = Math.sin(elapsed * 0.45) * 0.18
      particleField.material.opacity = 0.72 + pulse * 0.26

      rings.forEach((ring) => {
        ring.pivot.rotation.z += delta * currentRingSpeed * ring.speedMult
        ring.torusMat.color.copy(
          ring.index === 0
            ? currentPrimary
            : ring.index === 1
              ? currentRingSecondary
              : currentRingTertiary,
        )
        ring.nodeMat.color.copy(ring.index === 1 ? currentRingSecondary : currentAccent)
      })

      pointer.x = THREE.MathUtils.lerp(pointer.x, pointer.targetX, Math.min(1, delta * 7.5))
      pointer.y = THREE.MathUtils.lerp(pointer.y, pointer.targetY, Math.min(1, delta * 7.5))
      rootGroup.rotation.y = pointer.x
      rootGroup.rotation.x = pointer.y

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)

      glowTexture?.dispose()
      bloomMat.dispose()
      secondaryBloomMat.dispose()
      particleField.geometry.dispose()
      particleField.material.dispose()
      shieldGeom.dispose()
      shieldMat.dispose()
      shieldEdges.dispose()
      edgesMat.dispose()
      coreGeom.dispose()
      coreMat.dispose()
      coreCageGeom.dispose()
      coreCageMat.dispose()

      rings.forEach((ring) => {
        ring.torusGeom.dispose()
        ring.torusMat.dispose()
        ring.nodeGeom.dispose()
        ring.nodeMat.dispose()
      })

      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [webglSupported])

  const glowClass = GLOW_CLASSES[status] || GLOW_CLASSES.idle

  return (
    <div className="relative h-64 w-full select-none overflow-hidden rounded-xl">
      <div
        className={`pointer-events-none absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-200 ${glowClass}`}
      />
      {!webglSupported ? (
        <div className="flex h-full items-center justify-center font-mono text-xs text-slate-300">
          3D WebGL viewport unavailable in this environment
        </div>
      ) : (
        <div
          ref={mountRef}
          aria-label="Interactive 3D Fraud Shield core visualization"
          className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
        />
      )}
    </div>
  )
}
