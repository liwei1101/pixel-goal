<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">我的</h1>
    </div>

    <div class="profile-section">
      <div class="profile-card card">
        <div class="profile-avatar">
          <span class="avatar-text">{{ avatarLetter }}</span>
        </div>
        <div class="profile-info">
          <h2 class="profile-email">{{ email }}</h2>
          <p class="profile-joined">加入时间：{{ joinedDate }}</p>
        </div>
      </div>
    </div>

    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-card card">
          <span class="stat-value">{{ stats.totalProjects }}</span>
          <span class="stat-label">项目总数</span>
        </div>
        <div class="stat-card card">
          <span class="stat-value">{{ stats.completedProjects }}</span>
          <span class="stat-label">已完成</span>
        </div>
        <div class="stat-card card">
          <span class="stat-value">{{ stats.totalMilestones }}</span>
          <span class="stat-label">里程碑数</span>
        </div>
        <div class="stat-card card">
          <span class="stat-value">{{ stats.completedMilestones }}</span>
          <span class="stat-label">已完成里程碑</span>
        </div>
      </div>
    </div>

    <div class="actions-section">
      <button class="btn btn-secondary btn-block" @click="handleSignOut">
        退出登录
      </button>
    </div>
  </div>
</template>

<script>
import { supabase, signOut } from '../services/supabase.js'
import { userStore } from '../store/user.js'

export default {
  name: 'ProfileView',
  data() {
    return {
      email: '',
      joinedDate: '',
      stats: {
        totalProjects: 0,
        completedProjects: 0,
        totalMilestones: 0,
        completedMilestones: 0
      }
    }
  },
  computed: {
    avatarLetter() {
      return (this.email || '?')[0].toUpperCase()
    }
  },
  async created() {
    this.email = userStore.user?.email || '未登录'

    if (userStore.user?.created_at) {
      const d = new Date(userStore.user.created_at)
      this.joinedDate = `${d.getFullYear()} 年 ${d.getMonth() + 1} 月`
    }

    await this.loadStats()
  },
  methods: {
    async loadStats() {
      const userId = userStore.user?.id
      if (!userId) return

      try {
        const { data: projects } = await supabase
          .from('projects')
          .select('*, milestones!inner(*)')
          .eq('user_id', userId)

        if (projects) {
          this.stats.totalProjects = projects.length
          this.stats.completedProjects = projects.filter(p => p.status === 'completed').length
          this.stats.totalMilestones = projects.reduce((sum, p) => sum + (p.milestones?.length || 0), 0)
          this.stats.completedMilestones = projects.reduce((sum, p) => {
            return sum + (p.milestones?.filter(m => m.status === 'completed').length || 0)
          }, 0)
        }
      } catch (e) {
        console.error('加载统计失败:', e)
      }
    },

    async handleSignOut() {
      await signOut()
      userStore.clear()
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.profile-card {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
}

.profile-avatar {
  flex-shrink: 0;
}

.avatar-text {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-primary);
  color: var(--color-text-inverse);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-xl);
  font-weight: 700;
}

.profile-info {
  flex: 1;
}

.profile-email {
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.profile-joined {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.stats-section {
  margin-top: var(--space-lg);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-sm);
}

.stat-card {
  text-align: center;
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.stat-value {
  font-size: var(--font-size-2xl);
  font-weight: 800;
  color: var(--color-primary);
}

.stat-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
}

.actions-section {
  margin-top: var(--space-lg);
}
</style>
