<template>
  <div v-if="!isLoggedIn" class="bg-slate-50 px-4 py-10">
    <div class="mx-auto max-w-2xl rounded-2xl bg-white p-6 sm:p-10 shadow-lg ring-1 ring-slate-200">
      <h1 class="text-xl font-semibold text-slate-900">Followers</h1>
      <p class="mt-2 text-sm text-slate-500">Please login to view your followers.</p>

      <router-link
        to="/login"
        class="mt-6 inline-flex justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99]"
      >
        Sign in
      </router-link>
    </div>
  </div>

  <div v-else class="bg-slate-50 px-4 py-10">
    <div class="mx-auto max-w-6xl space-y-6">
      <div class="rounded-2xl bg-white p-6 sm:p-8 shadow-lg ring-1 ring-slate-200">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h1 class="text-xl sm:text-2xl font-semibold text-slate-900">Followers</h1>
            <p class="mt-1 text-sm text-slate-500">
              People who follow you
              <span class="font-semibold text-slate-900">({{ total }})</span>
            </p>
          </div>

          <span v-if="isLoading || isFetching" class="text-xs font-medium text-slate-500">
            Updating...
          </span>
        </div>
      </div>

      <div v-if="isLoading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="i in 6"
          :key="i"
          class="rounded-2xl border border-slate-200 bg-white p-4 animate-pulse"
        >
          <div class="flex items-center gap-3">
            <div class="h-11 w-11 rounded-2xl bg-slate-200"></div>
            <div class="flex-1">
              <div class="h-3 w-28 bg-slate-200 rounded"></div>
              <div class="mt-2 h-3 w-16 bg-slate-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="isError" class="rounded-2xl border border-red-200 bg-red-50 p-5">
        <p class="text-sm text-red-700">
          {{ error?.response?.data?.message || error?.message || 'Failed to load followers.' }}
        </p>
      </div>

      <template v-else-if="total">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <UserCard v-for="u in pagedUsers" :key="u?._id || u?.id" :user="u">
            <template #right>
              <router-link
                :to="`/users/${u?._id || u?.id}`"
                class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
              >
                View
              </router-link>
            </template>
          </UserCard>
        </div>

        <div class="flex items-center justify-between pt-2">
          <button
            type="button"
            @click="page = Math.max(1, page - 1)"
            :disabled="!hasPrev"
            class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <span class="text-sm text-slate-600">
            Page <span class="font-semibold text-slate-900">{{ page }}</span> of
            <span class="font-semibold text-slate-900">{{ totalPages }}</span>
          </span>

          <button
            type="button"
            @click="page++"
            :disabled="!hasNext"
            class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </template>

      <div v-else class="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        No followers yet.
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { useQuery } from 'vue-query'
import { storeToRefs } from 'pinia'

import { useAuthStore } from '../stores/auth'
import { fetchUsersWithLimit } from '../data/api/api'
import UserCard from './UserCard.vue'

export default {
  components: {
    UserCard,
  },

  setup() {
    const authStore = useAuthStore()
    const { loggedUser, isLoggedIn } = storeToRefs(authStore)

    const page = ref(1)
    const limit = 12

    const followersIds = computed(() => loggedUser.value?.followers || [])
    const userId = computed(() => loggedUser.value?._id || loggedUser.value?.id)

    const {
      data: followersUsers,
      isLoading,
      isFetching,
      isError,
      error,
    } = useQuery(['followersUsers', userId], () => fetchUsersWithLimit(followersIds.value, 5), {
      enabled: computed(() => isLoggedIn.value && followersIds.value.length > 0),
      staleTime: 60000,
    })

    const users = computed(() => followersUsers.value || [])

    const total = computed(() => users.value.length)

    const totalPages = computed(() => {
      return Math.max(1, Math.ceil(total.value / limit))
    })

    const pagedUsers = computed(() => {
      const start = (page.value - 1) * limit
      const end = start + limit
      return users.value.slice(start, end)
    })

    const hasPrev = computed(() => page.value > 1)
    const hasNext = computed(() => page.value < totalPages.value)

    watch(totalPages, (newTotalPages) => {
      if (page.value > newTotalPages) {
        page.value = newTotalPages
      }
    })

    return {
      isLoggedIn,
      page,
      limit,
      followersIds,
      users,
      total,
      totalPages,
      pagedUsers,
      hasPrev,
      hasNext,
      isLoading,
      isFetching,
      isError,
      error,
    }
  },
}
</script>

<style scoped></style>
