<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import type { VTagColor } from '/@src/components/base/VTag.vue'
import { useMatterStore } from '/@src/stores/matter-store'

const pageTitle = useVueroContext<string>('page-title')
const router = useRouter()
const matterStore = useMatterStore()

const filters = reactive({
  search: '',
  status: 'active',
  practice: 'all',
})

const statusColors: Record<string, VTagColor> = {
  Drafting: 'info',
  'In Review': 'warning',
  Discovery: 'primary',
  Closed: 'success',
}

const paymentStatusColors: Record<string, VTagColor> = {
  'Fully Paid': 'success',
  'Partially Paid': 'warning',
  'Unpaid': 'danger',
}

function getPaymentStatusColor(status?: string) {
  if (!status) return 'danger'
  return paymentStatusColors[status] ?? 'danger'
}

const filteredMatters = computed(() => {
  return matterStore.matters.filter((matter) => {
    const matchesSearch =
      filters.search.length === 0 ||
      matter.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      matter.client.toLowerCase().includes(filters.search.toLowerCase())
    const matchesStatus =
      filters.status === 'active'
        ? matter.status !== 'Closed'
        : filters.status === 'pending'
          ? ['Drafting', 'In Review'].includes(matter.status)
        : filters.status === 'closed'
          ? matter.status === 'Closed'
          : true
    const matchesPractice =
      filters.practice === 'all' ||
      matter.practice.toLowerCase().includes(filters.practice.replace('-', ' '))

    return matchesSearch && matchesStatus && matchesPractice
  })
})

onMounted(() => {
  pageTitle.value = 'Matter Directory'
})

function handleCreateMatter() {
  router.push('/app/matters/new')
}
</script>

<route lang="json">
{
  "meta": {
    "requiresAuth": true
  }
}
</route>

<template>
  <section>
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-5">
      <div class="is-flex is-align-items-center">
        <VControl class="mr-3 is-size-7">
          <VField>
            <VInput
              v-model="filters.search"
              icon="lucide:search"
              placeholder="Search matters, clients or references"
            />
          </VField>
        </VControl>
        <VControl class="mr-3">
          <VSelect v-model="filters.status">
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="closed">Closed</option>
          </VSelect>
        </VControl>
        <VControl>
          <VSelect v-model="filters.practice">
            <option value="all">All practice groups</option>
            <option value="corporate">Corporate</option>
            <option value="litigation">Litigation</option>
            <option value="real-estate">Real Estate</option>
          </VSelect>
        </VControl>
      </div>
      <VButton
        color="primary"
        icon="lucide:plus"
        @click="handleCreateMatter"
      >
        New matter
      </VButton>
    </div>

    <VCard>
      <VFlexTable
        :data="filteredMatters"
        :columns="{
          id: { label: 'Matter ID', bold: true },
          title: { label: 'Title', grow: true },
          client: { label: 'Client' },
          partner: { label: 'Responsible Partner' },
          practice: { label: 'Practice' },
          status: { label: 'Status' },
          paymentStatus: { label: 'Payment' },
          updatedAt: { label: 'Last Activity', align: 'end' },
        }"
        clickable
        rounded
        separators
        @rowClick="row => router.push(`/app/matters/${row.id}`)"
      >
        <template #body-cell="{ column, value, row }">
          <span v-if="column.key === 'status'">
            <VTag
              :color="statusColors[value as keyof typeof statusColors] ?? 'info'"
              rounded
            >
              {{ value }}
            </VTag>
          </span>
          <span v-else-if="column.key === 'paymentStatus'">
            <VTag
              :color="getPaymentStatusColor(row.paymentStatus)"
              rounded
            >
              {{ row.paymentStatus || 'Unpaid' }}
            </VTag>
          </span>
          <span v-else>
            {{ value }}
          </span>
        </template>
      </VFlexTable>
    </VCard>
  </section>
</template>

