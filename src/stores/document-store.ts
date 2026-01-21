import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useMatterStore } from './matter-store'

export type DocumentStatus =
  | 'Draft'
  | 'In Review'
  | 'Awaiting Partner'
  | 'Filed'
  | 'Executed'
  | 'Changes Requested'

export interface DocumentRecord {
  id: string
  matterId: string
  matter: string
  name: string
  type: string
  owner: string
  status: DocumentStatus
  updatedAt: string
  version: number
}

export interface DocumentActivity {
  id: string
  documentId: string
  actor: string
  action: string
  timestamp: string
}

export const useDocumentStore = defineStore('documents', () => {
  const documents = ref<DocumentRecord[]>([
    {
      id: 'DOC-8841',
      matterId: 'MAT-1024',
      matter: 'ABC Holdings Acquisition',
      name: 'Share Purchase Agreement v5',
      type: 'Agreement',
      owner: 'Zara Chong',
      status: 'Awaiting Partner',
      updatedAt: '12 Nov 2025 10:14',
      version: 5,
    },
    {
      id: 'DOC-8842',
      matterId: 'MAT-1025',
      matter: 'Tan vs Lee Litigation',
      name: 'Affidavit - David Tan',
      type: 'Court Filing',
      owner: 'Hamzah Malik',
      status: 'Filed',
      updatedAt: '11 Nov 2025 18:45',
      version: 3,
    },
    {
      id: 'DOC-8843',
      matterId: 'MAT-1026',
      matter: 'KLCC Lease Renewal',
      name: 'Lease Agreement Draft',
      type: 'Lease',
      owner: 'Joyce Lim',
      status: 'In Review',
      updatedAt: '10 Nov 2025 09:12',
      version: 2,
    },
  ])

  const activities = ref<DocumentActivity[]>([
    {
      id: 'ACT-3001',
      documentId: 'DOC-8841',
      actor: 'Zara Chong',
      action: 'Submitted for partner approval',
      timestamp: '2025-11-12T10:15:00',
    },
    {
      id: 'ACT-3002',
      documentId: 'DOC-8841',
      actor: 'Lim Wei Jian',
      action: 'Left a comment on clause 4.3',
      timestamp: '2025-11-12T09:52:00',
    },
    {
      id: 'ACT-3003',
      documentId: 'DOC-8841',
      actor: 'System',
      action: 'Generated compare report v5→v6',
      timestamp: '2025-11-11T19:34:00',
    },
  ])

  const pendingApprovals = computed(() =>
    documents.value
      .filter(document => ['Awaiting Partner', 'In Review'].includes(document.status))
      .map(document => ({
        id: document.id,
        matter: document.matter,
        requestedBy: document.owner,
        due: computeDueDate(document),
        status: document.status,
      })),
  )

  const documentsByMatter = computed(() => {
    return documents.value.reduce<Record<string, DocumentRecord[]>>((grouped, doc) => {
      if (!grouped[doc.matterId]) grouped[doc.matterId] = []
      grouped[doc.matterId].push(doc)
      return grouped
    }, {})
  })

  function computeDueDate(document: DocumentRecord) {
    if (document.status === 'Awaiting Partner') return 'Today, 4:00 PM'
    if (document.status === 'In Review') return 'Tomorrow, 11:30 AM'
    return '—'
  }

  function findDocument(id: string) {
    return documents.value.find(document => document.id === id)
  }

  function logActivity(documentId: string, entry: { actor: string; action: string }) {
    activities.value.unshift({
      id: `ACT-${Math.floor(3000 + Math.random() * 6000)}`,
      documentId,
      actor: entry.actor,
      action: entry.action,
      timestamp: new Date().toISOString(),
    })
  }

  function appendDocument(payload: {
    matterId: string
    name: string
    type: string
    owner: string
    description?: string
  }) {
    const matterStore = useMatterStore()
    const matter = matterStore.findMatter(payload.matterId)
    const identifier = `DOC-${Math.floor(8000 + Math.random() * 1000)}`
    const now = new Date()
    const record: DocumentRecord = {
      id: identifier,
      matterId: payload.matterId,
      matter: matter?.title ?? 'Unknown Matter',
      name: payload.name,
      type: payload.type,
      owner: payload.owner,
      status: 'Draft',
      version: 1,
      updatedAt: now.toLocaleString('en-MY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    documents.value.unshift(record)
    logActivity(record.id, {
      actor: payload.owner,
      action: 'Uploaded new document draft',
    })
    return record
  }

  function advanceWorkflow(documentId: string, action: 'approve' | 'changes' | 'execute') {
    const document = findDocument(documentId)
    if (!document) return
    if (action === 'approve') {
      document.status = document.status === 'Awaiting Partner' ? 'Executed' : 'Awaiting Partner'
      document.version += 1
      logActivity(document.id, {
        actor: 'Lim Wei Jian',
        action:
          document.status === 'Executed'
            ? 'Approved and marked as executed'
            : 'Partner review requested',
      })
    }
    else if (action === 'changes') {
      document.status = 'Changes Requested'
      logActivity(document.id, {
        actor: 'Lim Wei Jian',
        action: 'Requested edits before execution',
      })
    }
    else if (action === 'execute') {
      document.status = 'Executed'
      document.version += 1
      logActivity(document.id, {
        actor: 'Signing Bot',
        action: 'Document executed via e-signature',
      })
    }
    document.updatedAt = new Date().toLocaleString('en-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function activitiesFor(documentId: string) {
    return activities.value.filter(activity => activity.documentId === documentId)
  }

  return {
    documents,
    activities,
    pendingApprovals,
    documentsByMatter,
    appendDocument,
    advanceWorkflow,
    findDocument,
    activitiesFor,
    computeDueDate,
  }
})

