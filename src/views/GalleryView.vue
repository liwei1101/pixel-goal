<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">像素画廊</h1>
      <p class="page-subtitle">看看大家完成的像素作品</p>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
    </div>

    <!-- 作品网格 -->
    <div v-else-if="projects.length > 0" class="gallery-grid">
      <div
        v-for="project in projects"
        :key="project.id"
        class="gallery-card card"
        @click="$router.push(`/gallery/${project.id}`)"
      >
        <div class="gallery-pixel">
          <div class="pixel-thumbnail" :style="{ gridTemplateColumns: `repeat(12, 1fr)` }">
            <div
              v-for="(color, idx) in project.pixel_grid"
              :key="idx"
              class="pixel-cell filled"
              :style="{ '--cell-color': pixelToCSS(color) }"
            ></div>
          </div>
        </div>
        <div class="gallery-info">
          <h4 class="gallery-name">{{ project.name }}</h4>
          <CategoryBadge :category="project.category" />
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <EmptyState
      v-else
      title="还没有公开作品"
      description="完成项目的用户将他们的像素画分享到这里"
    />
  </div>
</template>

<script>
import { supabase } from '../services/supabase.js'
import { pixelToCSS } from '../utils/pixelGenerator.js'
import CategoryBadge from '../components/CategoryBadge.vue'
import EmptyState from '../components/EmptyState.vue'

export default {
  name: 'GalleryView',
  components: { CategoryBadge, EmptyState },
  data() {
    return {
      projects: [],
      loading: true
    }
  },
  async created() {
    await this.loadGallery()
  },
  methods: {
    pixelToCSS,

    async loadGallery() {
      this.loading = true
      try {
        const { data } = await supabase
          .from('projects')
          .select('*')
          .eq('is_public', true)
          .eq('status', 'completed')
          .order('updated_at', { ascending: false })

        this.projects = data || []
      } catch (e) {
        console.error('加载画廊失败:', e)
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
}

@media (min-width: 640px) {
  .gallery-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 769px) {
  .gallery-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.gallery-card {
  cursor: pointer;
  padding: var(--space-md);
  transition: all var(--transition-normal);
}

.gallery-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.gallery-pixel {
  margin-bottom: var(--space-sm);
}

.gallery-pixel .pixel-thumbnail .pixel-cell.filled {
  background: var(--cell-color, var(--color-primary));
}

.gallery-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.gallery-name {
  font-size: var(--font-size-sm);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
