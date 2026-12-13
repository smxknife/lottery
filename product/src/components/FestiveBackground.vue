<template>
  <div class="festive">
    <div class="festive-pattern"></div>
    <div class="festive-curtain"></div>
    <canvas ref="canvasEl" class="festive-canvas"></canvas>
    <div class="festive-vignette"></div>
    <div class="festive-base-glow"></div>
  </div>
</template>

<script setup>
/**
 * 春节氛围背景：金粉飘落 + 边缘烟花 + 暗角
 * 纯 canvas + CSS，粒子全部画在球体后面，不影响阅读
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { state } from '../lottery/store.js'

const canvasEl = ref(null)

let ctx = null
let rafId = 0
let running = false
let W = 0
let H = 0
let dpr = 1
let dust = []
let fw = []
let sparks = []
let lastSparkAt = 0
let lastFwAt = 0
let nextFwIn = 3000

const GOLD = ['255,214,140', '255,190,96', '255,236,190', '255,150,70']
const rand = (a, b) => a + Math.random() * (b - a)
const pick = () => GOLD[Math.floor(Math.random() * GOLD.length)]

function resize() {
  const canvas = canvasEl.value
  if (!canvas) return
  dpr = Math.min(2, window.devicePixelRatio || 1)
  W = window.innerWidth
  H = window.innerHeight
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
  canvas.style.width = W + 'px'
  canvas.style.height = H + 'px'
  ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  initDust()
}

function initDust() {
  dust = []
  sparks = []
  const n = Math.min(80, Math.round(W / 26))
  for (let i = 0; i < n; i++) {
    dust.push({
      x: rand(0, W),
      y: rand(0, H),
      r: rand(0.6, 1.8),
      vy: rand(0.12, 0.4),
      sway: rand(0, Math.PI * 2),
      swaySpeed: rand(0.0004, 0.0012),
      alpha: rand(0.12, 0.32),
      color: pick()
    })
  }
}

/** 球体下方缓缓上升的金色粒子 */
function spawnSpark() {
  sparks.push({
    x: W / 2 + rand(-W * 0.28, W * 0.28),
    y: H * rand(0.9, 0.97),
    vx: rand(-0.16, 0.16),
    vy: -rand(0.45, 1.25),
    r: rand(1, 2.6),
    alpha: rand(0.3, 0.75),
    life: 1,
    decay: rand(0.0035, 0.007),
    color: pick()
  })
}

function burst(x, y, count, power) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2
    const speed = rand(0.6, 1) * power
    fw.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - rand(0.4, 1.4),
      life: 1,
      decay: rand(0.004, 0.009),
      r: rand(1.4, 3.2),
      color: pick()
    })
  }
}

function spawnFirework() {
  const left = Math.random() < 0.5
  const x = left ? rand(W * 0.05, W * 0.26) : rand(W * 0.74, W * 0.95)
  const y = rand(H * 0.1, H * 0.42)
  burst(x, y, 70, 4.8)
  if (Math.random() < 0.8) burst(x + rand(-60, 60), y + rand(-40, 40), 42, 3.4)
}

function frame(now) {
  if (!running || !ctx) return
  ctx.clearRect(0, 0, W, H)

  // 金粉
  for (const d of dust) {
    d.y += d.vy
    d.sway += d.swaySpeed * 16
    if (d.y > H + 10) {
      d.y = -10
      d.x = rand(0, W)
    }
    ctx.beginPath()
    ctx.fillStyle = `rgba(${d.color},${d.alpha})`
    ctx.arc(d.x + Math.sin(d.sway) * 12, d.y, d.r, 0, Math.PI * 2)
    ctx.fill()
  }

  // 烟花粒子
  for (let i = fw.length - 1; i >= 0; i--) {
    const p = fw[i]
    p.x += p.vx
    p.y += p.vy
    p.vy += 0.02
    p.vx *= 0.99
    p.life -= p.decay
    if (p.life <= 0) {
      fw.splice(i, 1)
      continue
    }
    ctx.beginPath()
    ctx.fillStyle = `rgba(${p.color},${Math.max(0, p.life)})`
    ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2)
    ctx.fill()
  }

  // 底部上升金粒
  if (now - lastSparkAt > 130) {
    lastSparkAt = now
    if (sparks.length < 90) spawnSpark()
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i]
    p.x += p.vx + Math.sin((p.y + i) * 0.01) * 0.15
    p.y += p.vy
    p.life -= p.decay
    if (p.life <= 0) {
      sparks.splice(i, 1)
      continue
    }
    ctx.beginPath()
    ctx.fillStyle = `rgba(${p.color},${p.alpha * p.life})`
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fill()
  }

  // 定时放烟花
  if (!lastFwAt) lastFwAt = now
  if (now - lastFwAt > nextFwIn) {
    lastFwAt = now
    nextFwIn = rand(2500, 5000)
    spawnFirework()
  }

  rafId = requestAnimationFrame(frame)
}

function start() {
  if (running) return
  running = true
  lastFwAt = 0
  rafId = requestAnimationFrame(frame)
}

function stop() {
  running = false
  cancelAnimationFrame(rafId)
}

function onVisibility() {
  if (document.hidden) stop()
  else start()
}

/** 抽中大奖（特等奖 / 一等奖）时在中间上方放礼花 */
watch(
  () => state.resultVisible,
  visible => {
    if (!visible || !running) return
    const prize = state.prizes[state.currentPrizeIndex]
    if (!prize || prize.type === 0 || prize.type > 2) return
    const cx = W / 2
    const cy = H * 0.3
    burst(cx - W * 0.12, cy, 80, 5)
    burst(cx + W * 0.12, cy, 80, 5)
    burst(cx, cy - H * 0.06, 70, 4.4)
  }
)

onMounted(() => {
  resize()
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', onVisibility)
  start()
})

onBeforeUnmount(() => {
  stop()
  window.removeEventListener('resize', resize)
  document.removeEventListener('visibilitychange', onVisibility)
})
</script>

<style scoped>
.festive {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}

.festive-pattern {
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(
    45deg,
    rgba(255, 210, 160, 0.03) 0 2px,
    transparent 2px 16px
  );
}

/* 红幕舞台底纹：褶皱 + 光束（底部渐隐，留给底部灯光） */
.festive-curtain {
  position: absolute;
  inset: 0;
  background:
    conic-gradient(
      from 224deg at 50% 102%,
      transparent 0deg,
      rgba(255, 205, 160, 0.1) 5deg,
      transparent 12deg,
      rgba(255, 205, 160, 0.07) 20deg,
      transparent 28deg,
      rgba(255, 205, 160, 0.09) 36deg,
      transparent 46deg,
      rgba(255, 205, 160, 0.06) 56deg,
      transparent 66deg
    ),
    repeating-linear-gradient(
      100deg,
      rgba(255, 255, 255, 0.08) 0%,
      rgba(255, 255, 255, 0) 2.4%,
      rgba(70, 0, 0, 0.18) 5%,
      rgba(255, 255, 255, 0.04) 7.6%,
      rgba(255, 255, 255, 0.08) 10%,
      rgba(255, 255, 255, 0) 12.4%,
      rgba(50, 0, 0, 0.14) 15%,
      rgba(255, 255, 255, 0.05) 17.6%,
      rgba(255, 255, 255, 0.08) 20%
    ),
    repeating-linear-gradient(
      78deg,
      rgba(255, 255, 255, 0.04) 0%,
      rgba(0, 0, 0, 0) 6%,
      rgba(80, 0, 0, 0.07) 12%,
      rgba(255, 255, 255, 0.02) 18%,
      rgba(255, 255, 255, 0.04) 24%
    );
  -webkit-mask-image: linear-gradient(
    to bottom,
    #000 0%,
    #000 56%,
    transparent 92%
  );
  mask-image: linear-gradient(to bottom, #000 0%, #000 56%, transparent 92%);
}

.festive-canvas {
  position: absolute;
  inset: 0;
  display: block;
}

.festive-base-glow {
  position: absolute;
  /* 3D 场景挂在 #container 里，容器有 15vh 左边距，所以球心比屏幕中心右移 15vh */
  left: calc(50% + 15vh);
  bottom: 0;
  width: 64vw;
  height: 28vh;
  transform: translateX(-50%);
  background:
    linear-gradient(
      to top,
      rgba(255, 170, 100, 0.3) 0%,
      rgba(255, 140, 80, 0.12) 10%,
      transparent 22%
    ),
    radial-gradient(
      ellipse 46% 42% at 50% 52%,
      rgba(255, 250, 224, 0.98) 0%,
      rgba(255, 220, 145, 0.8) 24%,
      rgba(255, 165, 80, 0.38) 50%,
      transparent 78%
    ),
    radial-gradient(
      ellipse 78% 80% at 50% 56%,
      rgba(255, 165, 85, 0.34) 0%,
      transparent 72%
    );
  filter: blur(12px);
  animation: baseGlowPulse 4.2s ease-in-out infinite;
}

@keyframes baseGlowPulse {
  0%,
  100% {
    opacity: 0.75;
  }
  50% {
    opacity: 1;
  }
}

.festive-vignette {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      ellipse 72% 52% at 50% 0%,
      rgba(32, 0, 0, 0.5) 0%,
      transparent 72%
    ),
    linear-gradient(
      to right,
      rgba(32, 0, 0, 0.42) 0%,
      transparent 20%,
      transparent 80%,
      rgba(32, 0, 0, 0.42) 100%
    );
}


</style>
