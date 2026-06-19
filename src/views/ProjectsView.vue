<template>
  <div class="page-container">
    <div class="projects-header">
      <div class="header-left">
        <h1 class="page-title">我的项目</h1>
        <p class="page-subtitle">{{ dailyMessage }}</p>
      </div>
      <StreakBadge v-if="streakCount > 0" :count="streakCount"></StreakBadge>
    </div>

    <div class="daily-summary" v-if="todayCount > 0">
      <div class="summary-card card">
        <span class="summary-icon">[OK]</span>
        <span>今日已完成 <strong>{{ todayCount }}</strong> 项</span>
      </div>
    </div>
    <div class="daily-summary" v-else>
      <div class="summary-card card quote-card">
        <span class="quote-text">{{ dailyQuote }}</span>
      </div>
    </div>

    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
    </div>

    <div v-else-if="projects.length > 0" class="project-grid">
      <div v-for="project in projects" :key="project.id" class="project-card card" @click="$router.push('/projects/' + project.id)">
        <div class="project-pixel">
          <div class="pixel-thumbnail" :style="{ gridTemplateColumns: 'repeat(12, 1fr)' }">
            <div v-for="(color, idx) in project.pixel_grid" :key="idx" class="pixel-cell"
              :class="{ empty: !getFilledIndices(project).includes(idx), filled: getFilledIndices(project).includes(idx) }"
              :style="getFilledIndices(project).includes(idx) ? { '--cell-color': pixelToCSS(color) } : {}">
            </div>
          </div>
        </div>
        <div class="project-info">
          <h3 class="project-name">{{ project.name }}</h3>
          <div class="project-meta">
            <CategoryBadge :category="project.category" />
            <span class="project-status" :class="project.status">{{ statusText(project.status) }}</span>
          </div>
          <div class="project-progress-bar">
            <div class="progress-track">
              <div class="progress-fill" :style="{ width: computeProgress(project) + '%' }"></div>
            </div>
            <span class="progress-label">{{ computeProgress(project) }}%</span>
          </div>
        </div>
      </div>
    </div>

    <EmptyState v-else title="还没有项目"
      description="点击右下角的 + 创建你的第一个项目吧"
      actionText="创建项目"
      @action="$router.push('/projects/new')" />
  </div>
</template>

<script>
import { supabase } from '../services/supabase.js'
import { userStore } from '../store/user.js'
import { pixelToCSS } from '../utils/pixelGenerator.js'
import { getDailyQuote, computeStreak, getToday } from '../utils/animator.js'
import StreakBadge from '../components/StreakBadge.vue'
import CategoryBadge from '../components/CategoryBadge.vue'
import EmptyState from '../components/EmptyState.vue'

export default {
  name: 'ProjectsView',
  components: { StreakBadge, CategoryBadge, EmptyState },
  data() {
    return {
      projects: [],
      loading: true,
      todayCount: 0,
      streakCount: 0,
      dailyQuote: ''
    }
  },
  computed: {
    dailyMessage() {
      if (this.todayCount > 0) {
        return '今天也在前进'
      }
      return '新的一天，开始行动吧'
    }
  },
  async created() {
    this.dailyQuote = getDailyQuote()
    await this.loadData()
  },
  methods: {
    pixelToCSS,
    async loadData() {
      this.loading = true
      try {
        const userId = userStore.user?.id
        if (!userId) return
        const { data: projects } = await supabase
          .from('projects')
          .select('*, milestones(*)')
          .eq('user_id', userId)
          .order('updated_at', { ascending: false })
        this.projects = projects || []
        const today = getToday()
        const { data: todayLog } = await supabase
          .from('daily_logs')
          .select('*')
          .eq('user_id', userId)
          .eq('log_date', today)
          .maybeSingle()
        this.todayCount = todayLog?.completed_count || 0
        const { data: logs } = await supabase
          .from('daily_logs')
          .select('log_date')
          .eq('user_id', userId)
          .order('log_date', { ascending: false })
          .limit(90)
        const formattedLogs = (logs || []).map(l => ({ log_date: l.log_date }))
        this.streakCount = computeStreak(formattedLogs)
      } catch (e) {
        console.error('加载失败:', e)
      } finally {
        this.loading = false
      }
    },
    getFilledIndices(project) {
      if (!project.milestones) return []
      const completed = project.milestones.filter(m => m.status === 'completed')
      const indices = []
      completed.forEach(m => { if (m.pixel_indices) indices.push(...m.pixel_indices) })
      return indices
    },
    computeProgress(project) {
      if (!project.milestones || project.milestones.length === 0) return 0
      const completed = project.milestones.filter(m => m.status === 'completed').length
      return Math.round((completed / project.milestones.length) * 100)
    },
    statusText(status) {
      const map = { active: '进行中', completed: '已完成', abandoned: '已放弃' }
      return map[status] || status
    }
  }
}
</script>

<style scoped>
.projects-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: var(--space-md); gap: var(--space-md); }
.header-left { flex: 1; }
.daily-summary { margin-bottom: var(--space-lg); }
.summary-card { display: flex; align-items: center; gap: var(--space-sm); padding: var(--space-md); font-size: var(--font-size-sm); }
.summary-icon { font-size: 20px; }
.quote-card { background: linear-gradient(135deg, #EEEAFF, #E8F5E9); border: none; }
.quote-text { font-style: italic; color: var(--color-text-secondary); }
.project-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-md); }
@media (min-width: 640px) { .project-grid { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 769px) { .project-grid { grid-template-columns: repeat(4, 1fr); } }
.project-card { cursor: pointer; padding: var(--space-md); transition: all var(--transition-normal); }
.project-pixel { margin-bottom: var(--space-sm); }
.project-pixel .pixel-thumbnail { width: 100%; }
.project-info { display: flex; flex-direction: column; gap: var(--space-xs); }
.project-name { font-size: var(--font-size-sm); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.project-meta { display: flex; align-items: center; gap: var(--space-sm); flex-wrap: wrap; }
.project-status { font-size: var(--font-size-xs); color: var(--color-text-secondary); }
.project-status.completed { color: var(--color-success); }
.project-progress-bar { display: flex; align-items: center; gap: var(--space-sm); }
.progress-track { flex: 1; height: 4px; background: var(--color-bg-input); border-radius: 2px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--color-primary); border-radius: 2px; transition: width var(--transition-slow); }
.progress-label { font-size: var(--font-size-xs); font-weight: 600; color: var(--color-text-secondary); min-width: 36px; text-align: right; }
</style>
