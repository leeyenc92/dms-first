<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import type { VTabsItem } from '/@src/components/base/VTabs.vue'
import { useMatterStore } from '/@src/stores/matter-store'
import { useDocumentStore } from '/@src/stores/document-store'
import { useTaskBoardStore } from '/@src/stores/task-board'

const route = useRoute()
const router = useRouter()
const matterStore = useMatterStore()
const documentStore = useDocumentStore()
const taskBoardStore = useTaskBoardStore()

const pageTitle = useVueroContext<string>('page-title')
const tabs = ref<VTabsItem[]>([
  {
    label: 'Summary',
    value: 'summary',
    icon: 'lucide:layout-dashboard',
  },
  {
    label: 'Documents',
    value: 'documents',
    icon: 'lucide:folder-kanban',
  },
  {
    label: 'Tasks',
    value: 'tasks',
    icon: 'lucide:list-checks',
  },
  {
    label: 'Timeline',
    value: 'timeline',
    icon: 'lucide:history',
  },
])

const activeTab = ref(tabs.value[0]?.value ?? 'summary')
const matterId = computed(() => {
  const params = route.params as Record<string, string | string[] | undefined>
  const rawId = params.id || params['id']
  const id = Array.isArray(rawId) ? rawId[0] : rawId
  console.log('Route params:', params, 'Extracted ID:', id)
  return id
})

const matter = computed(() => {
  if (!matterId.value) {
    return undefined
  }
  const found = matterStore.findMatter(matterId.value)
  return found
})

const matterDocuments = computed(() => {
  if (!matter.value) return []
  if (!documentStore.documents || documentStore.documents.length === 0) return []
  return documentStore.documents.filter(document => document.matterId === matter.value?.id)
})

const matterTasks = computed(() => {
  if (!matter.value) return []
  if (!taskBoardStore.board || taskBoardStore.board.length === 0) return []
  return taskBoardStore.board.flatMap(column =>
    (column.tasks || [])
      .filter(task => task.matterId === matter.value?.id)
      .map(task => ({
        ...task,
        column: column.name,
      })),
  )
})

const matterActivities = computed(() => {
  if (!matter.value) return []
  if (!matterStore.activities || matterStore.activities.length === 0) return []
  return matterStore.activities.filter(activity => activity.matterId === matter.value?.id)
})

const recentActivities = computed(() => {
  return [...matterActivities.value]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5)
})

const daysActive = computed(() => {
  if (!matter.value?.openedOn) return 0
  try {
    // Parse "02 Oct 2025" format
    const parts = matter.value.openedOn.split(' ')
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10)
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const month = monthNames.indexOf(parts[1])
      const year = parseInt(parts[2], 10)
      if (month !== -1 && !isNaN(day) && !isNaN(year)) {
        const opened = new Date(year, month, day)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        opened.setHours(0, 0, 0, 0)
        const diffTime = Math.abs(today.getTime() - opened.getTime())
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return diffDays
      }
    }
  } catch (e) {
    console.warn('Failed to parse openedOn date:', matter.value.openedOn, e)
  }
  return 0
})

const teamSize = computed(() => {
  if (!matter.value) return 0
  return 1 + (matter.value.associates?.length || 0)
})

const completedDocuments = computed(() => {
  if (!matterDocuments.value || matterDocuments.value.length === 0) return 0
  return matterDocuments.value.filter(doc => doc?.status && ['Executed', 'Filed'].includes(doc.status)).length
})

const pendingTasks = computed(() => {
  if (!matterTasks.value || matterTasks.value.length === 0) return 0
  return matterTasks.value.filter(task => task?.column && task.column !== 'Completed').length
})

const approvalsNeeded = computed(() => {
  if (!matterDocuments.value || matterDocuments.value.length === 0) return 0
  return matterDocuments.value.filter(doc => doc?.status && doc.status === 'Awaiting Partner').length
})

const sortedActivities = computed(() =>
  [...matterActivities.value].sort((a, b) =>
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  ),
)

const isDev = computed(() => import.meta.env.DEV)

const associateAvatars = computed(() => {
  if (!matter.value?.associates) return []
  return matter.value.associates.map((name: string) => ({
    initials: name
      .split(' ')
      .map((part: string) => part?.[0] ?? '')
      .join(''),
  }))
})

const partnerInitials = computed(() => {
  if (!matter.value?.partner) return ''
  return matter.value.partner
    .split(' ')
    .map((n: string) => n[0] ?? '')
    .join('')
})

function getInitials(name: string) {
  if (!name) return ''
  return name
    .split(' ')
    .map((n: string) => n[0] ?? '')
    .join('')
}

function getPaymentStatusColor(status: string) {
  if (status === 'Fully Paid') return 'success'
  if (status === 'Partially Paid') return 'warning'
  return 'danger'
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

function getOutstandingClass(outstanding: number) {
  return outstanding > 0 ? 'has-text-danger has-text-weight-semibold' : 'has-text-success'
}

// Removed auto-redirect to allow debugging
// watchEffect(() => {
//   if (!matter.value && matterId.value) {
//     router.replace('/app/matters')
//   }
// })

function handleUploadDocument() {
  if (!matter.value) return
  router.push({
    path: '/app/documents/upload',
    query: {
      matterId: matter.value.id,
      matter: matter.value.title,
    },
  })
}

function handleAddTask() {
  if (!matter.value) return
  router.push({
    path: '/app/tasks/new',
    query: {
      matterId: matter.value.id,
      matter: matter.value.title,
    },
  })
}

function formatDateTime(value: string) {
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

function formatDue(value: string | undefined) {
  if (!value) return '—'
  try {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleDateString('en-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch (e) {
    return value
  }
}

function getDocumentStatusColor(status: string) {
  if (status === 'Executed' || status === 'Filed') return 'success'
  if (status === 'Awaiting Partner' || status === 'In Review') return 'warning'
  if (status === 'Changes Requested') return 'danger'
  return 'info'
}

function getTaskPriorityColor(priority: string) {
  if (priority === 'Critical') return 'danger'
  if (priority === 'High') return 'warning'
  if (priority === 'Medium') return 'info'
  return 'success'
}

function getTaskColumnColor(columnName: string) {
  if (columnName === 'Completed') return 'success'
  if (columnName === 'For Review') return 'primary'
  if (columnName === 'In Progress') return 'warning'
  return 'info'
}

function isTaskOverdue(dueDate: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  return due < today
}

onMounted(() => {
  console.log('Matter Detail Page Mounted')
  console.log('Route params:', route.params)
  console.log('Matter ID:', matterId.value)
  console.log('Matter found:', matter.value)
  console.log('All matters in store:', matterStore.matters)
  console.log('All documents:', documentStore.documents)
  console.log('All tasks:', taskBoardStore.board)
  
  if (matter.value) {
    pageTitle.value = `Matter • ${matter.value.id}`
  } else {
    console.warn('Matter not found for ID:', matterId.value)
  }
})

watch(
  () => matter.value?.id,
  (id) => {
    if (id) {
      pageTitle.value = `Matter • ${id}`
    }
  },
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
  <section class="matter-detail">
    <!-- Debug Info - Remove in production -->
    <VCard
      v-if="isDev"
      class="mb-4 has-background-light"
    >
      <p class="is-size-7">
        <strong>Debug:</strong> Matter ID: {{ matterId }} | 
        Matter Found: {{ matter ? 'Yes' : 'No' }} | 
        Matters in store: {{ matterStore.matters?.length || 0 }} | 
        Documents: {{ documentStore.documents?.length || 0 }} | 
        Tasks: {{ taskBoardStore.board?.flatMap(c => c.tasks).length || 0 }}
      </p>
    </VCard>
    
    <div
      v-if="matter"
      class="columns mb-5"
    >
      <div class="column is-9">
        <VCard class="matter-header">
          <div class="is-flex is-justify-content-space-between is-align-items-start">
            <div>
              <p class="is-size-7 has-text-grey">Matter ID</p>
              <h2 class="is-size-3 has-text-weight-semibold">{{ matter?.id }}</h2>
              <p class="is-size-6 has-text-grey mt-2">{{ matter?.title }}</p>
            </div>
            <div class="is-flex">
              <VTag color="warning" rounded class="mr-2">{{ matter?.status }}</VTag>
              <VTag color="primary" rounded>{{ matter?.stage }}</VTag>
            </div>
          </div>

          <div class="columns is-multiline mt-4">
            <div class="column is-3">
              <p class="is-size-7 has-text-grey">Client</p>
              <p class="is-size-6 has-text-weight-semibold">{{ matter?.client }}</p>
            </div>
            <div class="column is-3">
              <p class="is-size-7 has-text-grey">Partner</p>
              <p class="is-size-6 has-text-weight-semibold">{{ matter?.partner }}</p>
            </div>
            <div class="column is-3">
              <p class="is-size-7 has-text-grey">Team</p>
              <div class="is-flex is-align-items-center">
                <VAvatarStack
                  v-if="matter?.associates?.length"
                  size="small"
                  :avatars="associateAvatars"
                />
              </div>
            </div>
            <div class="column is-3">
              <p class="is-size-7 has-text-grey">Opened</p>
              <p class="is-size-6">{{ matter?.openedOn }}</p>
            </div>
          </div>
        </VCard>
      </div>

      <div class="column is-3">
        <VCard class="key-actions">
          <h4 class="is-size-6 has-text-weight-semibold mb-3">Quick Actions</h4>
          <div class="buttons is-flex is-flex-direction-column">
            <VButton
              color="primary"
              icon="lucide:upload-cloud"
              block
              @click="handleUploadDocument"
            >
              Upload document
            </VButton>
            <VButton
              icon="lucide:plus"
              block
              @click="handleAddTask"
            >
              Add task
            </VButton>
            <VButton
              icon="lucide:stamp"
              block
              @click="() => router.push('/app/documents')"
            >
              Request approval
            </VButton>
          </div>
        </VCard>
      </div>
    </div>
    <div v-else>
      <VCard>
        <VPlaceholderSection
          title="Matter not found"
          subtitle="The matter you attempted to view is no longer available. Try selecting another entry from the directory."
        >
          <div class="mb-4 p-4 has-background-light">
            <p class="is-size-7 has-text-grey mb-2">Debug Info:</p>
            <p class="is-size-7">Matter ID from route: <strong>{{ matterId || 'undefined' }}</strong></p>
            <p class="is-size-7">Available matters: <strong>{{ matterStore.matters?.map(m => m.id).join(', ') || 'none' }}</strong></p>
            <p class="is-size-7">Store matters count: <strong>{{ matterStore.matters?.length || 0 }}</strong></p>
          </div>
          <VButton color="primary" @click="router.push('/app/matters')">
            Back to directory
          </VButton>
        </VPlaceholderSection>
      </VCard>
    </div>

    <VCard>
      <VTabs
        v-model:selected="activeTab"
        :tabs="tabs"
        slider
      >
        <template #tab="{ activeValue: tabValue }">
          <div class="mt-5">
            <!-- Debug: Current tab value: {{ tabValue }}, Active tab: {{ activeTab }} -->
            <div v-show="tabValue === 'summary'">
              <div class="columns is-multiline mb-5">
                <div class="column is-3">
                  <VCard class="summary-stat-card">
                    <div class="is-flex is-align-items-center">
                      <VIconBox
                        color="primary"
                        class="is-rounded is-size-6 mr-3"
                      >
                        <VIcon icon="lucide:folder-kanban" />
                      </VIconBox>
                      <div>
                        <p class="is-size-7 has-text-grey">Documents</p>
                        <p class="is-size-4 has-text-weight-semibold">{{ matterDocuments.length }}</p>
                      </div>
                    </div>
                  </VCard>
                </div>
                <div class="column is-3">
                  <VCard class="summary-stat-card">
                    <div class="is-flex is-align-items-center">
                      <VIconBox
                        color="warning"
                        class="is-rounded is-size-6 mr-3"
                      >
                        <VIcon icon="lucide:list-checks" />
                      </VIconBox>
                      <div>
                        <p class="is-size-7 has-text-grey">Tasks</p>
                        <p class="is-size-4 has-text-weight-semibold">{{ matterTasks.length }}</p>
                      </div>
                    </div>
                  </VCard>
                </div>
                <div class="column is-3">
                  <VCard class="summary-stat-card">
                    <div class="is-flex is-align-items-center">
                      <VIconBox
                        color="success"
                        class="is-rounded is-size-6 mr-3"
                      >
                        <VIcon icon="lucide:calendar-clock" />
                      </VIconBox>
                      <div>
                        <p class="is-size-7 has-text-grey">Days Active</p>
                        <p class="is-size-4 has-text-weight-semibold">{{ daysActive }}</p>
                      </div>
                    </div>
                  </VCard>
                </div>
                <div class="column is-3">
                  <VCard class="summary-stat-card">
                    <div class="is-flex is-align-items-center">
                      <VIconBox
                        color="info"
                        class="is-rounded is-size-6 mr-3"
                      >
                        <VIcon icon="lucide:users-round" />
                      </VIconBox>
                      <div>
                        <p class="is-size-7 has-text-grey">Team Size</p>
                        <p class="is-size-4 has-text-weight-semibold">{{ teamSize }}</p>
                      </div>
                    </div>
                  </VCard>
                </div>
              </div>

              <div class="columns is-multiline">
                <div class="column is-6">
                  <VCard>
                    <template #header>
                      <h4 class="is-size-5 has-text-weight-semibold">Matter Overview</h4>
                    </template>
                    <div class="matter-details">
                      <VBlock
                        v-if="matter?.description"
                        title="Scope"
                        :message="matter.description"
                      />
                      <div class="detail-row">
                        <span class="detail-label">Status</span>
                        <VTag color="warning" rounded class="ml-2">{{ matter?.status }}</VTag>
                        <VTag color="primary" rounded class="ml-2">{{ matter?.stage }}</VTag>
                      </div>
                      <div class="detail-row">
                        <span class="detail-label">Practice Group</span>
                        <span class="detail-value">{{ matter?.practice }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="detail-label">Client</span>
                        <span class="detail-value">{{ matter?.client }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="detail-label">Responsible Partner</span>
                        <span class="detail-value">{{ matter?.partner }}</span>
                      </div>
                      <div
                        v-if="matter?.nextDeadline"
                        class="detail-row"
                      >
                        <span class="detail-label">Next Deadline</span>
                        <span class="detail-value has-text-weight-semibold has-text-primary">
                          {{ formatDue(matter.nextDeadline) }}
                        </span>
                      </div>
                      <div class="detail-row">
                        <span class="detail-label">Opened</span>
                        <span class="detail-value">{{ matter?.openedOn }}</span>
                      </div>
                    </div>
                  </VCard>

                  <VCard class="mt-5">
                    <template #header>
                      <h4 class="is-size-5 has-text-weight-semibold">Team Members</h4>
                    </template>
                    <div class="team-list">
                      <div class="team-member">
                        <VAvatar
                          size="small"
                          color="primary"
                          :initials="partnerInitials"
                        />
                        <div class="ml-3">
                          <p class="is-size-6 has-text-weight-semibold">{{ matter?.partner }}</p>
                          <p class="is-size-7 has-text-grey">Partner</p>
                        </div>
                      </div>
                      <div
                        v-for="associate in matter?.associates"
                        :key="associate"
                        class="team-member"
                      >
                        <VAvatar
                          size="small"
                          color="info"
                          :initials="getInitials(associate)"
                        />
                        <div class="ml-3">
                          <p class="is-size-6 has-text-weight-semibold">{{ associate }}</p>
                          <p class="is-size-7 has-text-grey">Associate</p>
                        </div>
                      </div>
                    </div>
                  </VCard>

                  <VCard class="mt-5">
                    <template #header>
                      <h4 class="is-size-5 has-text-weight-semibold">Payment Status</h4>
                    </template>
                    <div class="payment-status-section">
                      <div class="payment-status-header">
                        <VTag
                          :color="getPaymentStatusColor(matter?.paymentStatus || 'Unpaid')"
                          rounded
                          size="medium"
                        >
                          {{ matter?.paymentStatus || 'Unpaid' }}
                        </VTag>
                        <div class="payment-amounts">
                          <div v-if="matter?.totalAmount" class="amount-row">
                            <span class="amount-label">Total Amount:</span>
                            <span class="amount-value">RM {{ formatCurrency(matter.totalAmount) }}</span>
                          </div>
                          <div v-if="matter?.paidAmount !== undefined" class="amount-row">
                            <span class="amount-label">Paid Amount:</span>
                            <span class="amount-value has-text-success">RM {{ formatCurrency(matter.paidAmount) }}</span>
                          </div>
                          <div v-if="matter?.totalAmount && matter?.paidAmount !== undefined" class="amount-row">
                            <span class="amount-label">Outstanding:</span>
                            <span class="amount-value" :class="getOutstandingClass(matter.totalAmount - matter.paidAmount)">
                              RM {{ formatCurrency(matter.totalAmount - matter.paidAmount) }}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div v-if="matter?.totalAmount && matter?.paidAmount !== undefined" class="payment-progress">
                        <div class="progress-bar">
                          <div
                            class="progress-fill"
                            :style="{ width: `${(matter.paidAmount / matter.totalAmount) * 100}%` }"
                            :class="`is-${getPaymentStatusColor(matter?.paymentStatus || 'Unpaid')}`"
                          />
                        </div>
                        <p class="is-size-7 has-text-grey mt-2">
                          {{ Math.round((matter.paidAmount / matter.totalAmount) * 100) }}% paid
                        </p>
                      </div>
                    </div>
                  </VCard>
                </div>
                <div class="column is-6">
                  <VCard>
                    <template #header>
                      <div class="is-flex is-justify-content-space-between is-align-items-center">
                        <h4 class="is-size-5 has-text-weight-semibold">Recent Activity</h4>
                        <RouterLink
                          class="is-size-7 has-text-primary"
                          :to="`/app/matters/${matter?.id}?tab=timeline`"
                        >
                          View all
                        </RouterLink>
                      </div>
                    </template>
                    <ul class="timeline">
                      <li
                        v-for="activity in recentActivities"
                        :key="activity.timestamp"
                      >
                        <span class="timeline-time">
                          {{ formatDateTime(activity.timestamp) }}
                        </span>
                        <span class="timeline-summary">
                          <strong>{{ activity.actor }}</strong> — {{ activity.summary }}
                        </span>
                      </li>
                      <li v-if="recentActivities.length === 0">
                        <span class="timeline-summary has-text-grey">
                          No activity recorded yet. Upload a document or assign a task to get started.
                        </span>
                      </li>
                    </ul>
                  </VCard>

                  <VCard class="mt-5">
                    <template #header>
                      <h4 class="is-size-5 has-text-weight-semibold">Quick Stats</h4>
                    </template>
                    <div class="quick-stats">
                      <div class="stat-item">
                        <VIcon icon="lucide:file-check" class="has-text-success" />
                        <div class="ml-3">
                          <p class="is-size-6 has-text-weight-semibold">{{ completedDocuments }}</p>
                          <p class="is-size-7 has-text-grey">Documents Completed</p>
                        </div>
                      </div>
                      <div class="stat-item">
                        <VIcon icon="lucide:clock-alert" class="has-text-warning" />
                        <div class="ml-3">
                          <p class="is-size-6 has-text-weight-semibold">{{ pendingTasks }}</p>
                          <p class="is-size-7 has-text-grey">Pending Tasks</p>
                        </div>
                      </div>
                      <div class="stat-item">
                        <VIcon icon="lucide:stamp" class="has-text-primary" />
                        <div class="ml-3">
                          <p class="is-size-6 has-text-weight-semibold">{{ approvalsNeeded }}</p>
                          <p class="is-size-7 has-text-grey">Awaiting Approval</p>
                        </div>
                      </div>
                    </div>
                  </VCard>
                </div>
              </div>
            </div>

            <div v-show="tabValue === 'documents'">
              <div class="is-flex is-justify-content-space-between is-align-items-center mb-4">
                <div>
                  <h4 class="is-size-5 has-text-weight-semibold">
                    Documents ({{ matterDocuments.length }})
                  </h4>
                  <p class="is-size-7 has-text-grey mt-1">
                    All documents associated with this matter
                  </p>
                </div>
                <VButton
                  icon="lucide:upload-cloud"
                  color="primary"
                  @click="handleUploadDocument"
                >
                  Upload Document
                </VButton>
              </div>
              <VFlexTable
                v-if="matterDocuments.length > 0"
                :data="matterDocuments"
                :columns="{
                  name: { label: 'Document Name', grow: true },
                  type: { label: 'Type' },
                  owner: { label: 'Owner' },
                  version: { label: 'Version' },
                  status: { label: 'Status' },
                  updatedAt: { label: 'Last Updated', align: 'end' },
                }"
                clickable
                rounded
                separators
                @rowClick="row => router.push(`/app/documents/${row.id}`)"
              >
                <template #body-cell="{ column, value }">
                  <template v-if="column.key === 'status'">
                    <VTag
                      :color="getDocumentStatusColor(value)"
                      rounded
                    >
                      {{ value }}
                    </VTag>
                  </template>
                  <template v-else-if="column.key === 'version'">
                    <span class="is-size-7 has-text-grey">v{{ value }}</span>
                  </template>
                  <template v-else>
                    {{ value }}
                  </template>
                </template>
              </VFlexTable>
              <VPlaceholderSection
                v-else
                title="No documents linked yet"
                subtitle="Upload a document to start an approval workflow for this matter."
              >
                <VButton color="primary" @click="handleUploadDocument">
                  Upload document
                </VButton>
              </VPlaceholderSection>
            </div>

            <div v-show="tabValue === 'tasks'">
              <div class="is-flex is-justify-content-space-between is-align-items-center mb-4">
                <div>
                  <h4 class="is-size-5 has-text-weight-semibold">
                    Tasks ({{ matterTasks.length }})
                  </h4>
                  <p class="is-size-7 has-text-grey mt-1">
                    Track deliverables and milestones for this matter
                  </p>
                </div>
                <VButton
                  icon="lucide:plus"
                  color="primary"
                  @click="handleAddTask"
                >
                  Create Task
                </VButton>
              </div>
              <VFlexTable
                v-if="matterTasks.length > 0"
                :data="matterTasks"
                :columns="{
                  id: { label: 'Task ID', bold: true },
                  title: { label: 'Title', grow: true },
                  assignee: { label: 'Assignee' },
                  priority: { label: 'Priority' },
                  column: { label: 'Stage' },
                  due: { label: 'Due Date', align: 'end' },
                }"
                clickable
                rounded
                separators
                @rowClick="row => router.push('/app/tasks')"
              >
                <template #body-cell="{ column, value }">
                  <template v-if="column.key === 'column'">
                    <VTag
                      :color="getTaskColumnColor(value)"
                      rounded
                    >
                      {{ value }}
                    </VTag>
                  </template>
                  <template v-else-if="column.key === 'priority'">
                    <VTag
                      :color="getTaskPriorityColor(String(value))"
                      rounded
                    >
                      {{ value }}
                    </VTag>
                  </template>
                  <template v-else-if="column.key === 'due'">
                    <span :class="isTaskOverdue(value) ? 'has-text-danger has-text-weight-semibold' : ''">
                      {{ formatDue(value) }}
                    </span>
                  </template>
                  <template v-else>
                    {{ value }}
                  </template>
                </template>
              </VFlexTable>
              <VPlaceholderSection
                v-else
                title="No tasks assigned yet"
                subtitle="Create a task to track deliverables for this matter."
              >
                <VButton color="primary" @click="handleAddTask">
                  Create task
                </VButton>
              </VPlaceholderSection>
            </div>

            <div v-show="tabValue === 'timeline'">
              <div class="is-flex is-justify-content-space-between is-align-items-center mb-4">
                <div>
                  <h4 class="is-size-5 has-text-weight-semibold">
                    Activity Timeline
                  </h4>
                  <p class="is-size-7 has-text-grey mt-1">
                    Complete history of actions and events for this matter
                  </p>
                </div>
              </div>
              <div class="timeline timeline-detailed">
                <div
                  v-for="activity in sortedActivities"
                  :key="`${activity.timestamp}-${activity.actor}`"
                  class="timeline-row"
                >
                  <div class="timeline-date">
                    {{ formatDateTime(activity.timestamp) }}
                  </div>
                  <div class="timeline-detail">
                    <div class="is-flex is-align-items-center mb-1">
                      <VAvatar
                        size="small"
                        color="primary"
                        :initials="getInitials(activity.actor)"
                        class="mr-2"
                      />
                      <strong>{{ activity.actor }}</strong>
                    </div>
                    <p class="timeline-action">{{ activity.summary }}</p>
                  </div>
                </div>
                <div
                  v-if="sortedActivities.length === 0"
                  class="timeline-row"
                >
                  <div class="timeline-detail">
                    <p class="has-text-grey">
                      Activities will appear here once documents, tasks or approvals are logged.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </VTabs>
    </VCard>
  </section>
</template>

<style scoped lang="scss">
.summary-stat-card {
  min-height: 90px;
  display: flex;
  align-items: center;
}

.matter-details {
  display: grid;
  row-gap: 1rem;
}

.detail-row {
  display: flex;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--border);

  &:last-child {
    border-bottom: none;
  }

  .detail-label {
    font-size: 0.875rem;
    color: var(--muted-grey);
    min-width: 140px;
    font-weight: 500;
  }

  .detail-value {
    font-size: 0.9rem;
    color: var(--dark-text);
  }
}

.team-list {
  display: grid;
  row-gap: 1rem;
}

.team-member {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border-radius: 8px;
  background: color-mix(in oklab, var(--fade-grey), transparent 90%);
}

.quick-stats {
  display: grid;
  row-gap: 1rem;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border-radius: 8px;
  background: color-mix(in oklab, var(--fade-grey), transparent 90%);
}

.timeline {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: flex;
    flex-direction: column;
    padding: 0.5rem 0;
    border-bottom: 1px solid var(--border);

    &:last-child {
      border-bottom: none;
    }
  }

  .timeline-time {
    font-size: 0.75rem;
    color: var(--muted-grey);
    margin-bottom: 0.25rem;
  }

  .timeline-summary {
    font-size: 0.9rem;
    color: var(--dark-text);
  }
}

.timeline-detailed {
  display: grid;
  row-gap: 1.5rem;
  border-inline-start: 2px solid var(--border);
  padding-inline-start: 1.5rem;
  margin-top: 0.5rem;

  .timeline-row {
    position: relative;

    &::before {
      content: '';
      position: absolute;
      inset-inline-start: -1.57rem;
      top: 0.25rem;
      width: 12px;
      height: 12px;
      border-radius: 999px;
      background: var(--primary);
      border: 2px solid var(--white);
    }

    .timeline-date {
      font-size: 0.75rem;
      color: var(--muted-grey);
      margin-bottom: 0.5rem;
      font-weight: 600;
    }

    .timeline-detail {
      .timeline-action {
        margin: 0.25rem 0 0;
        color: var(--light-text);
        font-size: 0.9rem;
      }
    }
  }
}

.payment-status-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.payment-status-header {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.payment-amounts {
  display: grid;
  row-gap: 0.75rem;
  padding: 1rem;
  background: color-mix(in oklab, var(--fade-grey), transparent 90%);
  border-radius: 8px;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.amount-label {
  font-size: 0.875rem;
  color: var(--muted-grey);
  font-weight: 500;
}

.amount-value {
  font-size: 0.95rem;
  color: var(--dark-text);
  font-weight: 600;
}

.payment-progress {
  margin-top: 0.5rem;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: color-mix(in oklab, var(--fade-grey), transparent 50%);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;

  &.success {
    background: var(--success);
  }

  &.warning {
    background: var(--warning);
  }

  &.danger {
    background: var(--danger);
  }
}

.is-dark {
  .payment-amounts {
    background: color-mix(in oklab, var(--dark-sidebar), white 4%);
  }

  .progress-bar {
    background: color-mix(in oklab, var(--dark-sidebar), white 16%);
  }
}
</style>
