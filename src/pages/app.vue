<script setup lang="ts">
import Layout from '/@src/layouts/app-shell.vue'

useHead({
  meta: [
    {
      name: 'robots',
      content: 'noindex',
    },
  ],
});
</script>

<template>
  <Layout>
    <RouterView />
  </Layout>
</template>

<route lang="json">
{
  "meta": {
    "requiresAuth": true
  }
}
</route>
