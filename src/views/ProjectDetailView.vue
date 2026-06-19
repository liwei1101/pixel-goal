<template>
  <div class="page-container">
    <!-- 顶部 -->
    <div class="page-header">
      <button class="btn btn-secondary btn-sm" @click="$router.push('/projects')">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        返回
      </button>
      <div class="header-actions">
        <button v-if="isOwner" class="btn btn-sm btn-secondary" @click="togglePublic">
          {{ project.is_public ? '公开' : '私密' }}
          <svg v-if="project.is_public" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>
        </button>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
    </div>

    <template v-else-if="project">
      <!-- 项目信息 -->
      <div class="project-info-header">
        <div>
          <h1 class="page-title">{{ project.name }}</h1>
          <div class="project-meta-line">
            <CategoryBadge :category="project.category" />
            <span class="project-status-badge" :class="project.status">{{ statusText }}</span>
            <span class="milestone-count">{{ doneMilestones }}/{{ milestones.length }} 里程碑</span>
          </div>
          <p v-if="project.description" class="project-desc">{{ project.description }}</p>
        </div>
      </div>

      <!-- 像素画 -->
      <div class="pixel-section">
        <PixelCanvas
          ref="pixelCanvasRef"
          :pixelGrid="project.pixel_grid"
          :filledIndices="filledIndices"
          :gridSize="12"
          :showCelebration="showCelebration"
          :showTooltips="true"
          @pixel-click="onPixelClick"
          @animation-end="onAnimationEnd"
        />

        <!-- 进度条 -->
        <div class="progress-section">
          <div class="progress-bar-large">
            <div class="progress-track">
              <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
            </div>
            <span class="progress-percent">{{ progress }}%</span>
          </div>
        </div>
      </div>

      <!-- 里程碑列表 -->
      <div class="milestones-section">
        <div class="milestones-header">
          <h3>里程碑 ({{ milestones.length }})</h3>
        </div>
        <MilestoneCard
          v-for="milestone in sortedMilestones"
          :key="milestone.id"
          :milestone="milestone"
          @toggle-subtask="handleToggleSubtask"
          @add-subtask="handleAddSubtask"
          @edit-subtask="handleEditSubtask"
          @delete-subtask="handleDeleteSubtask"
          @complete-milestone="handleCompleteMilestone"
        />
      </div>

      <!-- 庆典弹窗 -->
      <div v-if="showCelebrationCard" class="celebration-card" @click="showCelebrationCard = false">
        <div @click.stop>
          <h2>🎉 项目完成！</h2>
          <p>所有里程碑都已点亮，你太棒了！</p>
          <button class="btn btn-primary" @click="showCelebrationCard = false">太棒了！</button>
        </div>
      </div>
    </template>

    <!-- 项目不存在 -->
    <EmptyState v-else title="项目不存在" description="该项目可能已删除或你不具备访问权限" />
  </div>
</template>

<script>
import { supabase } from '../services/supabase.js'
import { userStore } from '../store/user.js'
import { showToast, playCompleteSound, playCelebrationSound } from '../utils/animator.js'
import PixelCanvas from '../components/PixelCanvas.vue'
import MilestoneCard from '../components/MilestoneCard.vue'
import CategoryBadge from '../components/CategoryBadge.vue'
import EmptyState from '../components/EmptyState.vue'

export default {
  name: 'ProjectDetailView',
  components: { PixelCanvas, MilestoneCard, CategoryBadge, EmptyState },
  props: ['id'],
  data() {
    return {
      project: null,
      milestones: [],
      loading: true,
      showCelebration: false,
      showCelebrationCard: false,
      isOwner: false,
      animatingIndices: []
    }
  },
  computed: {
    filledIndices() {
      const indices = []
      this.milestones.forEach(m => {
        if (m.status === 'completed' && m.pixel_indices) {
          indices.push(...m.pixel_indices)
        }
      })
      return indices
    },

    doneMilestones() {
      return this.milestones.filter(m => m.status === 'completed').length
    },

    progress() {
      if (this.milestones.length === 0) return 0
      return Math.round((this.doneMilestones / this.milestones.length) * 100)
    },

    statusText() {
      const map = { active: '进行中', completed: '已完成', abandoned: '已放弃' }
      return map[this.project?.status] || ''
    },

    sortedMilestones() {
      return [...this.milestones].sort((a, b) => a.sort_order - b.sort_order)
    }
  },
  async created() {
    await this.loadProject()
  },
  methods: {
    async loadProject() {
      this.loading = true
      try {
        const userId = userStore.user?.id

        const { data: project } = await supabase
          .from('projects')
          .select('*, milestones(*, subtasks(*))')
          .eq('id', this.id)
          .single()

        if (!project) {
          this.project = null
          return
        }

        this.project = { ...project }
        this.milestones = project.milestones || []

        // Check if current user is owner
        this.isOwner = userId === project.user_id

        // If not owner and not public, redirect
        if (!this.isOwner && !project.is_public) {
          this.project = null
          showToast('无权访问该项目')
        }

        // Check if all done
        this.checkAllDone()
      } catch (e) {
        console.error('加载项目失败:', e)
        this.project = null
      } finally {
        this.loading = false
      }
    },

    onPixelClick(idx) {
      // Find which milestone this pixel belongs to
      for (const milestone of this.milestones) {
        if (milestone.pixel_indices && milestone.pixel_indices.includes(idx)) {
          // Scroll to the milestone card
          // Could add scroll-to logic here
          showToast(milestone.name)
          break
        }
      }
    },

    onAnimationEnd() {
      // Animation finished
    },

    async handleToggleSubtask(milestone, subtask) {
      const newDone = !subtask.is_done

      // Optimistic update
      subtask.is_done = newDone

      const { error } = await supabase
        .from('subtasks')
        .update({ is_done: newDone })
        .eq('id', subtask.id)

      if (error) {
        subtask.is_done = !newDone
        showToast('更新失败')
        return
      }

      // Check if all subtasks in this milestone are done
      const allDone = milestone.subtasks.every(s => s.is_done)
      if (allDone && milestone.status !== 'completed') {
        await this.completeMilestone(milestone)
      } else if (!allDone && milestone.status === 'completed') {
        await this.uncompleteMilestone(milestone)
      }

      // Update daily log
      await this.updateDailyLog()
    },

    async completeMilestone(milestone) {
      const { error } = await supabase
        .from('milestones')
        .update({ status: 'completed' })
        .eq('id', milestone.id)

      if (error) {
        showToast('更新里程碑失败')
        return
      }

      milestone.status = 'completed'

      // Play completion sound
      playCompleteSound()

      // Trigger animation on pixel canvas
      if (this.$refs.pixelCanvasRef && milestone.pixel_indices) {
        this.$refs.pixelCanvasRef.triggerWaveAnimation(milestone.pixel_indices)
      }

      // Check if all milestones done
      this.checkAllDone()

      showToast(`🎉 ${milestone.name} 已完成！`)
    },

    async uncompleteMilestone(milestone) {
      const { error } = await supabase
        .from('milestones')
        .update({ status: 'in_progress' })
        .eq('id', milestone.id)

      if (!error) {
        milestone.status = 'in_progress'
      }
    },

    async handleAddSubtask(milestone, name) {
      const { data, error } = await supabase
        .from('subtasks')
        .insert({
          milestone_id: milestone.id,
          name,
          is_done: false,
          sort_order: (milestone.subtasks || []).length
        })
        .select()
        .single()

      if (error) {
        showToast('添加失败')
        return
      }

      if (!milestone.subtasks) milestone.subtasks = []
      milestone.subtasks.push(data)
    },

    async handleEditSubtask(milestone, subtask, newName) {
      const { error } = await supabase
        .from('subtasks')
        .update({ name: newName })
        .eq('id', subtask.id)

      if (error) {
        showToast('编辑失败')
        return
      }

      subtask.name = newName
    },

    async handleCompleteMilestone(milestone) {
      if (milestone.subtasks) {
        for (const subtask of milestone.subtasks) {
          if (!subtask.is_done) {
            await supabase.from("subtasks").update({ is_done: true }).eq("id", subtask.id);
            subtask.is_done = true;
          }
        }
      }
      await this.completeMilestone(milestone);
    },
    async handleDeleteSubtask(milestone, subtask) {
      const { error } = await supabase
        .from('subtasks')
        .delete()
        .eq('id', subtask.id)

      if (error) {
        showToast('删除失败')
        return
      }

      const idx = milestone.subtasks.indexOf(subtask)
      if (idx > -1) milestone.subtasks.splice(idx, 1)
    },

    checkAllDone() {
      if (this.milestones.length > 0 && this.milestones.every(m => m.status === 'completed')) {
        playCelebrationSound()
        this.showCelebration = true
        setTimeout(() => {
          if (this.$refs.pixelCanvasRef) {
            this.$refs.pixelCanvasRef.triggerCelebration()
          }
        }, 300)
        setTimeout(() => {
          this.showCelebrationCard = true
        }, 1200)
      }
    },

    async togglePublic() {
      const newVal = !this.project.is_public
      const { error } = await supabase
        .from('projects')
        .update({ is_public: newVal })
        .eq('id', this.project.id)

      if (error) {
        showToast('操作失败')
        return
      }

      this.project.is_public = newVal
      showToast(newVal ? '项目已公开' : '项目已设为私密')
    },

    async updateDailyLog() {
      try {
        const userId = userStore.user?.id
        if (!userId) return

        const today = new Date().toISOString().split('T')[0]
        const doneCount = this.milestones.reduce((sum, m) => {
          return sum + (m.subtasks || []).filter(s => s.is_done).length
        }, 0)

        const { data } = await supabase
          .from('daily_logs')
          .upsert({
            user_id: userId,
            log_date: today,
            completed_count: doneCount
          }, { onConflict: 'user_id,log_date' })
          .select()
          .single()
      } catch (e) {
        // Silently fail
      }
    }
  }
}
</script>

<style scoped>
.project-info-header {
  margin-bottom: var(--space-lg);
}

.project-meta-line {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-sm);
  flex-wrap: wrap;
}

.project-status-badge {
  font-size: var(--font-size-xs);
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: var(--color-bg-input);
}

.project-status-badge.completed {
  background: #E8F5E9;
  color: var(--color-success);
}

.milestone-count {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
}

.project-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-top: var(--space-sm);
}

.pixel-section {
  margin-bottom: var(--space-lg);
  text-align: center;
}

.progress-section {
  max-width: 400px;
  margin: var(--space-md) auto 0;
}

.progress-bar-large {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.progress-bar-large .progress-track {
  flex: 1;
  height: 8px;
  background: var(--color-bg-input);
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar-large .progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-primary), var(--color-primary-light));
  border-radius: 4px;
  transition: width var(--transition-slow);
}

.progress-percent {
  font-size: var(--font-size-sm);
  font-weight: 700;
  color: var(--color-primary);
  min-width: 44px;
  text-align: right;
}

.milestones-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.milestones-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.milestones-header h3 {
  font-size: var(--font-size-lg);
  font-weight: 700;
}

.header-actions {
  display: flex;
  gap: var(--space-sm);
}
</style>
