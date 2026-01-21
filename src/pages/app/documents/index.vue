<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import type { VTagColor } from '/@src/components/base/VTag.vue'
import { useDocumentStore } from '/@src/stores/document-store'
import { useMatterStore } from '/@src/stores/matter-store'

const pageTitle = useVueroContext<string>('page-title')
const router = useRouter()
const documentStore = useDocumentStore()
const matterStore = useMatterStore()

const filters = reactive({
  matter: 'all',
  stage: 'all',
  owner: 'all',
})

const statusColors: Record<string, VTagColor> = {
  Draft: 'info',
  'In Review': 'warning',
  Filed: 'success',
  'Awaiting Partner': 'primary',
  'Changes Requested': 'danger',
  Executed: 'success',
}

const filteredDocuments = computed(() => {
  return documentStore.documents.filter((doc) => {
    const matchesMatter = filters.matter === 'all' || doc.matterId === filters.matter
    const matchesStage =
      filters.stage === 'all'
        ? true
        : filters.stage === 'draft'
          ? doc.status === 'Draft'
          : filters.stage === 'review'
            ? doc.status === 'In Review'
            : filters.stage === 'approval'
              ? ['Awaiting Partner', 'Changes Requested'].includes(doc.status)
              : true
    const matchesOwner =
      filters.owner === 'all'
        ? true
        : filters.owner === 'self'
          ? doc.owner.toLowerCase().includes('lim')
          : filters.owner === 'partners'
            ? doc.owner.toLowerCase().includes('lim')
            : doc.owner === filters.owner

    return matchesMatter && matchesStage && matchesOwner
  })
})

const matterOptions = computed(() => [
  { value: 'all', label: 'All matters' },
  ...matterStore.matters.map(matter => ({
    value: matter.id,
    label: matter.title,
  })),
])

const ownerOptions = computed(() => {
  const owners = new Set(documentStore.documents.map(doc => doc.owner))
  return ['all', 'self', 'partners', ...Array.from(owners)]
})

function handleUpload() {
  router.push('/app/documents/upload')
}

onMounted(() => {
  pageTitle.value = 'Document Workspace'
})
</script>

<route lang="json">
{
  "meta": {
    "requiresAuth": true
  }
}
</route>

<template>
  <section class="document-workspace">
    <div class="is-flex is-justify-content-space-between is-align-items-center is-flex-wrap-wrap mb-5">
      <div class="is-flex is-flex-wrap-wrap is-align-items-center">
        <VControl class="mr-3 mb-3">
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
        <VControl class="mr-3 mb-3">
          <VSelect v-model="filters.stage">
            <option value="all">All workflow stages</option>
            <option value="draft">Draft</option>
            <option value="review">Review</option>
            <option value="approval">Approval</option>
            <option value="filed">Filed / Executed</option>
          </VSelect>
        </VControl>
        <VControl>
          <VSelect v-model="filters.owner">
            <option
              v-for="option in ownerOptions"
              :key="option"
              :value="option"
            >
              {{ option === 'all' ? 'All owners' : option === 'self' ? 'Owned by me' : option === 'partners' ? 'Partners' : option }}
            </option>
          </VSelect>
        </VControl>
      </div>
      <div class="buttons">
        <VButton
          icon="lucide:sparkle"
          color="primary"
        >
          Generate template
        </VButton>
        <VButton
          icon="lucide:upload"
          @click="handleUpload"
        >
          Upload files
        </VButton>
      </div>
    </div>

    <VCard>
      <VFlexTable
        :data="filteredDocuments"
        :columns="{
          name: { label: 'Document', grow: true },
          matter: { label: 'Matter' },
          type: { label: 'Type' },
          owner: { label: 'Owner' },
          status: { label: 'Status' },
          updatedAt: { label: 'Updated', align: 'end' },
        }"
        clickable
        rounded
        @rowClick="row => router.push(`/app/documents/${row.id}`)"
      >
        <template #body-cell="{ column, value }">
          <template v-if="column.key === 'status'">
            <VTag :color="statusColors[value as keyof typeof statusColors] ?? 'info'" rounded>
              {{ value }}
            </VTag>
          </template>
          <template v-else>
            {{ value }}
          </template>
        </template>
      </VFlexTable>
    </VCard>
  </section>
</template>

