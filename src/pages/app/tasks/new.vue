<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import { useTaskBoardStore, type TaskPriority } from '/@src/stores/task-board'
import { useMatterStore } from '/@src/stores/matter-store'

const pageTitle = useVueroContext<string>('page-title')

const router = useRouter()
const route = useRoute()
const taskBoardStore = useTaskBoardStore()
const matterStore = useMatterStore()

const form = reactive({
  title: '',
  matterId: '',
  assignee: '',
  dueDate: '',
  description: '',
  priority: 'Medium' as TaskPriority,
})

const matterOptions = computed(() =>
  matterStore.matters.map(matter => ({
    value: matter.id,
    label: matter.title,
  })),
)

const canSubmit = computed(
  () => form.title && form.matterId && form.assignee && form.dueDate,
)

onMounted(() => {
  pageTitle.value = 'Create Task'
  const presetMatter = route.query.matterId as string | undefined
  if (presetMatter && matterOptions.value.some(option => option.value === presetMatter)) {
    form.matterId = presetMatter
  }
  else if (matterOptions.value.length > 0) {
    form.matterId = matterOptions.value[0].value
  }
  const presetAssignee = (route.query.assignee as string | undefined) ?? ''
  form.assignee = presetAssignee
})

function handleSubmit() {
  if (!canSubmit.value) return
  const matter = matterStore.findMatter(form.matterId)
  const task = taskBoardStore.createTask({
    title: form.title,
    matterId: form.matterId,
    matter: matter?.title ?? 'Untitled matter',
    assignee: form.assignee,
    due: form.dueDate,
    priority: form.priority,
  })
  router.push('/app/tasks')
}

function handleCancel() {
  router.push('/app/tasks')
}
</script>

<template>
  <section>
    <VCard>
      <form @submit.prevent="handleSubmit">
        <div class="columns is-multiline">
          <div class="column is-8">
            <VField label="Task title">
              <VControl>
                <VInput
                  v-model="form.title"
                  placeholder="Describe the action required"
                  required
                />
              </VControl>
            </VField>
          </div>
          <div class="column is-4">
            <VField label="Priority">
              <VControl>
                <VSelect v-model="form.priority">
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </VSelect>
              </VControl>
            </VField>
          </div>
          <div class="column is-6">
            <VField label="Matter">
              <VControl>
                <VSelect v-model="form.matterId" required>
                  <option value="" disabled>Select matter</option>
                  <option
                    v-for="option in matterOptions"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </option>
                </VSelect>
              </VControl>
            </VField>
          </div>
          <div class="column is-3">
            <VField label="Assignee">
              <VControl>
                <VInput
                  v-model="form.assignee"
                  placeholder="Person responsible"
                  required
                />
              </VControl>
            </VField>
          </div>
          <div class="column is-3">
            <VField label="Due date">
              <VControl>
                <VInput
                  v-model="form.dueDate"
                  type="date"
                  required
                />
              </VControl>
            </VField>
          </div>
          <div class="column is-12">
            <VField label="Description">
              <VControl>
                <VTextarea
                  v-model="form.description"
                  rows="4"
                  placeholder="Include context, dependencies or instructions"
                />
              </VControl>
            </VField>
          </div>
        </div>
        <div class="is-flex is-justify-content-flex-end mt-4">
          <VButton
            class="mr-3"
            type="button"
            @click="handleCancel"
          >
            Cancel
          </VButton>
          <VButton
            type="submit"
            color="primary"
            :disabled="!canSubmit"
          >
            Create task
          </VButton>
        </div>
      </form>
    </VCard>
  </section>
</template>

