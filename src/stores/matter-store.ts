import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type PaymentStatus = 'Fully Paid' | 'Partially Paid' | 'Unpaid'

export interface Matter {
  id: string
  title: string
  client: string
  practice: string
  partner: string
  associates: string[]
  stage: string
  status: 'Drafting' | 'In Review' | 'Discovery' | 'Closed'
  openedOn: string
  updatedAt: string
  description?: string
  nextDeadline?: string
  paymentStatus?: PaymentStatus
  totalAmount?: number
  paidAmount?: number
}

export interface MatterActivity {
  matterId: string
  timestamp: string
  summary: string
  actor: string
}

export const useMatterStore = defineStore('matter', () => {
  const matters = ref<Matter[]>([
    {
      id: 'MAT-1024',
      title: 'ABC Holdings Acquisition',
      client: 'ABC Holdings Sdn Bhd',
      practice: 'Corporate',
      partner: 'Lim Wei Jian',
      associates: ['Zara Chong', 'Damien Koh'],
      stage: 'Contract Negotiation',
      status: 'In Review',
      openedOn: '02 Oct 2025',
      nextDeadline: '2025-11-15',
      updatedAt: '12 Nov 2025',
      description:
        'Advising buyer on share purchase agreement including regulatory approvals and financing structure.',
      paymentStatus: 'Partially Paid',
      totalAmount: 125000,
      paidAmount: 62500,
    },
    {
      id: 'MAT-1025',
      title: 'Tan vs Lee Litigation',
      client: 'Tan & Co.',
      practice: 'Litigation',
      partner: 'Aisha Rahman',
      associates: ['Hamzah Malik'],
      stage: 'Discovery',
      status: 'Discovery',
      openedOn: '21 Aug 2025',
      nextDeadline: '2025-11-18',
      updatedAt: '11 Nov 2025',
      description:
        'Representing Tan & Co. in a shareholder dispute. Discovery bundle filing due this month.',
      paymentStatus: 'Fully Paid',
      totalAmount: 85000,
      paidAmount: 85000,
    },
    {
      id: 'MAT-1026',
      title: 'KLCC Lease Renewal',
      client: 'KLCC Property',
      practice: 'Real Estate',
      partner: 'Lim Wei Jian',
      associates: ['Joyce Lim'],
      stage: 'Drafting',
      status: 'Drafting',
      openedOn: '04 Sep 2025',
      nextDeadline: '2025-11-22',
      updatedAt: '10 Nov 2025',
      description:
        'Negotiating tenancy renewal and rent review clauses for flagship retail unit at KLCC.',
      paymentStatus: 'Unpaid',
      totalAmount: 45000,
      paidAmount: 0,
    },
  ])

  const activities = ref<MatterActivity[]>([
    {
      matterId: 'MAT-1024',
      timestamp: '2025-11-12T14:30:00',
      summary: 'Share Purchase Agreement v5 approved by partner',
      actor: 'Lim Wei Jian',
    },
    {
      matterId: 'MAT-1024',
      timestamp: '2025-11-12T10:14:00',
      summary: 'Share Purchase Agreement v5 uploaded for review',
      actor: 'Zara Chong',
    },
    {
      matterId: 'MAT-1024',
      timestamp: '2025-11-12T09:12:00',
      summary: 'SPA redline uploaded by Zara Chong',
      actor: 'Zara Chong',
    },
    {
      matterId: 'MAT-1024',
      timestamp: '2025-11-11T16:20:00',
      summary: 'Due diligence checklist completed',
      actor: 'Damien Koh',
    },
    {
      matterId: 'MAT-1024',
      timestamp: '2025-11-10T15:05:00',
      summary: 'Partner review meeting scheduled',
      actor: 'Lim Wei Jian',
    },
    {
      matterId: 'MAT-1024',
      timestamp: '2025-11-09T11:30:00',
      summary: 'Client meeting notes uploaded',
      actor: 'Zara Chong',
    },
    {
      matterId: 'MAT-1024',
      timestamp: '2025-11-08T09:00:00',
      summary: 'Matter opened and assigned',
      actor: 'Lim Wei Jian',
    },
    {
      matterId: 'MAT-1025',
      timestamp: '2025-11-11T18:45:00',
      summary: 'Court filing acknowledgement saved',
      actor: 'Hamzah Malik',
    },
    {
      matterId: 'MAT-1025',
      timestamp: '2025-11-11T14:00:00',
      summary: 'Affidavit filed with High Court',
      actor: 'Hamzah Malik',
    },
    {
      matterId: 'MAT-1025',
      timestamp: '2025-11-10T10:30:00',
      summary: 'Discovery bundle prepared',
      actor: 'Aisha Rahman',
    },
    {
      matterId: 'MAT-1026',
      timestamp: '2025-11-10T09:12:00',
      summary: 'Lease Agreement draft v2 uploaded',
      actor: 'Joyce Lim',
    },
    {
      matterId: 'MAT-1026',
      timestamp: '2025-11-08T14:00:00',
      summary: 'Initial client consultation completed',
      actor: 'Lim Wei Jian',
    },
  ])

  const totalActive = computed(() =>
    matters.value.filter(matter => matter.status !== 'Closed').length,
  )
  const pendingApprovals = computed(() =>
    activities.value.filter(activity =>
      activity.summary.toLowerCase().includes('review'),
    ).length,
  )
  const upcomingDeadlines = computed(() => {
    const today = new Date()
    const next7 = new Date(today)
    next7.setDate(today.getDate() + 7)
    return matters.value.filter((matter) => {
      if (!matter.nextDeadline) return false
      const deadline = new Date(matter.nextDeadline)
      return deadline >= today && deadline <= next7
    }).length
  })
  const overdueMatters = computed(() => {
    const today = new Date()
    return matters.value.filter((matter) => {
      if (!matter.nextDeadline) return false
      const deadline = new Date(matter.nextDeadline)
      return deadline < today && matter.status !== 'Closed'
    }).length
  })

  function createMatter(payload: {
    title: string
    client: string
    practice: string
    leadPartner: string
    description?: string
    paymentStatus?: PaymentStatus
    totalAmount?: number
    paidAmount?: number
  }) {
    const idSuffix = (Math.floor(1000 + Math.random() * 9000)).toString()
    const newMatter: Matter = {
      id: `MAT-${idSuffix}`,
      title: payload.title,
      client: payload.client,
      practice: normalisePractice(payload.practice),
      partner: payload.leadPartner || 'Unassigned',
      associates: [],
      stage: 'Intake',
      status: 'Drafting',
      openedOn: new Date().toLocaleDateString('en-MY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      nextDeadline: undefined,
      updatedAt: new Date().toLocaleDateString('en-MY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      description: payload.description,
      paymentStatus: payload.paymentStatus || 'Unpaid',
      totalAmount: payload.totalAmount,
      paidAmount: payload.paidAmount || 0,
    }

    matters.value.unshift(newMatter)
    logActivity(newMatter.id, {
      actor: payload.leadPartner || 'System',
      summary: 'Matter opened and assigned',
    })

    return newMatter
  }

  function normalisePractice(value: string) {
    const lookup: Record<string, string> = {
      corporate: 'Corporate',
      litigation: 'Litigation',
      'real-estate': 'Real Estate',
      ip: 'Intellectual Property',
    }
    return lookup[value] ?? value
  }

  function findMatter(id: string) {
    return matters.value.find(matter => matter.id === id)
  }

  function logActivity(
    matterId: string,
    entry: { summary: string; actor: string; timestamp?: string },
  ) {
    const matter = findMatter(matterId)
    activities.value.unshift({
      matterId,
      summary: entry.summary,
      actor: entry.actor,
      timestamp: entry.timestamp ?? new Date().toISOString(),
    })
    if (matter) {
      matter.updatedAt = new Date().toLocaleDateString('en-MY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    }
  }

  function updateStage(matterId: string, stage: string, status?: Matter['status']) {
    const matter = findMatter(matterId)
    if (!matter) return
    matter.stage = stage
    if (status) {
      matter.status = status
    }
    logActivity(matterId, {
      actor: 'Workflow Automation',
      summary: `Stage updated to ${stage}`,
    })
  }

  return {
    matters,
    activities,
    totalActive,
    pendingApprovals,
    upcomingDeadlines,
    overdueMatters,
    createMatter,
    findMatter,
    logActivity,
    updateStage,
  }
})

