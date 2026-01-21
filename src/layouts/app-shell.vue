<script setup lang="ts">
import type { SidebarItem } from '/@src/components/layouts/sidebar/sidebar.types'

const router = useRouter()
const userSession = useUserSession()
const pageTitle = useVueroContext<string>('page-title')

const currentUser = computed(() => userSession.user ?? {
  fullName: 'Guest User',
  role: 'Observer',
})

const sidebarLinks = ref<SidebarItem[]>([
  {
    type: 'link',
    id: 'dashboard',
    icon: 'lucide:layout-dashboard',
    label: 'Dashboard',
    to: '/app',
  },
  {
    type: 'link',
    id: 'matters',
    icon: 'lucide:briefcase-business',
    label: 'Matters',
    to: '/app/matters',
  },
  {
    type: 'link',
    id: 'documents',
    icon: 'lucide:folder-kanban',
    label: 'Documents',
    to: '/app/documents',
  },
  {
    type: 'link',
    id: 'tasks',
    icon: 'lucide:list-checks',
    label: 'Tasks',
    to: '/app/tasks',
  },
  {
    type: 'link',
    id: 'calendar',
    icon: 'lucide:calendar-clock',
    label: 'Calendar',
    to: '/app/calendar',
  },
  {
    type: 'subsidebar',
    id: 'admin',
    icon: 'lucide:shield-check',
    label: 'Admin',
    subsidebar: {
      label: 'Administration',
      items: [
        {
          type: 'link',
          label: 'User Access',
          to: '/app/admin/users',
        },
        {
          type: 'link',
          label: 'Document Templates',
          to: '/app/admin/templates',
        },
        {
          type: 'link',
          label: 'Audit Log',
          to: '/app/admin/audit-log',
        },
      ],
    },
  },
])

async function handleLogout(event: Event) {
  event.preventDefault()
  await userSession.logoutUser()
  router.push('/auth')
}

const sidebarLinksBottom = ref<SidebarItem[]>([
  {
    type: 'link',
    id: 'support',
    icon: 'lucide:life-buoy',
    label: 'Support',
    to: '/app/support',
  },
  {
    type: 'action',
    id: 'logout',
    icon: 'lucide:log-out',
    label: 'Sign out',
    onClick: handleLogout,
  },
])

const userInitials = computed(() => {
  const name = currentUser.value?.fullName ?? currentUser.value?.name ?? 'User'
  const initials = name
    .split(' ')
    .map((part: string) => part?.[0] ?? '')
    .join('')
    .slice(0, 2)
  return initials.toUpperCase()
})
</script>

<template>
  <SidebarLayout
    :links="sidebarLinks"
    :links-bottom="sidebarLinksBottom"
    size="full"
    open-on-mounted
  >
    <template #logo>
      <RouterLink
        class="is-flex is-align-items-center"
        to="/app"
      >
        <VIconBox
          color="primary"
          class="is-rounded is-size-6 mr-3"
        >
          <VIcon icon="lucide:scale" />
        </VIconBox>
        <span class="is-size-5 has-text-weight-semibold"></span>
      </RouterLink>
    </template>

    <template #toolbar>
      <VDarkmodeToggle />

      <VDropdown
        mode="click"
        class="ml-3"
      >
        <template #button>
          <VAvatar
            color="primary"
            class="is-circular"
            size="small"
            :initials="userInitials"
          />
        </template>

        <template #content>
          <div class="dropdown-head">
            <h4>{{ currentUser?.fullName ?? currentUser?.name ?? 'User' }}</h4>
            <p class="is-size-7 has-text-grey">{{ currentUser?.role ?? 'Member' }}</p>
          </div>
          <div class="dropdown-body">
            <RouterLink
              to="/app/profile"
              class="dropdown-item"
            >
              <VIcon icon="lucide:user-round" />
              <span>Profile</span>
            </RouterLink>
            <RouterLink
              to="/app/settings"
              class="dropdown-item"
            >
              <VIcon icon="lucide:settings-2" />
              <span>Settings</span>
            </RouterLink>
          </div>
          <div class="dropdown-foot">
            <VButton
              block
              color="primary"
              @click="handleLogout"
            >
              Sign out
            </VButton>
          </div>
        </template>
      </VDropdown>
    </template>

    <template #toolbar-mobile>
      <VDarkmodeToggle />
    </template>

    <template #page-heading>
      <SidebarPageHeading>
        {{ pageTitle }}
      </SidebarPageHeading>
    </template>

    <slot />
  </SidebarLayout>
</template>

