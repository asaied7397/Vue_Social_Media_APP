<template>
  <div v-if="!isLoggedIn" class="bg-slate-50 px-4 py-10">
    <div class="mx-auto max-w-2xl rounded-2xl bg-white p-6 sm:p-10 shadow-lg ring-1 ring-slate-200">
      <h1 class="text-xl font-semibold text-slate-900">Feed</h1>
      <p class="mt-2 text-sm text-slate-500">Please login to view your feed.</p>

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
            <h1 class="text-xl sm:text-2xl font-semibold text-slate-900">Home Feed</h1>
            <p class="mt-1 text-sm text-slate-500">Posts from people you follow.</p>
          </div>

          <span v-if="isLoading || isFetching" class="text-xs font-medium text-slate-500">
            Updating...
          </span>
        </div>
      </div>

      <div v-if="isLoading" class="space-y-4">
        <div
          v-for="i in 3"
          :key="i"
          class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-pulse"
        >
          <div class="h-3 w-40 bg-slate-200 rounded"></div>
          <div class="mt-3 h-3 w-2/3 bg-slate-200 rounded"></div>
          <div class="mt-3 h-60 bg-slate-200 rounded-xl"></div>
        </div>
      </div>

      <div v-else-if="isError" class="rounded-2xl border border-red-200 bg-red-50 p-5">
        <p class="text-sm text-red-700">
          {{ error?.response?.data?.message || error?.message || 'Failed to load feed.' }}
        </p>
      </div>

      <template v-else-if="posts.length">
        <div class="space-y-4">
          <Post v-for="p in posts" :key="p?._id || p?.id" :post="p" />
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
        No posts yet. Follow some users to see posts here.
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useQuery } from 'vue-query'
import { storeToRefs } from 'pinia'

import { useAuthStore } from '../stores/auth'
import { getHomeFeed } from '../data/api/api'
import Post from './Post.vue'

export default {
  components: {
    Post,
  },

  setup() {
    const authStore = useAuthStore()
    const { isLoggedIn } = storeToRefs(authStore)

    const page = ref(1)
    const limit = 10

    const { data, isLoading, isError, error, isFetching } = useQuery(
      ['feed', page, limit],
      () =>
        getHomeFeed({
          only: 'following',
          page: page.value,
          limit,
        }),
      {
        enabled: computed(() => isLoggedIn.value),
        keepPreviousData: true,
        staleTime: 15000,
      },
    )

    const posts = computed(() => {
      return (
        data.value?.data?.data?.posts ||
        data.value?.data?.posts ||
        data.value?.data?.data ||
        data.value?.data ||
        []
      )
    })

    const hasNext = computed(() => {
      return (
        posts.value.length === limit ||
        data.value?.data?.data?.hasNextPage ||
        data.value?.data?.hasNextPage ||
        false
      )
    })

    return {
      isLoggedIn,
      page,
      posts,
      hasNext,
      isLoading,
      isError,
      error,
      isFetching,
    }
  },
}
</script>

<style scoped></style>
