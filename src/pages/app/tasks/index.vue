<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import type { VTagColor } from '/@src/components/base/VTag.vue'
import { useTaskBoardStore } from '/@src/stores/task-board'
import { useMatterStore } from '/@src/stores/matter-store'

const pageTitle = useVueroContext<string>('page-title')
const router = useRouter()
const taskBoardStore = useTaskBoardStore()
const matterStore = useMatterStore()

const filters = reactive({
  matter: 'all',
  assignee: 'all',
})

const matterOptions = computed(() => [
  { value: 'all', label: 'Matter: All' },
  ...matterStore.matters.map(matter => ({
    value: matter.id,
    label: `Matter: ${matter.title}`,
  })),
])

const assigneeOptions = computed(() => {
  const names = new Set<string>()
  taskBoardStore.board.forEach(column =>
    column.tasks.forEach(task => names.add(task.assignee)),
  )
  return ['all', 'me', ...Array.from(names)]
})

const board = computed(() =>
  taskBoardStore.board.map(column => ({
    ...column,
    tasks: column.tasks.filter(task => {
      const matchesMatter =
        filters.matter === 'all' || task.matterId === filters.matter

      const matchesAssignee =
        filters.assignee === 'all'
          ? true
          : filters.assignee === 'me'
            ? task.assignee.toLowerCase().includes('lim')
            : task.assignee === filters.assignee

      return matchesMatter && matchesAssignee
    }),
  })),
)

const overdueCount = computed(() => taskBoardStore.overdueTasks.length)

function priorityColor(priority: string): VTagColor {
  if (priority === 'Critical') return 'danger'
  if (priority === 'High') return 'warning'
  if (priority === 'Medium') return 'info'
  return 'success'
}

function formatDueDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-MY', {
    day: '2-digit',
    month: 'short',
  })
}

function handleNewTask() {
  const query =
    filters.matter !== 'all'
      ? {
          matterId: filters.matter,
          matter: matterStore.findMatter(filters.matter)?.title,
        }
      : {}
  router.push({ path: '/app/tasks/new', query })
}

onMounted(() => {
  pageTitle.value = 'Task Board'
})
</script>

<template>
  <section class="task-board">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-5">
      <div class="is-flex is-align-items-center">
        <VControl class="mr-3">
          <VSelect v-model="filters.matter">
            <option
              v-for="option in matterOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </VSelect>
        </VControl>
        <VControl>
          <VSelect v-model="filters.assignee">
            <option
              v-for="option in assigneeOptions"
              :key="option"
              :value="option"
            >
              {{ option === 'all' ? 'Assignee: All' : option === 'me' ? 'Assignee: Me' : option }}
            </option>
          </VSelect>
        </VControl>
      </div>
      <div class="is-flex is-align-items-center gap-3">
        <span class="is-size-7 has-text-grey">
          Overdue tasks: {{ overdueCount }}
        </span>
        <VButton
          icon="lucide:plus"
          color="primary"
          @click="handleNewTask"
        >
          New task
        </VButton>
      </div>
    </div>

    <div class="board-grid">
      <div
        v-for="column in board"
        :key="column.id"
        class="board-column"
      >
        <div class="column-header">
          <VTag :color="column.color" rounded>{{ column.name }}</VTag>
          <span class="is-size-7 has-text-grey">{{ column.tasks.length }} items</span>
        </div>
        <div class="column-body">
          <TransitionGroup name="list" tag="div">
            <VCard
              v-for="task in column.tasks"
              :key="task.id"
              class="task-card"
            >
              <div class="is-flex is-justify-content-space-between is-align-items-center mb-2">
                <VTag color="solid" outlined>
                  {{ task.id }}
                </VTag>
                <VTag
                  :color="priorityColor(task.priority)"
                  rounded
                >
                  {{ task.priority }}
                </VTag>
              </div>
              <p class="is-size-6 has-text-weight-semibold mb-1">{{ task.title }}</p>
              <p class="is-size-7 has-text-grey mb-3">{{ task.matter }}</p>
              <div class="is-flex is-align-items-center is-justify-content-space-between">
                <div class="is-flex is-align-items-center">
                  <VAvatar
                    size="small"
                    color="primary"
                    :initials="
                      task.assignee
                        .split(' ')
                        .map((part: string) => part?.[0] ?? '')
                        .join('')
                    "
                  />
                  <span class="is-size-7 ml-2">{{ task.assignee }}</span>
                </div>
                <span class="is-size-7 has-text-weight-semibold">{{ formatDueDate(task.due) }}</span>
              </div>
            </VCard>
          </TransitionGroup>
          <div
            v-if="column.tasks.length === 0"
            class="has-text-grey is-size-7 has-text-centered py-4"
          >
            No tasks in this stage for the selected filters.
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.board-grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
}

.board-column {
  display: flex;
  flex-direction: column;
  background: color-mix(in oklab, var(--fade-grey), transparent 90%);
  border-radius: 16px;
  padding: 1.25rem;
  min-height: 480px;
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.column-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.task-card {
  cursor: grab;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.25s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>

