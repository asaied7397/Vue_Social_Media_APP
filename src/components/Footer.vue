<template>
  <footer class="border-t border-slate-200 bg-white max-h-fit sticky bottom-0">
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="pt-3 flex gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-3">
          <div
            class="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold"
          >
            S
          </div>
          <div class="leading-tight">
            <p class="text-sm font-semibold text-slate-900">Social Media</p>
            <p class="text-xs text-slate-500 -mt-0.5">Connect &amp; share</p>
          </div>
        </div>
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-2 text-xs text-slate-500">
            <router-link to="/terms" :class="linkCls">Terms</router-link>
            <span class="text-slate-300">•</span>
            <router-link to="/privacy" :class="linkCls">Privacy</router-link>
            <span class="text-slate-300">•</span>
            <router-link to="/contact" :class="linkCls">Contact</router-link>
          </div>
        </div>
      </div>
      <p class="text-xs text-slate-500 text-center">
        © {{ year }} Social Media. All rights reserved.
      </p>
    </div>
  </footer>
</template>

<script>
export default {
  data() {
    return {
      linkCls:
        'text-slate-600 hover:text-slate-900 transition-colors focus:outline-none focus:ring-4 focus:ring-slate-200 rounded-lg px-2 py-1',
      year: new Date().getFullYear(),
    }
  },
}
</script>

<style scoped></style>
