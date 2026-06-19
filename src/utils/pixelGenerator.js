/**
 * 随机生成 12x12 像素画
 * 使用类似 Voronoi 的算法将画布分为若干区域
 * 每个区域一种颜色，返回像素颜色数组和区域信息
 */

const GRID_SIZE = 12
const TOTAL_PIXELS = GRID_SIZE * GRID_SIZE

// 柔和配色方案
const COLOR_PALETTES = [
  // [r, g, b] 0-255
  { name: '海洋', colors: [[70, 130, 180], [100, 160, 210], [135, 195, 230], [180, 220, 240], [240, 248, 255], [60, 110, 160]] },
  { name: '森林', colors: [[34, 139, 34], [60, 179, 60], [107, 142, 35], [144, 238, 144], [205, 133, 63], [85, 107, 47]] },
  { name: '日落', colors: [[255, 99, 71], [255, 140, 0], [255, 215, 0], [255, 160, 122], [255, 228, 181], [255, 69, 0]] },
  { name: '极光', colors: [[0, 255, 128], [0, 200, 200], [138, 43, 226], [75, 0, 130], [147, 112, 219], [0, 255, 255]] },
  { name: '糖果', colors: [[255, 105, 180], [255, 182, 193], [255, 240, 245], [176, 224, 230], [221, 160, 221], [255, 127, 80]] },
  { name: '大地', colors: [[139, 90, 43], [160, 120, 60], [188, 143, 143], [210, 180, 140], [222, 184, 135], [240, 230, 140]] },
  { name: '星空', colors: [[25, 25, 112], [72, 61, 139], [106, 90, 205], [123, 104, 238], [0, 0, 128], [65, 105, 225]] },
  { name: '花园', colors: [[255, 20, 147], [255, 105, 180], [144, 238, 144], [50, 205, 50], [255, 255, 0], [238, 130, 238]] }
]

/**
 * 计算两点之间的欧几里得距离
 */
function distance(x1, y1, x2, y2) {
  return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2)
}

/**
 * 从一个调色板中随机选取一种颜色
 */
function randomColor(palette) {
  const colors = palette.colors
  return colors[Math.floor(Math.random() * colors.length)]
}

/**
 * 随机选取一个调色板
 */
function randomPalette() {
  return COLOR_PALETTES[Math.floor(Math.random() * COLOR_PALETTES.length)]
}

/**
 * 生成随机种子点
 * @param {number} count - 种子点数量 (5-8)
 * @param {number} gridSize - 网格大小
 * @returns {Array<{x: number, y: number, color: number[]}>}
 */
function generateSeeds(count, gridSize, palette) {
  const seeds = []
  const usedPositions = new Set()

  for (let i = 0; i < count; i++) {
    let x, y, key
    do {
      x = Math.floor(Math.random() * gridSize)
      y = Math.floor(Math.random() * gridSize)
      key = `${x},${y}`
    } while (usedPositions.has(key))

    usedPositions.add(key)
    seeds.push({
      x,
      y,
      color: randomColor(palette)
    })
  }

  return seeds
}

/**
 * 用 Voronoi 算法将每个像素分配给最近的种子点
 */
function voronoiAssignMirror(gridSize, seeds) {
  const assignment = []

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      let minDist = Infinity
      let nearestSeedIndex = 0

      for (let i = 0; i < seeds.length; i++) {
        const d = distance(x, y, seeds[i].x, seeds[i].y)
        // 加一点随机扰动让边界更自然
        const perturbed = d + (Math.random() - 0.5) * 0.3
        if (perturbed < minDist) {
          minDist = perturbed
          nearestSeedIndex = i
        }
      }

      assignment.push(nearestSeedIndex)
    }
  }

  return assignment
}

/**
 * 清理孤立像素：将面积过小的区域合并到相邻区域
 */
function cleanIsolatedPixels(gridSize, assignment, seeds) {
  const totalPixels = gridSize * gridSize
  const cleaned = [...assignment]

  // 计算每个区域的像素数
  const regionSizes = new Array(seeds.length).fill(0)
  for (let i = 0; i < totalPixels; i++) {
    regionSizes[assignment[i]]++
  }

  // 找出面积过小的区域（少于 3 个像素）
  const smallRegions = new Set()
  for (let i = 0; i < regionSizes.length; i++) {
    if (regionSizes[i] < 3) {
      smallRegions.add(i)
    }
  }

  if (smallRegions.size === 0) return cleaned

  // 将小区域的每个像素分配给最近的种子点（排除小区域本身）
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const idx = y * gridSize + x
      const currentRegion = cleaned[idx]

      if (smallRegions.has(currentRegion)) {
        let minDist = Infinity
        let bestRegion = currentRegion

        for (let i = 0; i < seeds.length; i++) {
          if (smallRegions.has(i)) continue
          const d = distance(x, y, seeds[i].x, seeds[i].y)
          if (d < minDist) {
            minDist = d
            bestRegion = i
          }
        }

        cleaned[idx] = bestRegion
      }
    }
  }

  return cleaned
}

/**
 * 构建区域信息：每个区域包含像素索引列表和颜色
 */
function mirrorAssign(gridSize, assignment) {
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < Math.floor(gridSize / 2); x++) {
      var mx = gridSize - 1 - x;
      var idx = y * gridSize + x;
      var midx = y * gridSize + mx;
      if (assignment[midx] !== assignment[idx]) {
        assignment[midx] = assignment[idx];
      }
    }
  }
  return assignment;
}

function buildRegions(assignment, seeds) {
  const regions = []

  for (let i = 0; i < seeds.length; i++) {
    const indices = []
    for (let j = 0; j < assignment.length; j++) {
      if (assignment[j] === i) {
        indices.push(j)
      }
    }

    if (indices.length > 0) {
      regions.push({
        indices,
        color: seeds[i].color
      })
    }
  }

  return regions
}

/**
 * 生成像素网格数据
 * @returns {{ pixelGrid: number[][], regions: Array<{indices: number[], color: number[]}>, palette: object }}
 */
export function generatePixelArt() {
  const palette = randomPalette()
  const regionCount = 5 + Math.floor(Math.random() * 4) // 5-8 个区域
  const seeds = generateSeeds(regionCount, GRID_SIZE, palette)

  let assignment = voronoiAssignMirror(GRID_SIZE, seeds)
  assignment = cleanIsolatedPixels(GRID_SIZE, assignment, seeds)
  assignment = mirrorAssign(GRID_SIZE, assignment)

  const regions = buildRegions(assignment, seeds)

  // 构建 pixelGrid: 每个像素的 [r, g, b] 数组
  const pixelGrid = []
  for (let i = 0; i < TOTAL_PIXELS; i++) {
    const regionIdx = assignment[i]
    const color = seeds[regionIdx].color
    pixelGrid.push([color[0], color[1], color[2]])
  }

  return { pixelGrid, regions, palette }
}

/**
 * 将像素颜色数组转换为 CSS color 字符串
 */
export function pixelToCSS(color) {
  return `rgb(${color[0]}, ${color[1]}, ${color[2]})`
}

/**
 * 生成空白像素网格（所有像素灰色）
 */
export function createEmptyGrid() {
  return Array(TOTAL_PIXELS).fill([200, 200, 210])
}

export { GRID_SIZE, TOTAL_PIXELS, COLOR_PALETTES }
