<template>
  <div class="milestone-card card" :class="{ completed: milestone.status === 'completed' }">
    <div class="milestone-header" @click="expanded = !expanded">
      <div class="milestone-status-dot" :class="milestone.status"></div>
      <button class="btn-complete-milestone" @click.stop="completeMilestone" title="完成">OK</button>
      <div class="milestone-info">
        <h4 class="milestone-name">{{ milestone.name }}</h4>
        <span class="milestone-meta">
          {{ statusText }}
          <span v-if="milestone.target_date"> · {{ milestone.target_date }}</span>
        </span>
      </div>
      <div class="milestone-progress" v-if="milestone.subtasks && milestone.subtasks.length > 0">
        <span class="progress-text">{{ doneCount }}/{{ milestone.subtasks.length }}</span>
      </div>
      <svg
        class="milestone-chevron"
        :class="{ open: expanded }"
        xmlns="http://www.w3.org/2000/svg"
        width="20" height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    </div>

    <div v-if="expanded" class="milestone-body">
      <p v-if="milestone.description" class="milestone-desc">{{ milestone.description }}</p>
      <SubtaskList
        v-if="milestone.subtasks"
        :subtasks="milestone.subtasks"
        @toggle-subtask="handleToggleSubtask"
        @add-subtask="handleAddSubtask"
        @edit-subtask="handleEditSubtask"
        @delete-subtask="handleDeleteSubtask"
      />
    </div>
  </div>
</template>

<script>
import SubtaskList from './SubtaskList.vue'

export default {
  name: 'MilestoneCard',
  components: { SubtaskList },
  props: {
    milestone: { type: Object, required: true }
  },
  emits: ['toggle-subtask', 'add-subtask', 'edit-subtask', 'delete-subtask'],
  data() {
    return {
      expanded: false
    }
  },
  computed: {
    doneCount() {
      if (!this.milestone.subtasks) return 0
      return this.milestone.subtasks.filter(s => s.is_done).length
    },
    statusText() {
      const map = { pending: '未开始', in_progress: '进行中', completed: '已完成' }
      return map[this.milestone.status] || this.milestone.status
    }
  },
  methods: {
    completeMilestone() {
      this.$emit("complete-milestone", this.milestone);
    },
    handleToggleSubtask(subtask) {
      this.$emit('toggle-subtask', this.milestone, subtask)
    },
    handleAddSubtask(name) {
      this.$emit('add-subtask', this.milestone, name)
    },
    handleEditSubtask(subtask, newName) {
      this.$emit('edit-subtask', this.milestone, subtask, newName)
    },
    handleDeleteSubtask(subtask) {
      this.$emit('delete-subtask', this.milestone, subtask)
    }
  }
}
</script>

<style scoped>
.milestone-card {
  padding: var(--space-md);
  transition: all var(--transition-normal);
  border-left: 3px solid var(--color-border);
}

.milestone-card.completed {
  border-left-color: var(--color-success);
  opacity: 0.8;
}

.milestone-header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.milestone-status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--color-text-muted);
}

.milestone-status-dot.pending {
  background: var(--color-text-muted);
}

.milestone-status-dot.in_progress {
  background: var(--color-warning);
}

.milestone-status-dot.completed {
  background: var(--color-success);
}

.milestone-info {
  flex: 1;
  min-width: 0;
}

.milestone-name {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.milestone-meta {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
  margin-top: 2px;
  display: block;
}

.milestone-progress {
  flex-shrink: 0;
}

.progress-text {
  font-size: var(--font-size-xs);
  font-weight: 600;
  color: var(--color-text-secondary);
  background: var(--color-bg-input);
  padding: 2px 8px;
  border-radius: var(--radius-full);
}

.milestone-chevron {
  flex-shrink: 0;
  color: var(--color-text-muted);
  transition: transform var(--transition-fast);
}

.milestone-chevron.open {
  transform: rotate(180deg);
}

.milestone-body {
  padding-top: var(--space-md);
  border-top: 1px solid var(--color-border-light);
  margin-top: var(--space-md);
}

.milestone-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-sm);
}
.btn-complete-milestone { width: 32px; height: 32px; border-radius: 50%; background: var(--color-success); color: white; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; cursor: pointer; transition: all var(--transition-fast); border: none; margin-right: var(--space-sm); }
.btn-complete-milestone:hover { transform: scale(1.15); box-shadow: 0 2px 8px rgba(76, 175, 80, 0.4); }
.milestone-card.completed .btn-complete-milestone { opacity: 0.5; pointer-events: none; }
</style>
