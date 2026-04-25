<template>
  <div class="min-h-screen bg-slate-50 px-4 py-10 flex items-center justify-center">
    <div
      class="w-full max-w-2xl rounded-3xl bg-white p-8 sm:p-12 shadow-lg ring-1 ring-slate-200 text-center"
    >
      <!-- Code -->
      <div
        class="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900 text-white text-3xl font-bold"
      >
        404
      </div>

      <!-- Title -->
      <h1 class="mt-6 text-3xl sm:text-4xl font-bold text-slate-900">Page Not Found</h1>

      <!-- Description -->
      <p class="mt-3 text-sm sm:text-base text-slate-500 leading-relaxed">
        The page you’re looking for doesn’t exist, was moved, or the link may be broken.
      </p>

      <!-- Actions -->
      <div class="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <button
          type="button"
          @click="goBack"
          class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
        >
          ← Go Back
        </button>

        <router-link
          to="/"
          class="inline-flex justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99]"
        >
          Go Home
        </router-link>
      </div>

      <!-- Footer -->
      <p class="mt-8 text-xs text-slate-400">Error Code: 404</p>
    </div>
  </div>
</template>

<script>
import { useRouter } from 'vue-router'

export default {
  name: 'NotFound',

  setup() {
    const router = useRouter()

    const goBack = () => {
      router.back()
    }

    return {
      goBack,
    }
  },
}
</script>

<style scoped></style>
