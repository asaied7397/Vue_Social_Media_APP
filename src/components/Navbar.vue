<template>
  <header class="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <nav class="h-16 flex items-center justify-between">
        <router-link to="/" class="flex items-center gap-2">
          <div
            class="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold"
          >
            FH
          </div>

          <div class="leading-tight">
            <p class="text-sm font-semibold text-slate-900">FaceHook</p>
            <p class="text-xs text-slate-500 -mt-0.5">Connect & share</p>
          </div>
        </router-link>

        <div class="hidden sm:flex items-center gap-2">
          <template v-if="isLoggedIn">
            <router-link to="/" :class="`${linkBase} ${isActive('/') ? linkActive : linkInactive}`">
              Home
            </router-link>

            <router-link
              to="/profile"
              :class="`${linkBase} ${isActive('/profile') ? linkActive : linkInactive}`"
            >
              Profile
            </router-link>

            <router-link
              to="/feed"
              :class="`${linkBase} ${isActive('/feed') ? linkActive : linkInactive}`"
            >
              Feed
            </router-link>

            <NotificationsButton :isLoggedIn="isLoggedIn" />
          </template>
        </div>

        <div class="flex items-center gap-2">
          <template v-if="isLoggedIn">
            <span class="hidden sm:inline-flex text-sm text-slate-600">
              Welcome
              <span class="ml-1 font-semibold text-slate-900">
                {{ loggedUser?.name || 'User' }}
              </span>
            </span>

            <Dropdown>
              <template #trigger>
                <Avatar
                  :src="loggedUser?.photo || 'https://i.pravatar.cc/150?u=a042581f4e29026704d'"
                  class="transition-transform cursor-pointer hover:scale-110"
                />
              </template>

              <DropdownItem>
                <router-link to="/profile">
                  <p class="font-semibold h-14 flex items-center">
                    Signed in as
                    <span class="ml-1 text-teal-800 font-bold">
                      {{ loggedUser?.name || 'User' }}
                    </span>
                  </p>
                </router-link>
              </DropdownItem>

              <DropdownItem>My Settings</DropdownItem>
              <DropdownItem>Help & Feedback</DropdownItem>
              <DropdownItem @click="handleLogout">Log Out</DropdownItem>
            </Dropdown>
          </template>

          <template v-else>
            <router-link
              to="/login"
              class="hidden sm:inline-flex rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
            >
              Sign in
            </router-link>

            <router-link
              to="/register"
              class="inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99]"
            >
              Create account
            </router-link>
          </template>
        </div>
      </nav>
    </div>
  </header>
</template>

<script>
import { useRouter, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import Swal from 'sweetalert2'
import { useAuthStore } from '../stores/auth'
import Avatar from './Avatar.vue'
import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'
import NotificationsButton from './NotificationsButton.vue'

export default {
  components: {
    Avatar,
    Dropdown,
    DropdownItem,
    NotificationsButton,
  },

  setup() {
    const router = useRouter()
    const route = useRoute()

    const authStore = useAuthStore()
    const { loggedUser, isLoggedIn } = storeToRefs(authStore)

    const linkBase =
      'text-sm font-medium px-3 py-2 rounded-xl transition-colors focus:outline-none focus:ring-4 focus:ring-slate-200'
    const linkInactive = 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    const linkActive = 'text-slate-100 bg-slate-900'

    const isActive = (path) => route.path === path

    const handleLogout = async () => {
      const result = await Swal.fire({
        icon: 'warning',
        title: 'Logout?',
        text: 'Are you sure you want to logout?',
        showCancelButton: true,
        confirmButtonText: 'Yes, logout',
        cancelButtonText: 'Cancel',
      })

      if (!result.isConfirmed) return

      authStore.logout()
      router.push('/login')
    }

    return {
      loggedUser,
      isLoggedIn,
      linkBase,
      linkInactive,
      linkActive,
      isActive,
      handleLogout,
    }
  },
}
</script>

<style scoped></style>
