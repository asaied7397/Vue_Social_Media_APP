<template>
  <div v-if="isLoading" class="p-6 text-slate-600">Loading...</div>

  <div v-else-if="isError" class="p-6 text-red-600">Error: {{ error?.message }}</div>

  <Post v-else-if="post" :post="post" :isDetails="true" />
</template>

<script>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useQuery } from 'vue-query'

import { getPostById } from '../data/api/api'
import Post from './Post.vue'

export default {
  components: {
    Post,
  },

  setup() {
    const route = useRoute()

    const postId = computed(() => route.params.id)

    const { data, isLoading, isError, error } = useQuery(
      ['post', postId],
      () => getPostById(postId.value),
      {
        enabled: computed(() => !!postId.value),
      },
    )

    const post = computed(() => {
      return data.value?.data?.data?.post || null
    })

    return {
      post,
      isLoading,
      isError,
      error,
    }
  },
}
</script>

<style scoped></style>
