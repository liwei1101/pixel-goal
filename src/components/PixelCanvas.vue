<template>
  <div class="pixel-canvas-wrapper">
    <div class="pixel-canvas" :style="{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }">
      <div
        v-for="(cell, idx) in displayPixels"
        :key="idx"
        class="pixel-cell"
        :class="{
          empty: !cell.filled,
          filled: cell.filled,
          animating: cell.animating,
          celebration: cell.celebrating,
          highlight: highlightedIndices && highlightedIndices.includes(idx)
        }"
        :style="cell.filled ? { '--cell-color': cell.color } : {}"
        :title="getCellTitle(idx)"
        @click="$emit('pixel-click', idx)"
      >
        <span v-if="showTooltips && !cell.filled" class="milestone-tooltip">
          未完成
        </span>
      </div>
    </div>

    <!-- 庆祝动画容器 -->
    <div v-if="showCelebration" class="celebration-container" ref="celebrationRef">
      <div
        v-for="(piece, idx) in confettiPieces"
        :key="idx"
        class="confetti-piece"
        :style="{
          left: piece.left,
          background: piece.color,
          '--fall-delay': piece.delay,
          '--fall-duration': piece.duration
        }"
      />
    </div>
  </div>
</template>

<script>
import { pixelToCSS } from '../utils/pixelGenerator.js'
import { computeWaveAnimation, generateConfetti } from '../utils/animator.js'

export default {
  name: 'PixelCanvas',
  props: {
    pixelGrid: { type: Array, required: true },
    filledIndices: { type: Array, default: () => [] },
    gridSize: { type: Number, default: 12 },
    animatingIndices: { type: Array, default: () => [] },
    highlightedIndices: { type: Array, default: () => [] },
    showTooltips: { type: Boolean, default: false },
    showCelebration: { type: Boolean, default: false },
    blurLevel: { type: Number, default: 0 }
  },
  emits: ['pixel-click', 'animation-end'],
  data() {
    return {
      displayPixels: [],
      confettiPieces: []
    }
  },
  watch: {
    pixelGrid: {
      immediate: true,
      handler() {
        this.buildDisplay()
      }
    },
    filledIndices: {
      deep: true,
      handler() {
        this.buildDisplay()
      }
    },
    showCelebration(val) {
      if (val) {
        this.confettiPieces = generateConfetti()
      }
    }
  },
  methods: {
    buildDisplay() {
      if (!this.pixelGrid || this.pixelGrid.length === 0) return

      const filledSet = this.blurLevel > 0 ? new Set(this.pixelGrid.map((_, i) => i)) : new Set(this.filledIndices || [])
      const animSet = new Set(this.animatingIndices || [])

      this.displayPixels = this.pixelGrid.map((color, idx) => ({
        color: pixelToCSS(color),
        filled: filledSet.has(idx),
        animating: animSet.has(idx),
        celebrating: false
      }))
    },

    getCellTitle(idx) {
      if (this.showTooltips) {
        const pixel = this.displayPixels[idx]
        return pixel && pixel.filled ? '已完成' : '未完成'
      }
      return ''
    },

    triggerWaveAnimation(indices) {
      const animFrames = computeWaveAnimation(indices, this.gridSize)

      animFrames.forEach(({ index, delay }) => {
        setTimeout(() => {
          if (this.displayPixels[index]) {
            this.displayPixels[index].animating = true
          }
        }, delay)
      })

      const totalDuration = animFrames.length > 0
        ? animFrames[animFrames.length - 1].delay + 400
        : 0

      setTimeout(() => {
        animFrames.forEach(({ index }) => {
          if (this.displayPixels[index]) {
            this.displayPixels[index].animating = false
          }
        })
        this.$emit('animation-end')
      }, totalDuration + 100)

      return totalDuration
    },

    triggerCelebration() {
      this.confettiPieces = generateConfetti()
      this.displayPixels = this.displayPixels.map(p => ({
        ...p,
        celebrating: true
      }))

      setTimeout(() => {
        this.displayPixels = this.displayPixels.map(p => ({
          ...p,
          celebrating: false
        }))
        this.confettiPieces = []
      }, 2000)
    }
  }
}
</script>
