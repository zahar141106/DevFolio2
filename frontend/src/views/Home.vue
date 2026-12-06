<template>
  <div class="home-container">
    <canvas ref="canvasRef" class="three-canvas"></canvas>
    <div class="overlay">
      <section class="hero">
        <p class="eyebrow">GitHub API + portfolio</p>
        <h1>GitHub Portfolio</h1>
        <p class="subtitle">Автоматическое портфолио на основе репозиториев, README, языков и активности проектов.</p>
        <button type="button" class="hero-button" @click="goToStart">Начать</button>
      </section>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import * as THREE from 'three'

const router = useRouter()
const canvasRef = ref(null)
let scene
let camera
let renderer
let particles
let geometry
let material
let ring
let ringOuter
let animationId
let cleanup = null
let mouseX = 0
let mouseY = 0

const goToStart = () => {
  router.push('/login')
}

const initThree = () => {
  const canvas = canvasRef.value
  const width = window.innerWidth
  const height = window.innerHeight

  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x090b12)
  scene.fog = new THREE.FogExp2(0x090b12, 0.0016)

  camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 1000)
  camera.position.set(0, 0, 22)

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const particlesCount = 1200
  const positions = new Float32Array(particlesCount * 3)
  for (let index = 0; index < particlesCount; index += 1) {
    positions[index * 3] = (Math.random() - 0.5) * 190
    positions[index * 3 + 1] = (Math.random() - 0.5) * 96
    positions[index * 3 + 2] = (Math.random() - 0.5) * 90 - 28
  }

  geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  material = new THREE.PointsMaterial({
    color: 0x67e8f9,
    size: 0.14,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending
  })
  particles = new THREE.Points(geometry, material)
  scene.add(particles)

  ring = new THREE.Mesh(
    new THREE.TorusGeometry(4.4, 0.22, 48, 180),
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0e7490,
      roughness: 0.38,
      metalness: 0.72
    })
  )
  scene.add(ring)

  ringOuter = new THREE.Mesh(
    new THREE.TorusGeometry(6.5, 0.12, 48, 180),
    new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x4c1d95,
      roughness: 0.44,
      metalness: 0.64
    })
  )
  scene.add(ringOuter)

  scene.add(new THREE.AmbientLight(0x3b4255, 1.15))
  const keyLight = new THREE.PointLight(0xffffff, 1.1)
  keyLight.position.set(10, 9, 12)
  scene.add(keyLight)

  const handleMouseMove = (event) => {
    mouseX = event.clientX - window.innerWidth / 2
    mouseY = event.clientY - window.innerHeight / 2
  }

  const handleResize = () => {
    const nextWidth = window.innerWidth
    const nextHeight = window.innerHeight
    camera.aspect = nextWidth / nextHeight
    camera.updateProjectionMatrix()
    renderer.setSize(nextWidth, nextHeight)
  }

  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('resize', handleResize)

  let time = 0
  const animate = () => {
    time += 0.006
    ring.rotation.x = time * 0.55
    ring.rotation.y = time * 0.85
    ringOuter.rotation.x = time * 0.25
    ringOuter.rotation.z = time * 0.52
    particles.rotation.y = time * 0.04 + mouseX * 0.00003
    particles.rotation.x = Math.sin(time * 0.35) * 0.08 + mouseY * 0.00003
    renderer.render(scene, camera)
    animationId = requestAnimationFrame(animate)
  }
  animate()

  return () => {
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('resize', handleResize)
    cancelAnimationFrame(animationId)
  }
}

onMounted(() => {
  cleanup = initThree()
})

onBeforeUnmount(() => {
  if (cleanup) cleanup()
  if (renderer) renderer.dispose()
  if (geometry) geometry.dispose()
  if (material) material.dispose()
})
</script>

<style scoped>
.home-container {
  position: relative;
  width: 100%;
  min-height: calc(100vh - 68px);
  overflow: hidden;
  background: #090b12;
}

.three-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.overlay {
  position: relative;
  z-index: 1;
  min-height: calc(100vh - 68px);
  display: flex;
  align-items: center;
  padding: 8vh 20px 14vh;
  background: linear-gradient(90deg, rgba(9, 11, 18, 0.9) 0%, rgba(9, 11, 18, 0.52) 54%, rgba(9, 11, 18, 0.82) 100%);
}

.hero {
  width: min(100%, 760px);
  margin-left: max(20px, calc((100vw - 1180px) / 2));
  text-align: left;
}

.eyebrow {
  margin: 0 0 14px;
  color: #67e8f9;
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

h1 {
  margin: 0;
  color: #f8fafc;
  font-size: clamp(3rem, 9vw, 6.8rem);
  line-height: 0.95;
  letter-spacing: 0;
}

.subtitle {
  max-width: 590px;
  margin: 22px 0 30px;
  color: #cbd5e1;
  font-size: clamp(1rem, 2vw, 1.22rem);
  line-height: 1.55;
}

.hero-button {
  min-height: 46px;
  border: 0;
  border-radius: 8px;
  padding: 0 22px;
  background: linear-gradient(135deg, #22d3ee, #a78bfa);
  color: #020617;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
}

@media (max-width: 720px) {
  .overlay {
    align-items: flex-end;
    padding-bottom: 18vh;
  }

  .hero {
    margin-left: 0;
  }
}
</style>
