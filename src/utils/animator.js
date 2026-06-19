/**
 * 像素动画辅助函数
 */

/**
 * 生成补间动画帧：按波浪顺序计算像素点亮时机
 * @param {number[]} indices - 要点亮的像素索引
 * @param {number} gridSize - 网格大小
 * @param {number} totalDuration - 总动画时长（毫秒）
 * @returns {Array<{index: number, delay: number}>}
 */
export function computeWaveAnimation(indices, gridSize = 12, totalDuration = 600) {
  if (indices.length <= 0) return []

  // 将索引转换为坐标
  const pixels = indices.map(idx => ({
    index: idx,
    x: idx % gridSize,
    y: Math.floor(idx / gridSize)
  }))

  // 按波浪顺序排序：根据 (x + y) 值排序（左上到右下波浪）
  pixels.sort((a, b) => {
    const distA = a.x + a.y
    const distB = b.x + b.y
    if (distA !== distB) return distA - distB
    return a.x - b.x
  })

  const count = pixels.length
  const baseDelay = 30 // 起始延迟

  return pixels.map((pixel, i) => ({
    index: pixel.index,
    delay: baseDelay + (i / Math.max(count - 1, 1)) * totalDuration
  }))
}

/**
 * 生成庆祝动画的彩色纸屑
 * @param {number} count - 纸屑数量
 * @returns {Array<{left: string, color: string, delay: string, duration: string}>}
 */
export function generateConfetti(count = 40) {
  const colors = ['#6C63FF', '#4CAF50', '#FF9800', '#F44336', '#2196F3', '#FF69B4', '#FFD700', '#00CED1']
  const confetti = []

  for (let i = 0; i < count; i++) {
    confetti.push({
      left: `${Math.random() * 100}%`,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: `${Math.random() * 0.5}s`,
      duration: `${1 + Math.random() * 1}s`
    })
  }

  return confetti
}

/**
 * 每日鼓励语列表
 */
export const quotes = [
  '今天的努力，是明天的像素之一 🎨',
  '完成一个小目标，点亮一格小世界 ✨',
  '像素一点，进步一点 💪',
  '不要停下，你的像素画还等着上色呢 🖌️',
  '每完成一项，都是对自己的小小承诺 🤝',
  '小像素，大成就 🌟',
  '今天的你比昨天又多了一格色彩 🌈',
  '保持节奏，慢慢点亮属于你的星空 🌌',
  '迈出一小步，像素动一动 👣',
  '像素点亮的不只是画，还有心情 ☀️',
  '种一棵树最好的时间是十年前，其次是现在 🌱',
  '日拱一卒，功不唐捐 🎯'
]

/**
 * 获取每日鼓励语（基于日期种子随机）
 */
export function getDailyQuote() {
  const today = new Date()
  const dateStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`
  // 简单的哈希
  let hash = 0
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash) + dateStr.charCodeAt(i)
    hash = hash & hash
  }
  const idx = Math.abs(hash) % quotes.length
  return quotes[idx]
}

/**
 * 计算连续打卡天数
 * @param {Array<{log_date: string, has_activity: boolean}>} logs - 按日期降序排列的日志
 * @returns {number}
 */
export function computeStreak(logs) {
  if (!logs || logs.length === 0) return 0

  let streak = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let i = 0; i < logs.length; i++) {
    const logDate = new Date(logs[i].log_date)
    logDate.setHours(0, 0, 0, 0)

    const expectedDate = new Date(today)
    expectedDate.setDate(expectedDate.getDate() - i)
    expectedDate.setHours(0, 0, 0, 0)

    if (logDate.getTime() === expectedDate.getTime()) {
      streak++
    } else {
      break
    }
  }

  return streak
}

/**
 * 里程碑完成时播放的音效（使用 Web Audio API 生成简单提示音）
 * 不需要加载任何音频文件
 */
export function playCompleteSound() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    const oscillator = audioCtx.createOscillator()
    const gainNode = audioCtx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioCtx.destination)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(523, audioCtx.currentTime) // C5
    oscillator.frequency.setValueAtTime(659, audioCtx.currentTime + 0.1) // E5
    oscillator.frequency.setValueAtTime(784, audioCtx.currentTime + 0.2) // G5

    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5)

    oscillator.start(audioCtx.currentTime)
    oscillator.stop(audioCtx.currentTime + 0.5)
  } catch (e) {
    // 静默失败，不影响用户体验
  }
}

/**
 * 庆祝完成音效
 */
export function playCelebrationSound() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    const notes = [523, 587, 659, 784, 880, 1047] // C5 D5 E5 G5 A5 C6

    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime)
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime + i * 0.1)
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.1 + 0.3)
      osc.start(audioCtx.currentTime + i * 0.1)
      osc.stop(audioCtx.currentTime + i * 0.1 + 0.3)
    })
  } catch (e) {
    // 静默失败
  }
}

/**
 * 格式化日期为 YYYY-MM-DD
 */
export function formatDate(date) {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 获取今天的日期字符串
 */
export function getToday() {
  return formatDate(new Date())
}

/**
 * 显示 Toast 通知
 */
export function showToast(message) {
  const existing = document.querySelector('.toast')
  if (existing) existing.remove()

  const toast = document.createElement('div')
  toast.className = 'toast'
  toast.textContent = message
  document.body.appendChild(toast)

  setTimeout(() => toast.remove(), 3000)
}
