<template>
  <div>
    <!-- Loading state -->
    <div v-if="isLoggedIn && isLoading" class="flex justify-center items-center min-h-screen py-10">
      <span class="text-xl text-slate-600">Loading posts...</span>
    </div>

    <!-- Error state -->
    <div
      v-else-if="isLoggedIn && isError"
      class="bg-slate-50 px-4 py-10 flex items-center justify-center min-h-screen"
    >
      <div
        class="w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-10 shadow-lg ring-1 ring-slate-200"
      >
        <h2 class="text-xl font-semibold text-slate-900">There is an Error: {{ error?.name }}</h2>
        <p class="mt-2 text-sm text-slate-500">{{ error?.message }}</p>
      </div>
    </div>

    <!-- Not logged in -->
    <div v-else-if="!isLoggedIn" class="bg-slate-50 px-4 py-10 flex items-center justify-center">
      <div
        class="w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-10 shadow-lg ring-1 ring-slate-200"
      >
        <div class="flex items-start gap-4">
          <div
            class="h-11 w-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-bold"
          >
            !
          </div>

          <div class="flex-1">
            <h1 class="text-xl sm:text-2xl font-semibold text-slate-900">
              Please login to continue
            </h1>

            <p class="mt-2 text-sm text-slate-500">
              You need an account to access your feed and profile. Sign in to continue, or create a
              new account in seconds.
            </p>

            <div class="mt-6 flex flex-col sm:flex-row gap-3">
              <router-link
                to="/login"
                class="inline-flex justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99]"
              >
                Sign in
              </router-link>

              <router-link
                to="/register"
                class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
              >
                Create account
              </router-link>
            </div>
          </div>
        </div>

        <div class="mt-8 rounded-xl bg-slate-50 p-4 border border-slate-200">
          <p class="text-xs text-slate-500">
            Tip: After login, you’ll see personalized content here.
          </p>
        </div>
      </div>
    </div>

    <!-- Logged in -->
    <div v-else class="bg-slate-50 px-4 py-10">
      <div class="mx-auto mb-6">
        <PostCreation :user="loggedUser" />
      </div>
      <div class="bg-slate-50 px-4 py-10">
        <div class="space-y-8">
          <Post v-for="post in posts" :key="post._id || post.id" :post="post" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, watch } from 'vue'
import { useQuery } from 'vue-query'
import { storeToRefs } from 'pinia'
import Swal from 'sweetalert2'
import { useAuthStore } from '../stores/auth'
import { getAllPosts } from '../data/api/api'
import Post from './Post.vue'
import PostCreation from './PostCreation.vue'

export default {
  components: {
    Post,
    PostCreation,
  },

  setup() {
    const authStore = useAuthStore()
    const { loggedUser, isLoggedIn } = storeToRefs(authStore)

    const {
      data: postsData,
      isLoading,
      isError,
      error,
    } = useQuery('getAllPosts', getAllPosts, {
      enabled: isLoggedIn,
    })

    const posts = computed(() => {
      return postsData.value?.data?.data?.posts || []
    })

    watch(isError, async (hasError) => {
      if (!hasError) return

      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.value?.message || 'An error occurred',
      })
    })

    return {
      loggedUser,
      isLoggedIn,
      posts,
      isLoading,
      isError,
      error,
    }
  },
}
</script>

<style scoped></style>
