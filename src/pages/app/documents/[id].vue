<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useDocumentStore } from '/@src/stores/document-store'
import { useMatterStore } from '/@src/stores/matter-store'

const route = useRoute()
const router = useRouter()
const documentStore = useDocumentStore()
const matterStore = useMatterStore()

const pageTitle = useVueroContext<string>('page-title')
const documentId = computed(() => {
  const params = route.params as Record<string, string | string[] | undefined>
  const rawId = params.id
  return Array.isArray(rawId) ? rawId[0] : rawId
})

const record = computed(() => {
  if (!documentId.value) return undefined
  return documentStore.findDocument(documentId.value)
})

const matter = computed(() => {
  if (!record.value) return undefined
  return matterStore.findMatter(record.value.matterId)
})

const activities = computed(() =>
  record.value ? documentStore.activitiesFor(record.value.id) : [],
)

const workflowStage = computed(() => {
  if (!record.value) return []
  const status = record.value.status
  return [
    {
      label: 'Draft',
      state: ['Draft'].includes(status) ? 'current' : 'completed',
      description: 'Author is preparing the draft',
    },
    {
      label: 'Review',
      state: ['In Review', 'Awaiting Partner', 'Changes Requested', 'Filed', 'Executed'].includes(status)
        ? status === 'In Review'
          ? 'current'
          : 'completed'
        : 'pending',
      description: 'Team review in progress',
    },
    {
      label: 'Partner Approval',
      state: ['Awaiting Partner', 'Changes Requested'].includes(status)
        ? 'current'
        : ['Filed', 'Executed'].includes(status)
          ? 'completed'
          : 'pending',
      description: ['Awaiting Partner', 'Changes Requested'].includes(status)
        ? 'Pending signature / feedback'
        : 'Partner sign-off recorded',
    },
    {
      label: 'Execution',
      state: ['Filed', 'Executed'].includes(status) ? 'completed' : 'pending',
      description: ['Filed', 'Executed'].includes(status)
        ? 'Final copy stored'
        : 'Execution outstanding',
    },
  ]
})

function statusTagColor(status: string) {
  if (status === 'Awaiting Partner') return 'warning'
  if (status === 'Changes Requested') return 'danger'
  if (status === 'Executed' || status === 'Filed') return 'success'
  if (status === 'In Review') return 'info'
  return 'info'
}

function handleApprove() {
  if (!record.value) return
  documentStore.advanceWorkflow(record.value.id, 'approve')
}

function handleRequestChanges() {
  if (!record.value) return
  documentStore.advanceWorkflow(record.value.id, 'changes')
}

function handleExecute() {
  if (!record.value) return
  documentStore.advanceWorkflow(record.value.id, 'execute')
}

function goToMatter() {
  if (!record.value) return
  router.push(`/app/matters/${record.value.matterId}`)
}

function formatTimestamp(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(() => {
  if (record.value) {
    pageTitle.value = `Document • ${record.value.id}`
  }
})

watch(
  () => record.value?.id,
  (id) => id && (pageTitle.value = `Document • ${id}`),
)
</script>

<route lang="json">
{
  "meta": {
    "requiresAuth": true
  }
}
</route>

<template>
  <section class="document-detail">
    <div
      v-if="record"
      class="columns"
    >
      <div class="column is-8">
        <VCard>
          <div class="is-flex is-justify-content-space-between is-align-items-start">
            <div>
              <p class="is-size-7 has-text-grey">Document</p>
              <h2 class="is-size-4 has-text-weight-semibold">{{ record.name }}</h2>
              <p class="is-size-7 has-text-grey mt-2">
                Version v{{ record.version }} • {{ record.updatedAt }}
              </p>
              <p class="is-size-7 has-text-grey mt-1">
                Linked matter:
                <RouterLink class="has-text-primary" :to="`/app/matters/${record.matterId}`">
                  {{ record.matter }}
                </RouterLink>
              </p>
            </div>
            <VTag :color="statusTagColor(record.status)" rounded>{{ record.status }}</VTag>
          </div>

          <div class="preview-area">
            <VPlaceloadWrap>
              <VPlaceload width="100%" height="220" />
            </VPlaceloadWrap>
          </div>
        </VCard>

        <VCard class="mt-5">
          <template #header>
            <div class="is-flex is-justify-content-space-between is-align-items-center">
              <h4 class="is-size-5 has-text-weight-semibold">Activity</h4>
              <VButton icon="lucide:download-cloud">
                Export audit trail
              </VButton>
            </div>
          </template>
          <div class="activity-feed">
            <div
              v-for="item in activities"
              :key="item.timestamp"
              class="activity-item"
            >
              <div class="activity-avatar">
                <VAvatar
                  size="small"
                  color="primary"
                  :initials="
                    item.actor ?? 'System'
                      .split(' ')
                      .map((part: string) => part?.[0] ?? '')
                      .join('')
                  "
                />
              </div>
              <div>
                <p class="is-size-6 has-text-weight-semibold">{{ item.actor }}</p>
                <p class="is-size-7">{{ item.action }}</p>
                <p class="is-size-7 has-text-grey">{{ formatTimestamp(item.timestamp) }}</p>
              </div>
            </div>
            <div
              v-if="activities.length === 0"
              class="activity-item"
            >
              <p class="is-size-7 has-text-grey">
                This document has no activity yet. Approvals and comments will appear here.
              </p>
            </div>
          </div>
        </VCard>
      </div>

      <div class="column is-4">
        <VCard>
          <h4 class="is-size-6 has-text-weight-semibold mb-3">Workflow</h4>
          <ul class="workflow-steps">
            <li
              v-for="step in workflowStage"
              :key="step.label"
              :class="step.state"
            >
              <VIcon :icon="step.state === 'completed' ? 'lucide:check-circle' : step.state === 'current' ? 'lucide:loader-circle' : 'lucide:circle'" />
              <div>
                <p class="is-size-6 has-text-weight-semibold">{{ step.label }}</p>
                <p class="is-size-7 has-text-grey">{{ step.description }}</p>
              </div>
            </li>
          </ul>
        </VCard>

        <VCard class="mt-5">
          <h4 class="is-size-6 has-text-weight-semibold mb-3">Actions</h4>
          <div class="buttons is-flex is-flex-direction-column">
            <VButton
              icon="lucide:stamp"
              color="primary"
              block
              @click="handleApprove"
            >
              Approve
            </VButton>
            <VButton
              icon="lucide:undo-2"
              block
              @click="handleRequestChanges"
            >
              Request changes
            </VButton>
            <VButton
              icon="lucide:share"
              block
              @click="handleExecute"
            >
              Secure share
            </VButton>
            <VButton
              icon="lucide:briefcase-business"
              block
              @click="goToMatter"
            >
              Open matter
            </VButton>
          </div>
        </VCard>
      </div>
    </div>

    <div v-else>
      <VCard>
        <VPlaceholderSection
          title="Document not found"
          subtitle="Return to the library and pick another item from the list."
        >
          <VButton color="primary" @click="router.push('/app/documents')">
            Back to documents
          </VButton>
        </VPlaceholderSection>
      </VCard>
    </div>
  </section>
</template>

<style scoped lang="scss">
.preview-area {
  margin-top: 2rem;
  border: 1px dashed color-mix(in oklab, var(--muted-grey), transparent 30%);
  border-radius: 12px;
  padding: 1.25rem;
  background: color-mix(in oklab, var(--muted-grey), transparent 85%);
}

.activity-feed {
  display: grid;
  row-gap: 1.2rem;
}

.activity-item {
  display: grid;
  grid-template-columns: 48px 1fr;
  column-gap: 1rem;
  align-items: center;
}

.activity-avatar {
  display: flex;
  justify-content: center;
}

.workflow-steps {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  row-gap: 1rem;

  li {
    display: grid;
    grid-template-columns: 28px 1fr;
    column-gap: 0.75rem;
    align-items: center;

    &.completed {
      color: var(--success);
    }

    &.current {
      color: var(--warning);
    }

    svg {
      width: 20px;
      height: 20px;
    }
  }
}
</style>

