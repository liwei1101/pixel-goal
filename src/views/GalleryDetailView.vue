<template>
  <div class="page-container">
    <div class="page-header">
      <button class="btn btn-secondary btn-sm" @click="$router.push('/gallery')">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        返回画廊
      </button>
    </div>

    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
    </div>

    <template v-else-if="project">
      <div class="gallery-detail">
        <h1 class="gallery-title">{{ project.name }}</h1>
        <CategoryBadge :category="project.category" />

        <div class="gallery-pixel-large">
          <div class="pixel-canvas" :style="{ gridTemplateColumns: `repeat(12, 1fr)` }">
            <div
              v-for="(color, idx) in project.pixel_grid"
              :key="idx"
              class="pixel-cell filled"
              :style="{ '--cell-color': pixelToCSS(color) }"
            ></div>
          </div>
        </div>

        <p v-if="project.description" class="gallery-desc">{{ project.description }}</p>

        <div class="gallery-milestones">
          <h3>里程碑</h3>
          <div class="milestone-list">
            <div v-for="m in milestones" :key="m.id" class="milestone-item">
              <span class="milestone-check">✓</span>
              <span>{{ m.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <EmptyState v-else title="作品不存在" description="该项目不存在或未公开" />
  </div>
</template>

<script>
import { supabase } from '../services/supabase.js'
import { pixelToCSS } from '../utils/pixelGenerator.js'
import CategoryBadge from '../components/CategoryBadge.vue'
import EmptyState from '../components/EmptyState.vue'

export default {
  name: 'GalleryDetailView',
  components: { CategoryBadge, EmptyState },
  props: ['id'],
  data() {
    return {
      project: null,
      milestones: [],
      loading: true
    }
  },
  async created() {
    await this.loadProject()
  },
  methods: {
    pixelToCSS,

    async loadProject() {
      this.loading = true
      try {
        const { data } = await supabase
          .from('projects')
          .select('*')
          .eq('id', this.id)
          .eq('is_public', true)
          .single()

        if (!data) {
          this.project = null
          return
        }

        this.project = data

        // Load milestones
        const { data: milestones } = await supabase
          .from('milestones')
          .select('*')
          .eq('project_id', this.id)
          .order('sort_order')

        this.milestones = milestones || []
      } catch (e) {
        console.error('加载失败:', e)
        this.project = null
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.gallery-detail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-lg);
  text-align: center;
}

.gallery-title {
  font-size: var(--font-size-xl);
  font-weight: 700;
}

.gallery-pixel-large .pixel-canvas {
  width: min(75vw, 360px);
}

.gallery-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  max-width: 400px;
}

.gallery-milestones {
  width: 100%;
  max-width: 400px;
  text-align: left;
}

.gallery-milestones h3 {
  font-size: var(--font-size-lg);
  font-weight: 700;
  margin-bottom: var(--space-md);
}

.milestone-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.milestone-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--font-size-sm);
}

.milestone-check {
  width: 24px;
  height: 24px;
  background: var(--color-success);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}
</style>
