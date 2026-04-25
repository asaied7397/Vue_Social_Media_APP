<template>
  <div
    class="group rounded-2xl bg-white p-5 shadow-lg ring-1 ring-slate-200 hover:ring-slate-300 transition"
    @click="$emit('card-click')"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div
          class="h-12 w-12 rounded-2xl bg-slate-100 ring-1 ring-slate-200 overflow-hidden shrink-0 flex items-center justify-center"
        >
          <img
            v-if="photo"
            :src="photo"
            :alt="name"
            class="h-full w-full object-cover"
            @error="handleImageError"
          />

          <span v-else class="text-xs font-bold text-slate-700">
            {{ initials || 'U' }}
          </span>
        </div>

        <div class="min-w-0">
          <p class="text-sm font-semibold text-slate-900 truncate">
            {{ name }}
          </p>

          <p class="mt-0.5 text-xs text-slate-500 truncate">
            {{ email || username }}
          </p>
        </div>
      </div>

      <div class="shrink-0">
        <slot name="right">
          <button
            type="button"
            :class="[
              'inline-flex items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99]',
              isFollowing
                ? 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
                : 'bg-slate-900 text-white hover:bg-slate-800',
            ]"
          >
            {{ isFollowing ? 'Following' : 'Follow' }}
          </button>
        </slot>
      </div>
    </div>

    <div class="mt-4 flex flex-wrap gap-2">
      <Stat label="Followers" :value="user?.followersCount" />
      <Stat label="Following" :value="user?.followingCount" />
      <Stat label="Bookmarks" :value="user?.bookmarksCount" />
    </div>

    <div class="mt-4 flex items-center justify-between gap-3">
      <router-link
        :to="id ? `/users/${id}` : '#'"
        class="text-sm font-semibold text-slate-900 hover:underline"
        @click.stop.prevent="!id"
      >
        View profile →
      </router-link>

      <span class="text-[11px] text-slate-500"> Joined {{ joinedDate }} </span>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'

const fallbackPhoto =
  'https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png'

const Stat = {
  props: {
    label: String,
    value: [String, Number],
  },

  template: `
    <div class="min-w-21 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
      <p class="text-[11px] text-slate-500">{{ label }}</p>
      <p class="mt-0.5 text-sm font-semibold text-slate-900">{{ value ?? 0 }}</p>
    </div>
  `,
}

export default {
  emits: ['card-click'],

  components: {
    Stat,
  },

  props: {
    item: {
      type: Object,
      default: null,
    },
    user: {
      type: Object,
      default: null,
    },
  },

  setup(props) {
    const isFollowing = computed(() => props.item?.isFollowing ?? false)

    const user = computed(() => {
      return props.user || props.item?.user || props.item || null
    })

    const id = computed(() => user.value?._id || user.value?.id)
    const name = computed(() => user.value?.name || 'Unknown user')
    const email = computed(() => user.value?.email)
    const photo = computed(() => user.value?.photo || fallbackPhoto)

    const initials = computed(() => {
      return name.value
        .trim()
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('')
    })

    const username = computed(() => {
      return `@${name.value.toLowerCase().replace(/\s+/g, '')}`
    })

    const joinedDate = computed(() => {
      return user.value?.createdAt ? new Date(user.value.createdAt).toLocaleDateString() : '—'
    })

    function handleImageError(e) {
      e.target.src = fallbackPhoto
    }

    return {
      user,
      id,
      name,
      email,
      photo,
      initials,
      username,
      isFollowing,
      joinedDate,
      handleImageError,
    }
  },
}
</script>

<style scoped></style>
