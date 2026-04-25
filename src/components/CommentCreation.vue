<template>
  <form @submit.prevent="handleCommentCreation" class="mt-4">
    <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div class="flex items-center gap-3">
        <label
          class="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer focus-within:outline-none focus-within:ring-4 focus-within:ring-slate-200"
          title="Attach image"
        >
          <span class="text-xl">🖼️</span>
          <input
            ref="imageInput"
            type="file"
            hidden
            accept="image/*"
            @change="handleImagePreview"
          />
        </label>

        <div class="flex-1">
          <input
            v-model="commentContent"
            type="text"
            placeholder="Write a comment..."
            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
          />
        </div>

        <button
          type="submit"
          :disabled="isPosting"
          class="h-10 shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
        >
          <span>📨</span>
          {{ isPosting ? 'Posting...' : 'Send' }}
        </button>
      </div>

      <div v-if="imagePreview" class="mt-4">
        <div class="flex items-center justify-between">
          <p class="text-xs text-slate-500">Attached image</p>

          <button
            type="button"
            @click="clearImage"
            class="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
          >
            ✕ Remove
          </button>
        </div>

        <div class="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img :src="imagePreview" alt="preview" class="w-full max-h-105 object-cover" />
        </div>
      </div>
    </div>
  </form>
</template>

<script>
import { ref } from 'vue'
import { useMutation, useQueryClient } from 'vue-query'
import Swal from 'sweetalert2'

import { createComment } from '../data/api/api'

export default {
  props: {
    postId: {
      type: [String, Number],
      required: true,
    },
    queryKey: {
      type: Array,
      required: true,
    },
  },

  setup(props) {
    const queryClient = useQueryClient()

    const commentContent = ref('')
    const imageFile = ref(null)
    const imagePreview = ref(null)
    const imageInput = ref(null)
    const isPosting = ref(false)

    const { mutate: createCommentMutate } = useMutation(
      (formData) => createComment(props.postId, formData),
      {
        onSuccess: async () => {
          commentContent.value = ''
          imageFile.value = null
          imagePreview.value = null

          if (imageInput.value) {
            imageInput.value.value = ''
          }

          queryClient.invalidateQueries(props.queryKey)
          queryClient.invalidateQueries(['postComments', props.postId])
          queryClient.invalidateQueries(['getAllPosts'])
          queryClient.invalidateQueries(['feed'])

          await Swal.fire({
            icon: 'success',
            title: 'Comment added',
            showConfirmButton: false,
            timer: 1100,
          })

          isPosting.value = false
        },

        onError: async (e) => {
          isPosting.value = false

          await Swal.fire({
            icon: 'error',
            title: 'Failed to add comment',
            text: e?.response?.data?.message || e?.message || 'Try again.',
          })
        },
      },
    )

    function handleImagePreview(e) {
      const file = e.target.files?.[0]

      if (!file) return

      if (!file.type.startsWith('image/')) {
        Swal.fire({
          icon: 'info',
          title: 'Please pick an image file',
        })

        e.target.value = ''
        return
      }

      imageFile.value = file

      if (imagePreview.value) {
        URL.revokeObjectURL(imagePreview.value)
      }

      imagePreview.value = URL.createObjectURL(file)
    }

    function clearImage() {
      if (imagePreview.value) {
        URL.revokeObjectURL(imagePreview.value)
      }

      imageFile.value = null
      imagePreview.value = null

      if (imageInput.value) {
        imageInput.value.value = ''
      }
    }

    function handleCommentCreation() {
      const text = commentContent.value.trim()

      if (!text && !imageFile.value) return

      isPosting.value = true

      const formData = new FormData()

      if (text) {
        formData.append('content', text)
      }

      if (imageFile.value) {
        formData.append('image', imageFile.value)
      }

      createCommentMutate(formData)
    }

    return {
      commentContent,
      imagePreview,
      imageInput,
      isPosting,
      handleImagePreview,
      clearImage,
      handleCommentCreation,
    }
  },
}
</script>

<style scoped></style>
