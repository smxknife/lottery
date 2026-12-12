<template>
  <div id="menu">
    <button
      v-show="state.screen === 'enter'"
      class="enter-btn"
      @click="onAction('enter')"
    >
      进入抽奖
    </button>

    <div v-show="state.screen !== 'enter'">
      <button id="lottery" :disabled="!canLottery" @click="onAction('lottery')">
        {{ state.spinning ? '结束抽奖' : '开始抽奖' }}
      </button>
      <button :disabled="busy" @click="onAction('reLottery')">重新抽奖</button>
      <div class="fixed-bar">
        <button class="fixed-btn" :disabled="busy" @click="onAction('save')">
          导出抽奖结果
        </button>
        <button class="fixed-btn" :disabled="busy" @click="onAction('reset')">
          重置
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * 底部抽奖控制面板（对应原 #menu 事件委托）
 */
import { computed } from 'vue'
import { state, pushQipao } from '../lottery/store.js'
import { engine } from '../lottery/engine.js'

/** 过渡中：开场动效 / 出结果动画，此时不允许操作 */
const busy = computed(() => state.isLotting || state.introPlaying)
/** 抽奖按钮可用：可开始（空闲）或可结束（旋转中） */
const canLottery = computed(() => state.spinning || !busy.value)

function onAction(action) {
  // 过渡动画期间忽略点击，避免连点打断流程
  if (busy.value && action !== 'lottery') {
    pushQipao('正在抽奖，抽慢一点点～～')
    return
  }
  if (action === 'lottery' && !canLottery.value) {
    return
  }
  switch (action) {
    case 'enter':
      engine.enter()
      break
    case 'lottery':
      engine.onLotteryClick()
      break
    case 'reLottery':
      engine.reLottery()
      break
    case 'save':
      engine.saveAndExport()
      break
    case 'reset':
      engine.reset()
      break
  }
}
</script>
