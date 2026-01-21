<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useCalendarStore } from '/@src/stores/calendar-store'
import { useMatterStore } from '/@src/stores/matter-store'

const pageTitle = useVueroContext<string>('page-title')
const calendarStore = useCalendarStore()
const matterStore = useMatterStore()

const currentDate = ref(new Date())
const filters = reactive({
  practice: 'all',
  owner: 'all',
})

const filteredEvents = computed(() => {
  return calendarStore.events.filter((event) => {
    const matter = event.matterId ? matterStore.findMatter(event.matterId) : undefined
    const matchesPractice =
      filters.practice === 'all' ||
      matter?.practice.toLowerCase().includes(filters.practice.replace('-', ' '))

    const matchesOwner =
      filters.owner === 'all'
        ? true
        : filters.owner === 'partners'
          ? (matter?.partner ?? '').toLowerCase().includes('lim')
          : filters.owner === 'me'
            ? (matter?.partner ?? '').toLowerCase().includes('lim')
            : true

    return matchesPractice && matchesOwner
  })
})

const upcomingEvents = computed(() =>
  filteredEvents.value
    .slice()
    .sort(
      (a, b) =>
        new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime(),
    ),
)

// Calendar month view
const currentMonth = computed(() => currentDate.value.getMonth())
const currentYear = computed(() => currentDate.value.getFullYear())

const monthName = computed(() => {
  return currentDate.value.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' })
})

const calendarDays = computed(() => {
  const year = currentYear.value
  const month = currentMonth.value
  
  // First day of the month
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  // Day of week for first day (0 = Sunday, 6 = Saturday)
  const startingDayOfWeek = firstDay.getDay()
  
  // Total days in month
  const daysInMonth = lastDay.getDate()
  
  const days: Array<{ day: number; date: string; isCurrentMonth: boolean; events: any[] }> = []
  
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
      events: getEventsForDate(date),
    })
  }
  
  // Current month's days
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day).toISOString().split('T')[0]
    days.push({
      day,
      date,
      isCurrentMonth: true,
      events: getEventsForDate(date),
    })
  }
  
  // Next month's leading days to fill the week
  const remainingCells = 42 - days.length // 6 weeks * 7 days
  for (let day = 1; day <= remainingCells; day++) {
    const date = new Date(year, month + 1, day).toISOString().split('T')[0]
    days.push({
      day,
      date,
      isCurrentMonth: false,
      events: getEventsForDate(date),
    })
  }
  
  return days
})

function getEventsForDate(date: string) {
  return filteredEvents.value.filter(event => event.date === date)
}

function isToday(date: string) {
  const today = new Date().toISOString().split('T')[0]
  return date === today
}

function previousMonth() {
  currentDate.value = new Date(currentYear.value, currentMonth.value - 1, 1)
}

function nextMonth() {
  currentDate.value = new Date(currentYear.value, currentMonth.value + 1, 1)
}

function goToToday() {
  currentDate.value = new Date()
}

function handleNewEvent() {
  const matter = matterStore.matters[0]
  calendarStore.addEvent({
    id: `CAL-${Math.floor(3000 + Math.random() * 5000)}`,
    title: 'Client catch-up',
    date: new Date().toISOString().slice(0, 10),
    time: '15:00',
    matterId: matter?.id,
    matter: matter?.title ?? 'General',
    type: 'Client',
  })
}

function getEventTypeColor(type: string) {
  if (type === 'Court') return 'danger'
  if (type === 'Client') return 'primary'
  if (type === 'Task') return 'warning'
  return 'info'
}

function formatTime(time: string) {
  return time
}

onMounted(() => {
  pageTitle.value = 'Calendar & Deadlines'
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
  <section class="calendar-view">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-5">
      <div class="is-flex is-align-items-center">
        <VControl class="mr-3">
          <VSelect v-model="filters.practice">
            <option value="all">All practice groups</option>
            <option value="corporate">Corporate</option>
            <option value="litigation">Litigation</option>
            <option value="real-estate">Real Estate</option>
            <option value="intellectual property">Intellectual Property</option>
          </VSelect>
        </VControl>
        <VControl>
          <VSelect v-model="filters.owner">
            <option value="all">All owners</option>
            <option value="me">Assigned to me</option>
            <option value="partners">Partners</option>
          </VSelect>
        </VControl>
      </div>
      <div class="buttons">
        <VButton icon="lucide:calendar-plus" color="primary" @click="handleNewEvent">
          New event
        </VButton>
        <VButton icon="lucide:arrow-down-to-line">
          Export ICS
        </VButton>
      </div>
    </div>

    <div class="columns">
      <div class="column is-9">
        <VCard>
          <template #header>
            <div class="is-flex is-justify-content-space-between is-align-items-center">
              <div class="is-flex is-align-items-center">
                <VButton
                  icon="lucide:chevron-left"
                  size="small"
                  @click="previousMonth"
                />
                <h3 class="is-size-5 has-text-weight-semibold mx-4">{{ monthName }}</h3>
                <VButton
                  icon="lucide:chevron-right"
                  size="small"
                  @click="nextMonth"
                />
              </div>
              <VButton
                size="small"
                @click="goToToday"
              >
                Today
              </VButton>
            </div>
          </template>
          <div class="calendar-grid">
            <div class="calendar-weekdays">
              <div class="calendar-weekday">Sun</div>
              <div class="calendar-weekday">Mon</div>
              <div class="calendar-weekday">Tue</div>
              <div class="calendar-weekday">Wed</div>
              <div class="calendar-weekday">Thu</div>
              <div class="calendar-weekday">Fri</div>
              <div class="calendar-weekday">Sat</div>
            </div>
            <div class="calendar-days">
              <div
                v-for="(dayInfo, index) in calendarDays"
                :key="index"
                :class="[
                  'calendar-day',
                  !dayInfo.isCurrentMonth && 'is-other-month',
                  isToday(dayInfo.date) && 'is-today',
                ]"
              >
                <div class="calendar-day-number">{{ dayInfo.day }}</div>
                <div class="calendar-day-events">
                  <div
                    v-for="(event, eventIndex) in dayInfo.events.slice(0, 3)"
                    :key="eventIndex"
                    :class="['calendar-event', `is-${getEventTypeColor(event.type)}`]"
                    :title="`${event.time} - ${event.title}`"
                  >
                    <span class="calendar-event-time">{{ formatTime(event.time) }}</span>
                    <span class="calendar-event-title">{{ event.title }}</span>
                  </div>
                  <div
                    v-if="dayInfo.events.length > 3"
                    class="calendar-event-more"
                  >
                    +{{ dayInfo.events.length - 3 }} more
                  </div>
                </div>
              </div>
            </div>
          </div>
        </VCard>
      </div>
      <div class="column is-3">
        <VCard>
          <template #header>
            <h4 class="is-size-6 has-text-weight-semibold">Upcoming</h4>
          </template>
          <div class="event-list">
            <div
              v-for="event in upcomingEvents"
              :key="event.id"
              class="event-card"
            >
              <div class="is-flex is-justify-content-space-between is-align-items-center">
                <VTag
                  :color="
                    event.type === 'Court'
                      ? 'danger'
                      : event.type === 'Client'
                        ? 'primary'
                        : 'info'
                  "
                  rounded
                >
                  {{ event.type }}
                </VTag>
                <span class="is-size-7 has-text-grey">{{ event.date }} • {{ event.time }}</span>
              </div>
              <p class="is-size-6 has-text-weight-semibold mt-2">{{ event.title }}</p>
              <p class="is-size-7 has-text-grey">{{ event.matter }}</p>
            </div>
            <div
              v-if="upcomingEvents.length === 0"
              class="has-text-grey is-size-7"
            >
              No upcoming events match your filters.
            </div>
          </div>
        </VCard>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.calendar-grid {
  display: flex;
  flex-direction: column;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  border-bottom: 2px solid var(--border);
  margin-bottom: 0.5rem;
}

.calendar-weekday {
  padding: 0.75rem;
  text-align: center;
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--muted-grey);
  text-transform: uppercase;
}

.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  background: var(--border);
  border: 1px solid var(--border);
}

.calendar-day {
  min-height: 100px;
  background: var(--white);
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: color-mix(in oklab, var(--primary), transparent 95%);
  }

  &.is-other-month {
    background: color-mix(in oklab, var(--fade-grey), transparent 90%);
    opacity: 0.5;
  }

  &.is-today {
    background: color-mix(in oklab, var(--primary), transparent 90%);
    border: 2px solid var(--primary);

    .calendar-day-number {
      color: var(--primary);
      font-weight: 700;
    }
  }
}

.calendar-day-number {
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
  color: var(--dark-text);
}

.calendar-day-events {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  overflow: hidden;
}

.calendar-event {
  font-size: 0.7rem;
  padding: 0.2rem 0.35rem;
  border-radius: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.25rem;

  &.is-primary {
    background: color-mix(in oklab, var(--primary), transparent 85%);
    color: var(--primary);
    border-left: 2px solid var(--primary);
  }

  &.is-danger {
    background: color-mix(in oklab, var(--danger), transparent 85%);
    color: var(--danger);
    border-left: 2px solid var(--danger);
  }

  &.is-warning {
    background: color-mix(in oklab, var(--warning), transparent 85%);
    color: var(--warning);
    border-left: 2px solid var(--warning);
  }

  &.is-info {
    background: color-mix(in oklab, var(--info), transparent 85%);
    color: var(--info);
    border-left: 2px solid var(--info);
  }
}

.calendar-event-time {
  font-weight: 600;
  font-size: 0.65rem;
}

.calendar-event-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.calendar-event-more {
  font-size: 0.7rem;
  color: var(--muted-grey);
  font-weight: 500;
  padding: 0.2rem 0.35rem;
}

.event-list {
  display: grid;
  row-gap: 1rem;
}

.event-card {
  padding: 0.75rem;
  border-radius: 12px;
  background: color-mix(in oklab, var(--fade-grey), transparent 90%);
}

.is-dark {
  .calendar-day {
    background: var(--dark-sidebar);

    &.is-other-month {
      background: color-mix(in oklab, var(--dark-sidebar), transparent 50%);
    }

    &.is-today {
      background: color-mix(in oklab, var(--primary), transparent 85%);
    }
  }

  .calendar-weekdays {
    border-bottom-color: color-mix(in oklab, var(--dark-sidebar), white 16%);
  }

  .calendar-days {
    background: color-mix(in oklab, var(--dark-sidebar), white 16%);
    border-color: color-mix(in oklab, var(--dark-sidebar), white 16%);
  }
}
</style>

