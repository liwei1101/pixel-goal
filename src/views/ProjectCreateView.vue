<template>
  <div class="page-container">
    <div class="page-header">
      <button class="btn btn-secondary btn-sm" @click="$router.back()">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        返回
      </button>
      <h1 class="page-title">新建项目</h1>
      <div></div>
    </div>

    <!-- 步骤指示器 -->
    <div class="steps">
      <div class="step" :class="{ active: step === 1, done: step > 1 }">
        <span class="step-num">{{ step > 1 ? '✓' : '1' }}</span>
        <span class="step-label">基本信息</span>
      </div>
      <div class="step-line"></div>
      <div class="step" :class="{ active: step === 2, done: step > 2 }">
        <span class="step-num">{{ step > 2 ? '✓' : '2' }}</span>
        <span class="step-label">像素画</span>
      </div>
      <div class="step-line"></div>
      <div class="step" :class="{ active: step === 3 }">
        <span class="step-num">3</span>
        <span class="step-label">里程碑</span>
      </div>
    </div>

    <!-- 步骤 1: 基本信息 -->
    <div v-if="step === 1" class="card form-section">
      <div class="form-group">
        <label>项目名称 *</label>
        <input v-model="form.name" class="input" placeholder="给项目取个名字" maxlength="50" />
      </div>
      <div class="form-group">
        <label>项目描述</label>
        <textarea v-model="form.description" class="input" placeholder="简单描述一下这个项目" rows="3"></textarea>
      </div>
      <div class="form-group">
        <label>分类</label>
        <div class="category-chips">
          <button type="button" v-for="cat in categories" :key="cat.value" class="chip" :class="{ active: form.category === cat.value }" @click="form.category = cat.value">
            <span class="chip-icon">{{ cat.icon }}</span>
            <span>{{ cat.label }}</span>
          </button>
        </div>
      </div>
      <button
        class="btn btn-primary btn-block"
        :disabled="!form.name.trim()"
        @click="step = 2"
      >
        下一步
      </button>
    </div>

    <!-- 步骤 2: 像素画预览 -->
    <div v-if="step === 2" class="card form-section">
      <h3 class="section-title">你的项目像素画</h3>
      <p class="section-desc">系统自动为你的项目生成了一幅独一无二的像素画，完成里程碑会逐步点亮它。</p>

      <div class="preview-area">
        <PixelCanvas
          ref="pixelCanvasRef"
          :pixelGrid="generatedPixelGrid"
          :gridSize="12"
          :showTooltips="false"
          :blurLevel="6"
        />
      </div>

      <div class="preview-actions">
        <button class="btn btn-secondary" @click="regeneratePixelArt">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          换一个图案
        </button>
      </div>

      <div class="step-actions">
        <button class="btn btn-secondary" @click="step = 1">上一步</button>
        <button class="btn btn-primary" @click="goToStep3">下一步，分配里程碑</button>
      </div>
    </div>

    <!-- 步骤 3: 里程碑 -->
    <div v-if="step === 3" class="card form-section">
      <h3 class="section-title">设置里程碑</h3>
      <p class="section-desc">项目自动划分为 {{ generatedRegions.length }} 个里程碑，每个里程碑对应像素画中的一块区域。</p>

      <div class="milestone-form-list">
        <div
          v-for="(region, idx) in generatedRegions"
          :key="idx"
          class="milestone-form-item"
        >
          <div class="milestone-color-dot" :style="{ background: pixelToCSS(region.color) }"></div>
          <div class="milestone-form-input">
            <input
              v-model="milestoneNames[idx]"
              class="input"
              :placeholder="`里程碑 ${idx + 1}`"
              maxlength="50"
            />
          </div>
          <span class="milestone-pixel-count">{{ region.indices.length }} 格</span>
        </div>
      </div>

      <div class="step-actions">
        <button class="btn btn-secondary" @click="step = 2">上一步</button>
        <button class="btn btn-primary" :disabled="saving" @click="createProject">
          <span v-if="saving" class="loading-spinner" style="width:18px;height:18px;border-width:2px;"></span>
          <span v-else>创建项目</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { supabase } from '../services/supabase.js'
import { userStore } from '../store/user.js'
import { generatePixelArt, pixelToCSS } from '../utils/pixelGenerator.js'
import { showToast } from '../utils/animator.js'
import PixelCanvas from '../components/PixelCanvas.vue'

export default {
  name: 'ProjectCreateView',
  components: { PixelCanvas },
  data() {
    return {
      categories: [
        { value: "学习成长", label: "学习成长", icon: "📚" },
        { value: "创作开发", label: "创作开发", icon: "💻" },
        { value: "健康运动", label: "健康运动", icon: "🏃" }
      ],
      step: 1,
      saving: false,
      form: {
        name: '',
        description: '',
        category: ''
      },
      generatedPixelGrid: [],
      generatedRegions: [],
      milestoneNames: []
    }
  },
  created() {
    this.doGeneratePixelArt()
  },
  methods: {
    pixelToCSS,

    doGeneratePixelArt() {
      const result = generatePixelArt()
      this.generatedPixelGrid = result.pixelGrid
      this.generatedRegions = result.regions
      this.milestoneNames = result.regions.map((_, i) => `里程碑 ${i + 1}`)
    },

    regeneratePixelArt() {
      this.doGeneratePixelArt()
    },

    goToStep3() {
      this.step = 3
    },

    async createProject() {
      const userId = userStore.user?.id
      if (!userId) {
        showToast('请先登录')
        return
      }

      if (!this.form.name.trim()) {
        showToast('请输入项目名称')
        return
      }

      this.saving = true

      try {
        // 1. 创建项目
        const { data: project, error: projectError } = await supabase
          .from('projects')
          .insert({
            user_id: userId,
            name: this.form.name.trim(),
            description: this.form.description.trim(),
            category: this.form.category || '其他',
            status: 'active',
            pixel_grid: this.generatedPixelGrid,
            is_public: false
          })
          .select()
          .single()

        if (projectError) throw projectError

        // 2. 创建里程碑
        const milestonesData = this.generatedRegions.map((region, idx) => ({
          project_id: project.id,
          name: this.milestoneNames[idx]?.trim() || `里程碑 ${idx + 1}`,
          status: 'pending',
          pixel_indices: region.indices,
          sort_order: idx
        }))

        const { error: milestoneError } = await supabase
          .from('milestones')
          .insert(milestonesData)

        if (milestoneError) throw milestoneError

        showToast('项目创建成功！')
        this.$router.push(`/projects/${project.id}`)

      } catch (e) {
        console.error('创建失败:', e)
        showToast('创建失败，请重试')
      } finally {
        this.saving = false
      }
    }
  }
}
</script>

<style scoped>
.steps {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--space-xl);
  gap: 0;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
}

.step-num {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-bg-input);
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  font-weight: 700;
  transition: all var(--transition-normal);
}

.step.active .step-num {
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

.step.done .step-num {
  background: var(--color-success);
  color: var(--color-text-inverse);
}

.step-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  white-space: nowrap;
}

.step.active .step-label {
  color: var(--color-text);
  font-weight: 600;
}

.step-line {
  width: 60px;
  height: 2px;
  background: var(--color-border);
  margin: 0 var(--space-sm);
  margin-bottom: var(--space-lg);
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.section-title {
  font-size: var(--font-size-lg);
  font-weight: 700;
}

.section-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-top: -12px;
}

.preview-area {
  display: flex;
  justify-content: center;
  padding: var(--space-lg);
}

.preview-actions {
  display: flex;
  justify-content: center;
}

.step-actions {
  display: flex;
  gap: var(--space-md);
  justify-content: flex-end;
}

.milestone-form-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.milestone-form-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.milestone-color-dot {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  flex-shrink: 0;
}

.milestone-form-input {
  flex: 1;
}

.milestone-form-input .input {
  font-size: var(--font-size-sm);
  padding: 8px 12px;
  min-height: 36px;
}

.milestone-pixel-count {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  white-space: nowrap;
}
.category-chips {
  display: flex;
  gap: var(--space-sm);
}

.chip {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: var(--space-md) var(--space-sm);
  border-radius: var(--radius-md);
  background: var(--color-bg-input);
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 500;
  transition: all var(--transition-fast);
  cursor: pointer;
  min-height: 64px;
}

.chip:hover {
  background: var(--color-bg-hover);
}

.chip.active {
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

.chip-icon {
  font-size: 24px;
  line-height: 1;
}
</style>
