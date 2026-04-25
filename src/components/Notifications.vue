<template>
  <div v-if="!isLoggedIn" class="bg-slate-50 px-4 py-10">
    <div class="mx-auto max-w-2xl rounded-2xl bg-white p-6 sm:p-10 shadow-lg ring-1 ring-slate-200">
      <h1 class="text-xl font-semibold text-slate-900">Notifications</h1>
      <p class="mt-2 text-sm text-slate-500">Please login to view notifications.</p>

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
            <h1 class="text-xl sm:text-2xl font-semibold text-slate-900">Notifications</h1>

            <p class="mt-1 text-sm text-slate-500">
              Stay updated with likes, comments, follows and more.
            </p>

            <div
              class="mt-3 inline-flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
            >
              Unread:
              <span class="font-semibold">{{ unreadCount }}</span>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <span v-if="isFetching || isLoading" class="text-xs font-medium text-slate-500">
              Updating...
            </span>

            <button
              type="button"
              @click="markAll()"
              :disabled="markingAll || unreadCount === 0"
              class="inline-flex justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {{ markingAll ? 'Working...' : 'Mark all as read' }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="isLoading" class="space-y-3">
        <div
          v-for="i in 5"
          :key="i"
          class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm animate-pulse"
        >
          <div class="h-3 w-40 bg-slate-200 rounded"></div>
          <div class="mt-3 h-3 w-2/3 bg-slate-200 rounded"></div>
        </div>
      </div>

      <div v-else-if="isError" class="rounded-2xl border border-red-200 bg-red-50 p-5">
        <p class="text-sm text-red-700">{{ errorMessage }}</p>
      </div>

      <template v-else-if="notifications.length">
        <div class="space-y-3">
          <NotificationRow
            v-for="n in notifications"
            :key="n?._id || n?.id"
            :n="n"
            :markingOne="markingOne"
            @mark-read="markOne(n?._id || n?.id)"
          />
        </div>

        <div class="flex items-center justify-between pt-2">
          <button
            type="button"
            @click="page = Math.max(1, page - 1)"
            :disabled="page === 1"
            class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <span class="text-sm text-slate-600">
            Page
            <span class="font-semibold text-slate-900">{{ page }}</span>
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
        You have no notifications yet.
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from 'vue-query'
import { storeToRefs } from 'pinia'
import Swal from 'sweetalert2'

import { useAuthStore } from '../stores/auth'
import {
  getNotifications,
  getUnreadNotificationsCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../data/api/api'
import NotificationRow from './NotificationsRow.vue'

export default {
  components: {
    NotificationRow,
  },

  setup() {
    const queryClient = useQueryClient()

    const authStore = useAuthStore()
    const { isLoggedIn } = storeToRefs(authStore)

    const page = ref(1)
    const limit = 10

    const {
      data: notifRes,
      isLoading,
      isError,
      error,
      isFetching,
    } = useQuery(
      ['notifications', page, limit],
      () =>
        getNotifications({
          page: page.value,
          limit,
        }),
      {
        enabled: computed(() => isLoggedIn.value),
        keepPreviousData: true,
        staleTime: 10000,
      },
    )

    const { data: unreadRes } = useQuery(
      ['notificationsUnreadCount'],
      () => getUnreadNotificationsCount(),
      {
        enabled: computed(() => isLoggedIn.value),
        staleTime: 10000,
      },
    )

    const notifications = computed(() => {
      //   console.log('Raw notifications response:', notifRes.value.data.data)
      return (
        notifRes.value?.data?.data?.notifications ||
        notifRes.value?.data?.notifications ||
        notifRes.value?.data?.data ||
        notifRes.value?.data ||
        []
      )
    })

    const unreadCount = computed(() => {
      const raw =
        unreadRes.value?.data?.data?.count ??
        unreadRes.value?.data?.count ??
        unreadRes.value?.data?.data ??
        unreadRes.value?.data ??
        0

      if (typeof raw === 'number') return raw
      return raw?.unreadCount || raw?.count || 0
    })

    const hasNext = computed(() => {
      return (
        notifications.value.length === limit ||
        notifRes.value?.data?.data?.hasNextPage ||
        notifRes.value?.data?.hasNextPage ||
        false
      )
    })

    const errorMessage = computed(() => {
      return error.value?.response?.data?.message || error.value?.message || 'Failed to load.'
    })

    const { mutate: markOne, isLoading: markingOne } = useMutation(
      (notificationId) => markNotificationAsRead(notificationId),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['notifications'])
          queryClient.invalidateQueries(['notificationsUnreadCount'])
        },

        onError: async (e) => {
          await Swal.fire({
            icon: 'error',
            title: 'Failed',
            text: e?.response?.data?.message || e?.message || 'Try again.',
          })
        },
      },
    )

    const { mutate: markAll, isLoading: markingAll } = useMutation(
      () => markAllNotificationsAsRead(),
      {
        onSuccess: async () => {
          await Swal.fire({
            icon: 'success',
            title: 'All notifications marked as read',
            timer: 900,
            showConfirmButton: false,
          })

          queryClient.invalidateQueries(['notifications'])
          queryClient.invalidateQueries(['notificationsUnreadCount'])
        },

        onError: async (e) => {
          await Swal.fire({
            icon: 'error',
            title: 'Failed',
            text: e?.response?.data?.message || e?.message || 'Try again.',
          })
        },
      },
    )

    return {
      isLoggedIn,
      page,
      notifications,
      unreadCount,
      hasNext,
      errorMessage,
      isLoading,
      isError,
      error,
      isFetching,
      markOne,
      markingOne,
      markAll,
      markingAll,
    }
  },
}
</script>

<style scoped></style>
