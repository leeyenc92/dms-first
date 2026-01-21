<script setup lang="ts">
const pageTitle = useVueroContext<string>('page-title')

const settings = reactive({
  documentRetention: '7 years',
  defaultWorkflow: 'Corporate Standard',
  enableClientPortal: true,
  enforceMFA: true,
  watermarking: 'Matter ID & User Email',
})

onMounted(() => {
  pageTitle.value = 'Workspace Settings'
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
  <section class="settings">
    <VCard>
      <template #header>
        <div class="is-flex is-justify-content-space-between is-align-items-center">
          <div>
            <h4 class="is-size-5 has-text-weight-semibold">Security & Compliance</h4>
            <p class="is-size-7 has-text-grey">Applies to all workspaces and client portals</p>
          </div>
          <VButton icon="lucide:save" color="primary">
            Save settings
          </VButton>
        </div>
      </template>

      <div class="columns is-multiline">
        <div class="column is-6">
          <VField label="Document retention">
            <VControl>
              <VSelect v-model="settings.documentRetention">
                <option>5 years</option>
                <option>7 years</option>
                <option>10 years</option>
                <option>Custom policy</option>
              </VSelect>
            </VControl>
          </VField>
        </div>
        <div class="column is-6">
          <VField label="Default workflow template">
            <VControl>
              <VSelect v-model="settings.defaultWorkflow">
                <option>Corporate Standard</option>
                <option>Litigation Pleadings</option>
                <option>Conveyancing Checklist</option>
              </VSelect>
            </VControl>
          </VField>
        </div>
        <div class="column is-6">
          <VSwitchBlock
            v-model="settings.enableClientPortal"
            color="primary"
            label="Enable client portal access"
            sublabel="Allow clients to review documents and tasks assigned to them."
          />
        </div>
        <div class="column is-6">
          <VSwitchBlock
            v-model="settings.enforceMFA"
            color="primary"
            label="Enforce multi-factor authentication"
            sublabel="All roles must use MFA when signing in."
          />
        </div>
        <div class="column is-6">
          <VField label="Watermark policy">
            <VControl>
              <VSelect v-model="settings.watermarking">
                <option>Matter ID & User Email</option>
                <option>Matter ID only</option>
                <option>User Email only</option>
                <option>Disabled</option>
              </VSelect>
            </VControl>
          </VField>
        </div>
      </div>
    </VCard>
  </section>
</template>

