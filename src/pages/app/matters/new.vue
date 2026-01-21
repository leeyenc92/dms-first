<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import { useMatterStore } from '/@src/stores/matter-store'

const pageTitle = useVueroContext<string>('page-title')
const router = useRouter()
const matterStore = useMatterStore()

const form = reactive({
  title: '',
  client: '',
  practice: '',
  description: '',
  leadPartner: '',
})

// Get unique partners from existing matters
const availablePartners = computed(() => {
  const partners = new Set<string>()
  matterStore.matters.forEach(matter => {
    if (matter.partner) {
      partners.add(matter.partner)
    }
  })
  // Add default partners if no matters exist yet
  if (partners.size === 0) {
    partners.add('Lim Wei Jian')
    partners.add('Aisha Rahman')
  }
  return Array.from(partners).sort()
})

onMounted(() => {
  pageTitle.value = 'Create Matter'
})

function handleCancel() {
  router.push('/app/matters')
}

function handleSubmit() {
  const matter = matterStore.createMatter({
    title: form.title,
    client: form.client,
    practice: form.practice,
    leadPartner: form.leadPartner,
    description: form.description,
  })
  router.push(`/app/matters/${matter.id}`)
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
  <section class="matter-form">
    <VCard>
      <form @submit.prevent="handleSubmit">
        <div class="columns is-multiline">
          <div class="column is-6">
            <VField label="Matter title">
              <VControl>
                <VInput
                  v-model="form.title"
                  placeholder="e.g. ABC Holdings Acquisition"
                  required
                />
              </VControl>
            </VField>
          </div>
          <div class="column is-6">
            <VField label="Client name">
              <VControl>
                <VInput
                  v-model="form.client"
                  placeholder="Client or organisation"
                  required
                />
              </VControl>
            </VField>
          </div>
          <div class="column is-6">
            <VField label="Practice group">
              <VControl>
                <VSelect
                  v-model="form.practice"
                  placeholder="Select practice group"
                  required
                >
                  <option value="" disabled>Choose practice</option>
                  <option value="corporate">Corporate</option>
                  <option value="litigation">Litigation</option>
                  <option value="real-estate">Real Estate</option>
                  <option value="ip">Intellectual Property</option>
                </VSelect>
              </VControl>
            </VField>
          </div>
          <div class="column is-6">
            <VField label="Lead partner">
              <VControl>
                <VSelect
                  v-model="form.leadPartner"
                  placeholder="Select responsible partner"
                  required
                >
                  <option value="" disabled>Choose partner</option>
                  <option
                    v-for="partner in availablePartners"
                    :key="partner"
                    :value="partner"
                  >
                    {{ partner }}
                  </option>
                </VSelect>
              </VControl>
            </VField>
          </div>
          <div class="column is-12">
            <VField label="Matter overview">
              <VControl>
                <VTextarea
                  v-model="form.description"
                  rows="4"
                  placeholder="Brief description, key objectives, risk profile"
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
            raised
          >
            Create matter
          </VButton>
        </div>
      </form>
    </VCard>
  </section>
</template>

