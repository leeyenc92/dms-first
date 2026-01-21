<script setup lang="ts">
const pageTitle = useVueroContext<string>('page-title')
const userSession = useUserSession()

const profile = reactive({
  fullName: userSession.user?.fullName ?? 'Lim Wei Jian',
  email: 'lim.weijian@lexflow.my',
  role: userSession.user?.role ?? 'Partner',
  phone: '+60 12-345 6789',
  timezone: 'Asia/Kuala_Lumpur',
})

onMounted(() => {
  pageTitle.value = 'My Profile'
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
  <section class="profile">
    <div class="columns">
      <div class="column is-4">
        <VCard class="profile-card has-text-centered">
          <VAvatar
            size="large"
            color="primary"
            class="mb-3"
            :initials="
              profile.fullName
                .split(' ')
                .map((part: string) => part?.[0] ?? '')
                .join('')
            "
          />
          <h2 class="is-size-4 has-text-weight-semibold">{{ profile.fullName }}</h2>
          <p class="is-size-7 has-text-grey">{{ profile.role }}</p>
          <VButton
            class="mt-4"
            icon="lucide:lock"
          >
            Update password
          </VButton>
        </VCard>
      </div>
      <div class="column is-8">
        <VCard>
          <template #header>
            <h4 class="is-size-5 has-text-weight-semibold">Contact information</h4>
          </template>
          <div class="columns is-multiline">
            <div class="column is-6">
              <p class="is-size-7 has-text-grey">Email</p>
              <p class="is-size-6 has-text-weight-semibold">{{ profile.email }}</p>
            </div>
            <div class="column is-6">
              <p class="is-size-7 has-text-grey">Phone</p>
              <p class="is-size-6 has-text-weight-semibold">{{ profile.phone }}</p>
            </div>
            <div class="column is-6">
              <p class="is-size-7 has-text-grey">Role</p>
              <p class="is-size-6 has-text-weight-semibold">{{ profile.role }}</p>
            </div>
            <div class="column is-6">
              <p class="is-size-7 has-text-grey">Timezone</p>
              <p class="is-size-6 has-text-weight-semibold">{{ profile.timezone }}</p>
            </div>
          </div>
        </VCard>

        <VCard class="mt-5">
          <template #header>
            <h4 class="is-size-5 has-text-weight-semibold">Preferences</h4>
          </template>
          <div class="columns is-multiline">
            <div class="column is-6">
              <VField label="Notification channel">
                <VControl>
                  <VSelect>
                    <option>Email & In-app</option>
                    <option>Email only</option>
                    <option>In-app only</option>
                  </VSelect>
                </VControl>
              </VField>
            </div>
            <div class="column is-6">
              <VField label="Language">
                <VControl>
                  <VSelect>
                    <option>English (Malaysia)</option>
                    <option>Bahasa Malaysia</option>
                  </VSelect>
                </VControl>
              </VField>
            </div>
          </div>
          <div class="is-flex is-justify-content-flex-end">
            <VButton color="primary">
              Save changes
            </VButton>
          </div>
        </VCard>
      </div>
    </div>
  </section>
</template>

