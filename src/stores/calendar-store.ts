import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export interface CalendarEvent {
  id: string
  title: string
  date: string
  time: string
  matterId?: string
  matter?: string
  type: 'Court' | 'Client' | 'Internal' | 'Task'
}

export const useCalendarStore = defineStore('calendar', () => {
  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0]

  const events = ref<CalendarEvent[]>([
    {
      id: 'CAL-2000',
      title: 'Team standup meeting',
      date: today,
      time: '09:00',
      matterId: undefined,
      matter: 'Internal',
      type: 'Internal',
    },
    {
      id: 'CAL-2001',
      title: 'Client consultation - ABC Holdings',
      date: today,
      time: '11:00',
      matterId: 'MAT-1024',
      matter: 'ABC Holdings Acquisition',
      type: 'Client',
    },
    {
      id: 'CAL-2002',
      title: 'Case management conference',
      date: '2025-11-13',
      time: '09:30',
      matterId: 'MAT-1025',
      matter: 'Tan vs Lee Litigation',
      type: 'Court',
    },
    {
      id: 'CAL-2003',
      title: 'Due diligence review',
      date: '2025-11-14',
      time: '14:00',
      matterId: 'MAT-1024',
      matter: 'ABC Holdings Acquisition',
      type: 'Task',
    },
    {
      id: 'CAL-2004',
      title: 'Lease signing ceremony',
      date: '2025-11-16',
      time: '10:00',
      matterId: 'MAT-1026',
      matter: 'KLCC Lease Renewal',
      type: 'Client',
    },
  ])

  const todayAgenda = computed(() => {
    const today = new Date().toISOString().slice(0, 10)
    return events.value.filter(event => event.date === today)
  })

  const upcomingEvents = computed(() =>
    events.value
      .filter(event => new Date(event.date) >= new Date())
      .sort(
        (a, b) =>
          new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime(),
      )
      .slice(0, 5),
  )

  function addEvent(payload: CalendarEvent) {
    events.value.push(payload)
  }

  return {
    events,
    todayAgenda,
    upcomingEvents,
    addEvent,
  }
})

