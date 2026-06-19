<template>
  <div class="streak-badge" :class="badgeClass">
    <div class="streak-icon">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    </div>
    <div class="streak-info">
      <span class="streak-count">{{ count }}</span>
      <span class="streak-label">天连续</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StreakBadge',
  props: {
    count: { type: Number, default: 0 }
  },
  computed: {
    badgeClass() {
      if (this.count >= 30) return 'streak-legendary'
      if (this.count >= 14) return 'streak-gold'
      if (this.count >= 7) return 'streak-silver'
      if (this.count >= 3) return 'streak-bronze'
      return ''
    }
  }
}
</script>

<style scoped>
.streak-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-full);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
  transition: all var(--transition-normal);
}

.streak-icon {
  color: var(--color-text-muted);
}

.streak-info {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.streak-count {
  font-size: var(--font-size-lg);
  font-weight: 800;
  line-height: 1;
}

.streak-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
  font-weight: 500;
}

/* 等级样式 */
.streak-bronze {
  border-color: #CD7F32;
}
.streak-bronze .streak-icon {
  color: #CD7F32;
}
.streak-bronze .streak-count {
  color: #CD7F32;
}

.streak-silver {
  border-color: #C0C0C0;
}
.streak-silver .streak-icon {
  color: #C0C0C0;
}
.streak-silver .streak-count {
  color: #9E9E9E;
}

.streak-gold {
  border-color: #FFD700;
}
.streak-gold .streak-icon {
  color: #FFD700;
}
.streak-gold .streak-count {
  color: #FFD700;
}

.streak-legendary {
  border-color: #FF6B6B;
  box-shadow: 0 0 12px rgba(255, 107, 107, 0.3);
}
.streak-legendary .streak-icon {
  color: #FF6B6B;
  animation: pulse 1.5s ease infinite;
}
.streak-legendary .streak-count {
  color: #FF6B6B;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.15); }
}
</style>
