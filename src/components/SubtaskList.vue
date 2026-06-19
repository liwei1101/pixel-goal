<template>
  <div class="subtask-list">
    <div
      v-for="subtask in subtasks"
      :key="subtask.id || subtask._tempId"
      class="subtask-item"
    >
      <label class="subtask-checkbox">
        <input
          type="checkbox"
          :checked="subtask.is_done"
          @change="toggleSubtask(subtask)"
        />
        <span class="checkmark"></span>
      </label>
      <span
        class="subtask-name"
        :class="{ done: subtask.is_done }"
        @dblclick="editSubtask(subtask)"
      >
        {{ subtask.name }}
      </span>
      <button
        class="subtask-delete"
        @click="$emit('delete-subtask', subtask)"
        title="删除"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <div class="add-subtask">
      <input
        v-model="newSubtaskName"
        class="input add-subtask-input"
        placeholder="添加子任务..."
        @keyup.enter="addSubtask"
      />
      <button
        class="btn btn-sm btn-primary"
        :disabled="!newSubtaskName.trim()"
        @click="addSubtask"
      >
        添加
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SubtaskList',
  props: {
    subtasks: { type: Array, required: true }
  },
  emits: ['toggle-subtask', 'add-subtask', 'edit-subtask', 'delete-subtask'],
  data() {
    return {
      newSubtaskName: ''
    }
  },
  methods: {
    addSubtask() {
      const name = this.newSubtaskName.trim()
      if (!name) return
      this.$emit('add-subtask', name)
      this.newSubtaskName = ''
    },

    toggleSubtask(subtask) {
      this.$emit('toggle-subtask', subtask)
    },

    editSubtask(subtask) {
      const newName = prompt('编辑子任务名称：', subtask.name)
      if (newName && newName.trim()) {
        this.$emit('edit-subtask', subtask, newName.trim())
      }
    }
  }
}
</script>

<style scoped>
.subtask-list {
  padding: var(--space-sm) 0;
}

.subtask-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 6px 0;
  animation: fadeIn 0.2s ease;
}

.subtask-checkbox {
  position: relative;
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  cursor: pointer;
}

.subtask-checkbox input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  width: 100%;
  height: 100%;
}

.checkmark {
  position: absolute;
  top: 0;
  left: 0;
  width: 22px;
  height: 22px;
  border: 2px solid var(--color-border);
  border-radius: 4px;
  transition: all var(--transition-fast);
}

.subtask-checkbox input:checked ~ .checkmark {
  background: var(--color-success);
  border-color: var(--color-success);
}

.subtask-checkbox input:checked ~ .checkmark::after {
  content: '';
  position: absolute;
  left: 6px;
  top: 2px;
  width: 6px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.subtask-name {
  flex: 1;
  font-size: var(--font-size-sm);
  color: var(--color-text);
  cursor: text;
}

.subtask-name.done {
  color: var(--color-text-muted);
  text-decoration: line-through;
}

.subtask-delete {
  opacity: 0;
  transition: opacity var(--transition-fast);
  color: var(--color-text-muted);
  padding: 4px;
  min-width: 28px;
  min-height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.subtask-item:hover .subtask-delete {
  opacity: 1;
}

.subtask-delete:hover {
  color: var(--color-danger);
}

.add-subtask {
  display: flex;
  gap: var(--space-sm);
  margin-top: var(--space-sm);
}

.add-subtask-input {
  flex: 1;
  font-size: var(--font-size-sm);
  padding: 8px 12px;
  min-height: 36px;
}
</style>
