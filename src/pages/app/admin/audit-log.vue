<script setup lang="ts">
const pageTitle = useVueroContext<string>('page-title')
const filters = reactive({
  action: 'all',
  role: 'all',
})

const entries = ref([
  {
    id: 1,
    timestamp: '12 Nov 2025 10:34:12',
    user: 'Lim Wei Jian',
    role: 'Partner',
    action: 'Approved document',
    resource: 'DOC-8841',
    ip: '172.16.4.21',
  },
  {
    id: 2,
    timestamp: '12 Nov 2025 09:58:44',
    user: 'System',
    role: 'Automation',
    action: 'Generated redline',
    resource: 'DOC-8841',
    ip: '—',
  },
  {
    id: 3,
    timestamp: '11 Nov 2025 22:13:55',
    user: 'Damien Koh',
    role: 'Clerk',
    action: 'Uploaded document',
    resource: 'DOC-8843',
    ip: '172.16.4.32',
  },
])

onMounted(() => {
  pageTitle.value = 'Audit Trail'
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
  <section class="audit-log">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-5">
      <div class="is-flex is-align-items-center">
        <VControl class="mr-3">
          <VSelect v-model="filters.action">
            <option value="all">All actions</option>
            <option value="approve">Approvals</option>
            <option value="upload">Uploads</option>
            <option value="login">Logins</option>
          </VSelect>
        </VControl>
        <VControl>
          <VSelect v-model="filters.role">
            <option value="all">All roles</option>
            <option value="partner">Partner</option>
            <option value="associate">Associate</option>
            <option value="clerk">Clerk</option>
            <option value="intern">Intern</option>
          </VSelect>
        </VControl>
      </div>
      <div class="buttons">
        <VButton icon="lucide:download">
          Export CSV
        </VButton>
        <VButton icon="lucide:sliders-horizontal" color="primary">
          Advanced filter
        </VButton>
      </div>
    </div>

    <VCard>
      <VFlexTable
        :data="entries"
        :columns="{
          timestamp: { label: 'Timestamp' },
          user: { label: 'User', grow: true },
          role: { label: 'Role' },
          action: { label: 'Action', grow: true },
          resource: { label: 'Resource' },
          ip: { label: 'IP Address', align: 'end' },
        }"
        separators
        rounded
      />
    </VCard>
  </section>
</template>

