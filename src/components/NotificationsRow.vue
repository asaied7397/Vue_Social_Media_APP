<template>
  <div
    :class="[
      'rounded-2xl border bg-white p-5 shadow-sm ring-1',
      isRead ? 'border-slate-200 ring-slate-100' : 'border-slate-900/10 ring-slate-200',
    ]"
  >
    <div class="flex items-start justify-between gap-4">
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <p class="text-sm font-semibold text-slate-900 truncate">
            {{ title }}
          </p>

          <span
            v-if="!isRead"
            class="inline-flex items-center rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white"
          >
            NEW
          </span>
        </div>

        <p class="mt-1 text-sm text-slate-600 whitespace-pre-wrap">
          {{ message }}
        </p>

        <p v-if="formattedDate" class="mt-2 text-xs text-slate-400">
          {{ formattedDate }}
        </p>

        <router-link
          v-if="linkTo"
          :to="linkTo"
          class="mt-2 inline-flex text-xs font-semibold text-slate-900 hover:underline"
        >
          Open →
        </router-link>
      </div>

      <div class="shrink-0 flex items-center gap-2">
        <button
          v-if="!isRead"
          type="button"
          @click="$emit('mark-read')"
          :disabled="markingOne"
          class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {{ markingOne ? '...' : 'Mark as read' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  emits: ['mark-read'],

  props: {
    n: {
      type: Object,
      required: true,
    },
    markingOne: {
      type: Boolean,
      default: false,
    },
  },

  setup(props) {
    const isRead = computed(() => props.n?.read || props.n?.isRead)

    const title = computed(() => {
      return props.n?.title || props.n?.type || 'Notification'
    })

    const message = computed(() => {
      const actorName = props.n?.actor?.name || 'Someone'
      const type = props.n?.type || 'interacted'
      const entityType = props.n?.entityType || 'content'

      return `${actorName} ${type} to your ${entityType}`
    })

    const createdAt = computed(() => props.n?.createdAt)

    const formattedDate = computed(() => {
      return createdAt.value ? new Date(createdAt.value).toLocaleString() : null
    })

    const linkTo = computed(() => {
      const entityId = props.n?.entity?.id || props.n?.entity?._id

      if (entityId) return `/postdetails/${entityId}`
      if (props.n?.userId) return `/users/${props.n.userId}`

      return null
    })

    return {
      isRead,
      title,
      message,
      formattedDate,
      linkTo,
    }
  },
}
</script>

<style scoped></style>
