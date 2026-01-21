<script setup lang="ts">
const pageTitle = useVueroContext<string>('page-title')

const templates = ref([
  {
    id: 'TPL-001',
    name: 'Corporate SPA Workflow',
    type: 'Workflow',
    version: 'v3',
    updatedAt: '08 Nov 2025',
    owner: 'Process Office',
  },
  {
    id: 'TPL-002',
    name: 'Litigation Pleadings Template',
    type: 'Document',
    version: 'v5',
    updatedAt: '05 Nov 2025',
    owner: 'Litigation Team',
  },
  {
    id: 'TPL-003',
    name: 'Conveyancing Checklist',
    type: 'Workflow',
    version: 'v2',
    updatedAt: '01 Nov 2025',
    owner: 'Real Estate',
  },
])

onMounted(() => {
  pageTitle.value = 'Template Library'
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
  <section class="templates">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-5">
      <div>
        <h2 class="is-size-4 has-text-weight-semibold">Templates</h2>
        <p class="is-size-7 has-text-grey">Manage workflow and document templates firm-wide.</p>
      </div>
      <div class="buttons">
        <VButton icon="lucide:sparkle">
          Generate from AI
        </VButton>
        <VButton icon="lucide:plus" color="primary">
          New template
        </VButton>
      </div>
    </div>

    <VCard>
      <VFlexTable
        :data="templates"
        :columns="{
          name: { label: 'Template', grow: true },
          type: { label: 'Type' },
          version: { label: 'Version' },
          owner: { label: 'Owner' },
          updatedAt: { label: 'Updated', align: 'end' },
        }"
        clickable
        rounded
        separators
      />
    </VCard>
  </section>
</template>

