<template>
  <span class="category-badge" :style="badgeStyle">{{ label }}</span>
</template>

<script>
const CATEGORY_CONFIG = {
  '学习成长': { color: '#6C63FF', bg: '#EEEAFF' },
  '创作开发': { color: '#FF9800', bg: '#FFF3E0' },
  '健康运动': { color: '#4CAF50', bg: '#E8F5E9' }
}

export default {
  name: 'CategoryBadge',
  props: {
    category: { type: String, default: '' }
  },
  computed: {
    label() {
      return this.category || '未分类'
    },
    badgeStyle() {
      const config = CATEGORY_CONFIG[this.category]
      if (config) {
        return { background: config.bg, color: config.color }
      }
      return { background: '#F0F0F5', color: '#7A7A8A' }
    }
  }
}
</script>

<style scoped>
.category-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: 600;
  white-space: nowrap;
  line-height: 1.6;
}
</style>
