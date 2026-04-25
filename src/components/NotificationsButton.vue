<template>
  <router-link to="/notifications">
    <div
      class="relative inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
    >
      <span class="text-xl text-slate-700">🔔</span>

      <span
        v-if="unreadCount > 0"
        class="absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full bg-slate-900 text-white text-[11px] font-bold inline-flex items-center justify-center"
      >
        {{ unreadCount > 99 ? '99+' : unreadCount }}
      </span>
    </div>
  </router-link>
</template>

<script>
import { computed } from 'vue'
import { useQuery } from 'vue-query'
import { getUnreadNotificationsCount } from '../data/api/api'

export default {
  props: {
    isLoggedIn: Boolean,
  },

  setup(props) {
    const { data } = useQuery(['notificationsUnreadCount'], () => getUnreadNotificationsCount(), {
      enabled: computed(() => props.isLoggedIn),
      staleTime: 100000,
      refetchInterval: 150000,
    })

    const unreadCount = computed(() => {
      return (
        data.value?.data?.data?.count?.unreadCount ||
        data.value?.data?.count?.unreadCount ||
        data.value?.data?.data?.unreadCount ||
        data.value?.data?.unreadCount ||
        data.value?.data?.data?.count ||
        data.value?.data?.count ||
        0
      )
    })

    return {
      unreadCount,
    }
  },
}
</script>

<style scoped></style>
