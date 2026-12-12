<template>
  <!-- 抽奖页左上角：正在抽取的奖项 + 奖品 -->
  <div v-if="cur && cur.type !== 0 && !allDone && state.screen !== 'enter'" class="prize-now">
    <div class="now-line">
      <span class="now-label">正在抽取</span>
      <span class="now-name">{{ cur.text }}</span>
      <span v-if="roundNamesText" class="now-prize">{{ roundNamesText }}</span>
    </div>
    <div :key="state.introSeq" class="now-items" :class="{ 'now-items-wait': introVisible }">
      <span v-for="(it, i) in roundItems" :key="i" class="now-item">
        <span class="now-avatar" :title="it.title">
          <img v-if="it.img" :src="it.img" :alt="it.title" />
          <span v-else class="now-avatar-text">奖</span>
        </span>
      </span>
    </div>
  </div>

  <!-- 飞行动效期间的压暗背景，让奖品与文字更清楚 -->
  <div v-if="introVisible" class="prize-stage-mask"></div>

  <!-- 抽奖前：屏幕中央展示本轮奖品 -->
  <div
    v-if="introVisible && flyReady"
    :key="state.introSeq"
    class="prize-stage"
    :style="flyStyle"
  >
    <div class="stage-title">即将抽取 {{ cur.text }}</div>
    <div class="stage-items">
      <div v-for="(it, i) in roundItems" :key="i" class="stage-item">
        <span class="stage-img">
          <img v-if="it.img" :src="it.img" :alt="it.title" />
          <span v-else class="stage-fallback">奖</span>
        </span>
        <span class="stage-name">{{ it.title }}</span>
      </div>
    </div>
  </div>

  <!-- 左侧奖项列表：列出全部奖项，当前抽取的做高亮 -->
  <div v-if="cur && cur.type !== 0" class="prize-hero">
    <ul class="prize-menu">
      <li
        v-for="x in groups"
        :key="x.p.type"
        :class="[
          'prize-menu-item',
          { 'pm-active': shineOf(x), 'pm-done': doneOf(x), 'pm-spinning': state.isLotting && shineOf(x) }
        ]"
      >
        <span class="pm-avatar">
          <span
            class="pm-avatar-text"
            :style="shineOf(x) ? { transform: `rotate(${spinAngle}deg)` } : undefined"
            >奖</span
          >
        </span>
        <span class="pm-name">{{ x.p.text }}</span>
        <span class="pm-count">{{ remainOf(x) }}/{{ x.p.count }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup>
/**
 * 左侧奖品栏：按「奖项」分组，组内按「产品」平铺展示。
 * 抽奖单位是奖项（state.prizes），展示单位是产品（items）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { state } from '../lottery/store.js'

/** 当前正在抽取的奖项（可能为 type 0 的特别奖占位项） */
const cur = computed(() => state.prizes[state.currentPrizeIndex] || state.prizes[0])

/** 普通奖项列表（跳过 type 0 特别奖占位） */
const groups = computed(() =>
  state.prizes
    .map((p, i) => ({ p, i }))
    .filter(x => x.p.type !== 0)
)

/** 当前奖项的第一个产品（用于大图展示） */
const currentPrizeItem = computed(() => {
  if (!cur.value || cur.value.type === 0) return null
  const items = cur.value.items
  return items && items.length > 0 ? items[0] : null
})

/** 当前奖项的奖品展开：按 items 顺序，每个产品按 count 重复展开 */
const prizeUnits = computed(() => {
  const p = cur.value
  if (!p || p.type === 0) return []
  const units = []
  ;(p.items || []).forEach(it => {
    const n = Math.max(1, it.count || 1)
    for (let i = 0; i < n; i++) units.push(it)
  })
  return units
})

/** 本轮对应的奖品：数量等于本轮抽取人数 */
const roundItems = computed(() => {
  const units = prizeUnits.value
  if (!units.length) return []
  const per = (cur.value && cur.value.each) || 1
  const drawn = luckyCount(cur.value.type)
  // 已点开始、还没出结果（currentTake > 0）：展示「即将抽」的这一批
  // 已出结果（currentTake 归 0）：展示「刚抽出」的这一批
  const start = state.currentTake > 0 ? drawn : Math.max(0, drawn - per)
  return units.slice(start, start + per)
})

/** 本轮奖品名文字：相同奖品合并成「名称 ×n」 */
const roundNamesText = computed(() => {
  const out = []
  roundItems.value.forEach(it => {
    const last = out[out.length - 1]
    if (last && last.title === it.title) {
      last.n += 1
    } else {
      out.push({ title: it.title, n: 1 })
    }
  })
  return out
    .map(g => (g.n > 1 ? `${g.title} ×${g.n}` : g.title))
    .join(' · ')
})

/** 某个奖项是否已经抽到（有中奖人） */
function wonOf(x) {
  return luckyCount(x.p.type) > 0
}

/** 奖项对应的奖品图片（取第一个配置了图片的产品） */
function avatarOf(x) {
  const items = x.p.items || []
  const hit = items.find(it => it.img)
  return hit ? hit.img : ''
}

/** 单个奖项剩余名额（当前奖项还要扣掉本轮预扣的名额） */
function remainOf(x) {
  const used = luckyCount(x.p.type)
  const take = x.i === state.currentPrizeIndex ? state.currentTake : 0
  return Math.max(0, x.p.count - used - take)
}

/** 是否所有奖项都已经抽完 */
const allDone = computed(() => {
  const list = groups.value
  if (!list.length) return false
  return list.every(x => luckyCount(x.p.type) >= x.p.count)
})

function luckyCount(type) {
  const arr = state.luckyUsers[type]
  return arr ? arr.length : 0
}

/** 是否处于「抽奖前奖品展示」阶段（中央飞行动效） */
const introVisible = computed(
  () =>
    !!(cur.value &&
      cur.value.type !== 0 &&
      state.screen !== 'enter' &&
      !allDone.value &&
      roundItems.value.length &&
      state.introPlaying)
)

/** 「奖」字旋转角度（JS 平滑驱动，速度在常速/抽奖加速之间自然过渡） */
const spinAngle = ref(0)
let spinRaf = 0
let spinLast = 0
let spinSpeed = 60 // 度/秒
const SPIN_IDLE = 60 // 6 秒一圈
const SPIN_FAST = 400 // 抽奖中约 0.9 秒一圈

function spinTick(ts) {
  if (!spinLast) spinLast = ts
  const dt = Math.min(0.05, (ts - spinLast) / 1000)
  spinLast = ts
  const target = state.isLotting ? SPIN_FAST : SPIN_IDLE
  // 加速快一点、减速柔一点，避免忽快忽慢
  const tau = target > spinSpeed ? 0.35 : 0.8
  spinSpeed += (target - spinSpeed) * (1 - Math.exp(-dt / tau))
  spinAngle.value = (spinAngle.value + spinSpeed * dt) % 360
  spinRaf = requestAnimationFrame(spinTick)
}

onMounted(() => {
  spinRaf = requestAnimationFrame(spinTick)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(spinRaf)
})

/** 飞行动效的起止位置（相对屏幕中心），由左侧奖项头像和左上角奖品位置实时计算 */
const flyStyle = ref({})
const flyReady = ref(false)

function measureFly() {
  const src = document.querySelector('.prize-menu-item.pm-active .pm-avatar')
  const dst = document.querySelector('.now-items')
  if (!src || !dst) {
    flyReady.value = true
    return
  }
  const s = src.getBoundingClientRect()
  const t = dst.getBoundingClientRect()
  const ax = window.innerWidth / 2
  const ay = window.innerHeight * 0.48
  flyStyle.value = {
    '--fly-from-x': `${s.left + s.width / 2 - ax}px`,
    '--fly-from-y': `${s.top + s.height / 2 - ay}px`,
    '--fly-to-x': `${t.left + t.width / 2 - ax}px`,
    '--fly-to-y': `${t.top + t.height / 2 - ay}px`
  }
  flyReady.value = true
}

watch(
  introVisible,
  async visible => {
    flyReady.value = false
    if (!visible) return
    await nextTick()
    measureFly()
  },
  { immediate: true }
)

/** 某个奖项已抽完（下标高于当前奖项的均已完成；全部抽完时都视为完成） */
function doneOf(x) {
  return allDone.value || x.i > state.currentPrizeIndex
}

/** 是否为当前正在抽取的奖项（全部抽完后不再高亮） */
function shineOf(x) {
  return !allDone.value && x.i === state.currentPrizeIndex
}

/** 没有图片时用产品名首字作为占位 */
function fallbackOf(it) {
  const t = (it.title || '').trim()
  return t ? Array.from(t)[0] : '奖'
}
</script>
