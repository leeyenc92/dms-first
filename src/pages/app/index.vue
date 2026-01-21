<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { useMatterStore } from '/@src/stores/matter-store'
import { useDocumentStore } from '/@src/stores/document-store'
import { useTaskBoardStore } from '/@src/stores/task-board'
import { useCalendarStore } from '/@src/stores/calendar-store'

const pageTitle = useVueroContext<string>('page-title')
const router = useRouter()

const matterStore = useMatterStore()
const documentStore = useDocumentStore()
const taskBoardStore = useTaskBoardStore()
const calendarStore = useCalendarStore()

const currentDate = ref(new Date())

const matterSummary = computed(() => [
  {
    label: 'Active Matters',
    value: matterStore.totalActive,
    icon: 'lucide:briefcase-business',
    trend: `Tracking ${matterStore.activities.length} updates`,
  },
  {
    label: 'Pending Approvals',
    value: documentStore.pendingApprovals.length,
    icon: 'lucide:stamp',
    trend: documentStore.pendingApprovals.length ? 'Awaiting partner' : 'All clear',
  },
  {
    label: 'Upcoming Deadlines',
    value: matterStore.upcomingDeadlines,
    icon: 'lucide:calendar-clock',
    trend: 'Next 7 days',
  },
  {
    label: 'Overdue Tasks',
    value: taskBoardStore.overdueTasks.length,
    icon: 'lucide:alert-triangle',
    trend: taskBoardStore.overdueTasks.length ? 'Needs attention' : 'Healthy pipeline',
  },
])

const approvals = computed(() => documentStore.pendingApprovals)

const agenda = computed(() => {
  if (calendarStore.todayAgenda.length > 0) {
    return calendarStore.todayAgenda.map((event) => ({
      time: event.time,
      title: event.title,
      matter: event.matter ?? 'General',
      type: event.type,
    }))
  }

  return calendarStore.upcomingEvents.slice(0, 3).map((event) => ({
    time: `${event.date} ${event.time}`,
    title: event.title,
    matter: event.matter ?? 'General',
    type: event.type,
  }))
})

// Mini calendar for dashboard
const currentMonth = computed(() => currentDate.value.getMonth())
const currentYear = computed(() => currentDate.value.getFullYear())

const monthName = computed(() => {
  return currentDate.value.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' })
})

const calendarDays = computed(() => {
  const year = currentYear.value
  const month = currentMonth.value
  
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startingDayOfWeek = firstDay.getDay()
  const daysInMonth = lastDay.getDate()
  
  const days: Array<{ day: number; date: string; isCurrentMonth: boolean; hasEvents: boolean }> = []
  
  // Previous month's trailing days
  const prevMonth = new Date(year, month, 0)
  const prevMonthDays = prevMonth.getDate()
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const day = prevMonthDays - i
    const date = new Date(year, month - 1, day).toISOString().split('T')[0]
    days.push({
      day,
      date,
      isCurrentMonth: false,
      hasEvents: hasEventsOnDate(date),
    })
  }
  
  // Current month's days
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day).toISOString().split('T')[0]
    days.push({
      day,
      date,
      isCurrentMonth: true,
      hasEvents: hasEventsOnDate(date),
    })
  }
  
  // Next month's leading days
  const remainingCells = 42 - days.length
  for (let day = 1; day <= remainingCells; day++) {
    const date = new Date(year, month + 1, day).toISOString().split('T')[0]
    days.push({
      day,
      date,
      isCurrentMonth: false,
      hasEvents: hasEventsOnDate(date),
    })
  }
  
  return days
})

function hasEventsOnDate(date: string) {
  return calendarStore.events.some(event => event.date === date)
}

function isToday(date: string) {
  const today = new Date().toISOString().split('T')[0]
  return date === today
}

function getEventsForDate(date: string) {
  return calendarStore.events.filter(event => event.date === date)
}

function getEventTypeColor(type: string) {
  if (type === 'Court') return 'danger'
  if (type === 'Client') return 'primary'
  if (type === 'Task') return 'warning'
  return 'info'
}

const upcomingScheduledEvents = computed(() => {
  return calendarStore.upcomingEvents.slice(0, 5)
})

onMounted(() => {
  pageTitle.value = 'Firm Overview'
})
</script>

<template>
  <section class="dashboard">
    <div class="columns is-multiline">
      <div
        v-for="(card, index) in matterSummary"
        :key="card.label"
        class="column is-6-tablet is-3-desktop"
      >
        <VCard class="dashboard-card is-flex is-align-items-center is-justify-content-space-between">
          <div>
            <p class="is-size-7 has-text-grey">{{ card.label }}</p>
            <h3 class="is-size-3 has-text-weight-semibold mt-2">{{ card.value }}</h3>
            <p class="is-size-7 has-text-success mt-1">{{ card.trend }}</p>
          </div>
          <VIconBox
            size="medium"
            color="primary"
            :class="['is-rounded', index === 3 && 'is-danger']"
          >
            <VIcon :icon="card.icon" />
          </VIconBox>
        </VCard>
      </div>
    </div>

    <div class="columns is-variable is-6">
      <div class="column is-8-desktop is-12-tablet">
        <VCard class="mb-6">
          <template #header>
            <div class="is-flex is-align-items-center is-justify-content-space-between">
              <div>
                <h4 class="is-size-5 has-text-weight-semibold">Workflow Snapshot</h4>
                <p class="is-size-7 has-text-grey">
                  Matters by stage for the past 30 days
                </p>
              </div>
              <VTag color="primary" rounded>Live</VTag>
            </div>
          </template>
          <div class="placeholder-chart">
            <VPlaceloadWrap>
              <VPlaceload
                class="mb-4"
                height="12"
                width="100%"
              />
              <VPlaceload
                class="mb-4"
                height="12"
                width="95%"
              />
              <VPlaceload height="12" width="98%" />
            </VPlaceloadWrap>
          </div>
        </VCard>

        <VCard>
          <template #header>
            <div class="is-flex is-align-items-center is-justify-content-space-between">
              <h4 class="is-size-5 has-text-weight-semibold">Approvals in Progress</h4>
              <RouterLink class="is-size-7 has-text-primary" to="/app/documents">
                View all
              </RouterLink>
            </div>
          </template>
          <VFlexTable
            :data="approvals"
            :columns="{
              id: 'Request',
              matter: 'Matter',
              requestedBy: 'Requested By',
              due: 'Due',
              status: 'Status',
            }"
            clickable
            @rowClick="row => router.push(`/app/documents/${row.id}`)"
          >
            <template #body-cell="{ column, value }">
              <span v-if="column.key === 'status'">
                <VTag
                  :color="value.includes('Awaiting Partner') ? 'warning' : 'info'"
                  rounded
                >
                  {{ value }}
                </VTag>
              </span>
              <span v-else>
                {{ value }}
              </span>
            </template>
          </VFlexTable>
          <VPlaceholderSection
            v-if="approvals.length === 0"
            title="No approvals pending"
            subtitle="All documents are either in draft or already executed."
          />
        </VCard>
      </div>

      <div class="column is-4-desktop is-12-tablet">
        <!-- Mini Calendar -->
        <VCard class="mb-6">
          <template #header>
            <div class="is-flex is-align-items-center is-justify-content-space-between">
              <h4 class="is-size-5 has-text-weight-semibold">Calendar</h4>
              <VButton
                to="/app/calendar"
              >
                View Full
              </VButton>
            </div>
          </template>
          <div class="mini-calendar">
            <div class="calendar-month-header">
              <h5 class="is-size-6 has-text-weight-semibold">{{ monthName }}</h5>
            </div>
            <div class="calendar-weekdays-mini">
              <div class="weekday-mini">S</div>
              <div class="weekday-mini">M</div>
              <div class="weekday-mini">T</div>
              <div class="weekday-mini">W</div>
              <div class="weekday-mini">T</div>
              <div class="weekday-mini">F</div>
              <div class="weekday-mini">S</div>
            </div>
            <div class="calendar-days-mini">
              <div
                v-for="(dayInfo, index) in calendarDays"
                :key="index"
                :class="[
                  'calendar-day-mini',
                  !dayInfo.isCurrentMonth && 'is-other-month',
                  isToday(dayInfo.date) && 'is-today',
                  dayInfo.hasEvents && 'has-events',
                ]"
                :title="dayInfo.hasEvents ? `${getEventsForDate(dayInfo.date).length} event(s)` : ''"
              >
                {{ dayInfo.day }}
                <div
                  v-if="dayInfo.hasEvents"
                  class="event-dot"
                  :class="`is-${getEventTypeColor(getEventsForDate(dayInfo.date)[0]?.type || 'info')}`"
                />
              </div>
            </div>
          </div>
        </VCard>

        <!-- Scheduled Events -->
        <VCard>
          <template #header>
            <div class="is-flex is-align-items-center is-justify-content-space-between">
              <h4 class="is-size-5 has-text-weight-semibold">Scheduled Events</h4>
              <VButton
                to="/app/calendar"
              >
                View All
              </VButton>
            </div>
          </template>
          <div class="scheduled-events">
            <div
              v-for="event in upcomingScheduledEvents"
              :key="event.id"
              class="event-item"
              @click="router.push('/app/calendar')"
            >
              <div class="event-date">
                <div class="event-day">{{ new Date(event.date).getDate() }}</div>
                <div class="event-month">{{ new Date(event.date).toLocaleDateString('en-MY', { month: 'short' }) }}</div>
              </div>
              <div class="event-details">
                <div class="is-flex is-align-items-center is-justify-content-space-between">
                  <p class="is-size-6 has-text-weight-semibold">{{ event.title }}</p>
                  <VTag
                    :color="getEventTypeColor(event.type)"
                    rounded
                  >
                    {{ event.type }}
                  </VTag>
                </div>
                <p class="is-size-7 has-text-grey mt-1">
                  <VIcon
                    icon="lucide:clock"
                    size="small"
                  />
                  {{ event.time }}
                </p>
                <p class="is-size-7 has-text-grey">{{ event.matter ?? 'General' }}</p>
              </div>
            </div>
            <div
              v-if="upcomingScheduledEvents.length === 0"
              class="has-text-grey is-size-7 has-text-centered py-4"
            >
              No upcoming events scheduled
            </div>
          </div>
        </VCard>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.dashboard-card {
  min-height: 140px;
}

.placeholder-chart {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vertical-timeline {
  display: grid;
  row-gap: 1.25rem;
}

.timeline-entry {
  display: grid;
  grid-template-columns: 60px 1fr;
  column-gap: 1rem;
  align-items: center;
}

.timeline-time {
  font-weight: 600;
  color: var(--dark-text);
}

.timeline-content p {
  margin-bottom: 0.35rem;
}

// Mini Calendar Styles
.mini-calendar {
  padding: 0.5rem 0;
}

.calendar-month-header {
  text-align: center;
  margin-bottom: 0.75rem;
}

.calendar-weekdays-mini {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.25rem;
  margin-bottom: 0.5rem;
}

.weekday-mini {
  text-align: center;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--muted-grey);
  padding: 0.25rem;
}

.calendar-days-mini {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.25rem;
}

.calendar-day-mini {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  border-radius: 6px;
  position: relative;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--dark-text);

  &:hover {
    background: color-mix(in oklab, var(--primary), transparent 90%);
  }

  &.is-other-month {
    color: var(--light-text);
    opacity: 0.4;
  }

  &.is-today {
    background: var(--primary);
    color: var(--white);
    font-weight: 700;
  }

  &.has-events {
    &::after {
      content: '';
      position: absolute;
      bottom: 2px;
      left: 50%;
      transform: translateX(-50%);
      width: 4px;
      height: 4px;
      border-radius: 50%;
    }
  }

  .event-dot {
    position: absolute;
    bottom: 2px;
    left: 50%;
    transform: translateX(-50%);
    width: 4px;
    height: 4px;
    border-radius: 50%;

    &.is-primary {
      background: var(--primary);
    }

    &.is-danger {
      background: var(--danger);
    }

    &.is-warning {
      background: var(--warning);
    }

    &.is-info {
      background: var(--info);
    }
  }
}

// Scheduled Events Styles
.scheduled-events {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.event-item {
  display: flex;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  background: color-mix(in oklab, var(--fade-grey), transparent 90%);
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: color-mix(in oklab, var(--primary), transparent 95%);
    transform: translateX(4px);
  }
}

.event-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  padding: 0.5rem;
  background: var(--white);
  border-radius: 8px;
  border: 1px solid var(--border);
}

.event-day {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
}

.event-month {
  font-size: 0.65rem;
  color: var(--muted-grey);
  text-transform: uppercase;
  margin-top: 0.25rem;
}

.event-details {
  flex: 1;
  min-width: 0;
}

.is-dark {
  .calendar-day-mini {
    &.is-today {
      background: var(--primary);
    }
  }

  .event-date {
    background: color-mix(in oklab, var(--dark-sidebar), white 2%);
    border-color: color-mix(in oklab, var(--dark-sidebar), white 16%);
  }

  .event-item {
    background: color-mix(in oklab, var(--dark-sidebar), white 4%);

    &:hover {
      background: color-mix(in oklab, var(--primary), transparent 90%);
    }
  }
}
</style>
