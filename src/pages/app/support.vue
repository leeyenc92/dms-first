<script setup lang="ts">
const pageTitle = useVueroContext<string>('page-title')

const faqs = ref([
  {
    title: 'How do I share documents securely with clients?',
    content:
      'Use the secure share action in the document workspace. Links auto-expire in 7 days and require MFA.',
  },
  {
    title: 'Where can I reset workflow templates?',
    content: 'Admin users can manage workflow templates under Admin → Document Templates.',
  },
  {
    title: 'How do I report a security incident?',
    content:
      'Use the “Report incident” button below; incidents are routed to the security officer and logged automatically.',
  },
])

onMounted(() => {
  pageTitle.value = 'Support Centre'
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
  <section class="support-centre">
    <div class="columns">
      <div class="column is-8">
        <VCard>
          <template #header>
            <div class="is-flex is-justify-content-space-between is-align-items-center">
              <h4 class="is-size-5 has-text-weight-semibold">Knowledge Base</h4>
              <VButton icon="lucide:search">
                Search articles
              </VButton>
            </div>
          </template>
          <VAccordion :items="faqs">
            <template #accordion-item-content="{ item }">
              <p class="is-size-7">
                {{ item.content }}
              </p>
            </template>
          </VAccordion>
        </VCard>
      </div>
      <div class="column is-4">
        <VCard>
          <h4 class="is-size-6 has-text-weight-semibold mb-3">Need help?</h4>
          <p class="is-size-7 has-text-grey mb-4">
            Reach our support desk or escalate a compliance incident. Response within 4 business hours.
          </p>
          <div class="buttons is-flex is-flex-direction-column">
            <VButton block color="primary" icon="lucide:message-circle">
              Contact support
            </VButton>
            <VButton block icon="lucide:shield-alert">
              Report incident
            </VButton>
            <VButton block icon="lucide:book-open">
              View onboarding guide
            </VButton>
          </div>
        </VCard>
      </div>
    </div>
  </section>
</template>

