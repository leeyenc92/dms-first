<script setup lang="ts">
import type { VTagColor } from '/@src/components/base/VTag.vue'

const pageTitle = useVueroContext<string>('page-title')

const roles: Array<{ label: string; color: VTagColor }> = [
  { label: 'Partner', color: 'primary' },
  { label: 'Associate', color: 'info' },
  { label: 'Clerk', color: 'warning' },
  { label: 'Intern', color: 'success' },
  { label: 'Admin', color: 'secondary' },
]

const users = ref([
  {
    id: 1,
    name: 'Lim Wei Jian',
    email: 'lim.weijian@lexflow.my',
    role: 'Partner',
    status: 'Active',
    lastLogin: '12 Nov 2025 08:45',
    mfa: true,
  },
  {
    id: 2,
    name: 'Aisha Rahman',
    email: 'aisha.rahman@lexflow.my',
    role: 'Associate',
    status: 'Active',
    lastLogin: '12 Nov 2025 09:12',
    mfa: true,
  },
  {
    id: 3,
    name: 'Damien Koh',
    email: 'damien.koh@lexflow.my',
    role: 'Clerk',
    status: 'Suspended',
    lastLogin: '01 Nov 2025 19:22',
    mfa: false,
  },
])

const roleColor = (role: string): VTagColor =>
  roles.find(r => r.label === role)?.color ?? 'info'

onMounted(() => {
  pageTitle.value = 'User Access Control'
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
  <section class="admin-users">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-5">
      <h2 class="is-size-4 has-text-weight-semibold">Team members</h2>
      <div class="buttons">
        <VButton icon="lucide:upload">
          Import from CSV
        </VButton>
        <VButton icon="lucide:user-plus" color="primary">
          Invite user
        </VButton>
      </div>
    </div>

    <VCard>
      <VFlexTable
        :data="users"
        :columns="{
          name: { label: 'Name', grow: true },
          email: { label: 'Email' },
          role: { label: 'Role' },
          status: { label: 'Status' },
          mfa: { label: 'MFA' },
          lastLogin: { label: 'Last login', align: 'end' },
        }"
        rounded
        separators
      >
        <template #body-cell="{ column, value }">
          <span v-if="column.key === 'role'">
            <VTag :color="roleColor(value)" rounded>{{ value }}</VTag>
          </span>
          <span v-else-if="column.key === 'status'">
            <VTag :color="value === 'Active' ? 'success' : 'danger'" rounded>
              {{ value }}
            </VTag>
          </span>
          <span v-else-if="column.key === 'mfa'">
            <VIcon :icon="value ? 'lucide:shield-check' : 'lucide:shield-alert'" />
          </span>
          <span v-else>
            {{ value }}
          </span>
        </template>
      </VFlexTable>
    </VCard>
  </section>
</template>

