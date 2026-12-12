<template>
  <div class="music">
    <audio
      ref="audioEl"
      class="music-item"
      preload="auto"
      autoplay
    ></audio>
    <div
      class="music-box"
      :class="{ 'rotate-active': playing }"
      :title="playing ? '暂停背景音乐' : '播放背景音乐'"
      @click="toggle"
    >
      ♪
    </div>
  </div>
</template>

<script setup>
/**
 * 右上角背景音乐开关（支持播放列表顺序播放）
 */
import { ref, onMounted } from 'vue'
import { pushQipao } from '../lottery/store.js'

// 音乐播放列表
const playlist = [
  '/data/祖海 - 好运来.mp3',
  '/data/林子祥 - 财神到.mp3',
  '/data/汤灿,火风 - 开门红.mp3',
  '/data/阿牛 - 桃花朵朵开.mp3',
  '/data/太极乐队 - 恭喜你.mp3',
  '/data/民乐 - 金蛇狂舞.mp3',
  '/data/宋祖英 - 越来越好.mp3',
  '/data/中国人民解放军军乐团 - 春节序曲.mp3'
]

const audioEl = ref(null)
const playing = ref(false)
const currentIndex = ref(0)

// 播放当前歌曲
function playCurrent() {
  const audio = audioEl.value
  if (!audio) return
  audio.src = playlist[currentIndex.value]
  audio.play().then(() => {
    playing.value = true
  }).catch(() => {
    // 浏览器阻止自动播放，等待用户手动点击
  })
}

// 播放下一首
function playNext() {
  currentIndex.value = (currentIndex.value + 1) % playlist.length
  playCurrent()
}

async function toggle() {
  const audio = audioEl.value
  if (!audio) return
  if (audio.paused) {
    try {
      if (!audio.src) {
        playCurrent()
      } else {
        await audio.play()
        playing.value = true
      }
    } catch (err) {
      playing.value = false
      pushQipao('背景音乐播放失败，请手动播放！')
    }
  } else {
    audio.pause()
    playing.value = false
  }
}

onMounted(() => {
  const audio = audioEl.value
  if (audio) {
    // 监听歌曲结束，自动播放下一首
    audio.addEventListener('ended', playNext)
  }
  // 尝试自动播放
  playCurrent()
})
</script>
