<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue'
import { useDocumentStore } from '/@src/stores/document-store'
import { useMatterStore } from '/@src/stores/matter-store'

const pageTitle = useVueroContext<string>('page-title')
const router = useRouter()
const route = useRoute()
const documentStore = useDocumentStore()
const matterStore = useMatterStore()

const uploadState = reactive({
  matter: '',
  description: '',
  files: [] as File[],
})

const matterOptions = computed(() =>
  matterStore.matters.map(matter => ({
    value: matter.id,
    label: matter.title,
  })),
)

const canSubmit = computed(() => uploadState.matter && uploadState.files.length > 0)

onMounted(() => {
  pageTitle.value = 'Upload Documents'
  const presetMatter = (route.query.matterId as string | undefined) ?? ''
  if (presetMatter && matterOptions.value.some(option => option.value === presetMatter)) {
    uploadState.matter = presetMatter
  }
  else if (matterOptions.value.length > 0) {
    uploadState.matter = matterOptions.value[0].value
  }
})

watch(
  () => route.query.matterId,
  (matterId) => {
    if (typeof matterId === 'string' && matterOptions.value.some(option => option.value === matterId)) {
      uploadState.matter = matterId
    }
  },
)

function handleFiles(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files) {
    uploadState.files = Array.from(input.files)
  }
}

function handleCancel() {
  router.push('/app/documents')
}

async function handleSubmit() {
  if (!canSubmit.value) return
  const matter = matterStore.findMatter(uploadState.matter)
  const file = uploadState.files[0]
  const document = documentStore.appendDocument({
    matterId: uploadState.matter,
    name: file?.name ?? 'New document draft',
    type: inferTypeFromFile(file),
    owner: 'Zara Chong',
    description: uploadState.description,
  })
  router.push(`/app/documents/${document.id}`)
}

function inferTypeFromFile(file?: File) {
  if (!file) return 'Document'
  if (file.name.endsWith('.pdf')) return 'PDF'
  if (file.name.endsWith('.docx')) return 'Agreement'
  if (file.name.endsWith('.xlsx')) return 'Financial'
  return 'Document'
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
  <section class="upload">
    <VCard>
      <form @submit.prevent="handleSubmit">
        <div class="columns is-multiline">
        <div class="column is-6">
          <VField label="Matter">
            <VControl>
              <VSelect v-model="uploadState.matter">
                <option
                  v-for="option in matterOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </VSelect>
            </VControl>
          </VField>
        </div>
        <div class="column is-12">
          <VField label="Description">
            <VControl>
              <VTextarea
                v-model="uploadState.description"
                rows="3"
                placeholder="Provide context or instructions for reviewers"
              />
            </VControl>
          </VField>
        </div>
        <div class="column is-12">
          <div class="upload-dropzone">
            <label class="file-label">
              <input
                class="file-input"
                type="file"
                multiple
                @change="handleFiles"
              >
              <span class="file-cta">
                <span class="file-icon">
                  <VIcon icon="lucide:upload-cloud" />
                </span>
                <span class="file-label">
                  Click or drag files here to upload
                </span>
              </span>
            </label>
            <p class="is-size-7 has-text-grey mt-2">
              Maximum 100MB per file. Supported: PDF, DOCX, XLSX.
            </p>
          </div>
          <ul
            v-if="uploadState.files.length"
            class="file-list mt-4"
          >
            <li
              v-for="file in uploadState.files"
              :key="file.name"
            >
              {{ file.name }} • {{ (file.size / 1024 / 1024).toFixed(2) }} MB
            </li>
          </ul>
        </div>
        <div class="column is-12">
          <div class="is-flex is-justify-content-flex-end">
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
              icon="lucide:upload"
              :disabled="!canSubmit"
            >
              Upload
            </VButton>
          </div>
        </div>
        </div>
      </form>
    </VCard>
  </section>
</template>

<style scoped lang="scss">
.upload-dropzone {
  border: 2px dashed color-mix(in oklab, var(--primary), transparent 70%);
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  background: color-mix(in oklab, var(--primary), transparent 95%);
}

.file-input {
  display: none;
}

.file-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  row-gap: 0.5rem;
}
</style>

