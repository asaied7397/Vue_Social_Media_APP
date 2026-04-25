<template>
  <div v-if="isLoading" class="bg-slate-50 px-4 py-10 flex items-center justify-center">
    <div class="w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-10 shadow-lg ring-1 ring-slate-200">
      <p class="text-sm text-slate-600">Loading post...</p>
    </div>
  </div>

  <div v-else-if="isError" class="bg-slate-50 px-4 py-10 flex items-center justify-center">
    <div class="w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-10 shadow-lg ring-1 ring-slate-200">
      <p class="text-sm font-semibold text-slate-900">Failed to load post</p>
      <p class="mt-2 text-sm text-slate-500">
        {{ error?.response?.data?.message || error?.message || 'Unknown error' }}
      </p>

      <router-link
        to="/feed"
        class="mt-6 inline-flex justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99]"
      >
        Back to Feed
      </router-link>
    </div>
  </div>

  <div v-else class="bg-slate-50 px-4 py-10">
    <div class="mx-auto max-w-3xl space-y-6">
      <div class="rounded-2xl bg-white p-6 sm:p-8 shadow-lg ring-1 ring-slate-200">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 class="text-xl sm:text-2xl font-semibold text-slate-900">Edit post</h1>
            <p class="mt-1 text-sm text-slate-500">
              Update your post text, replace the image, or remove it.
            </p>
          </div>

          <router-link
            to="/feed"
            class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
          >
            Back to Feed
          </router-link>
        </div>
      </div>

      <div class="rounded-2xl bg-white p-6 sm:p-8 shadow-lg ring-1 ring-slate-200">
        <h2 class="text-sm font-semibold text-slate-900">Current post</h2>

        <div class="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p class="text-sm text-slate-700 whitespace-pre-wrap">
            {{ post?.body || post?.content || '—' }}
          </p>

          <img
            v-if="currentImage"
            class="mt-4 w-full rounded-xl border border-slate-200"
            :src="currentImage"
            alt="post"
          />
        </div>
      </div>

      <form
        @submit.prevent="onSubmit"
        class="rounded-2xl bg-white p-6 sm:p-8 shadow-lg ring-1 ring-slate-200"
      >
        <div class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-slate-700" for="body"> Post text </label>

            <textarea
              id="body"
              v-model="body"
              rows="4"
              placeholder="Write something..."
              :class="`${inputBase} ${errors.body ? inputErr : inputOk}`"
            />

            <p v-if="errors.body" class="mt-2 text-xs text-red-600">
              {{ errors.body }}
            </p>
          </div>

          <div class="rounded-xl border border-slate-200 p-4">
            <p class="text-sm font-medium text-slate-700">Image</p>

            <div class="mt-3 flex flex-col sm:flex-row sm:items-center gap-4">
              <label class="flex items-center gap-2 cursor-pointer select-none">
                <input
                  v-model="removeImage"
                  type="checkbox"
                  class="h-4 w-4 accent-slate-900"
                  @change="handleRemoveImageChange"
                />
                <span class="text-sm text-slate-700">Remove current image</span>
              </label>

              <div class="flex-1">
                <input
                  ref="imageInput"
                  type="file"
                  accept="image/*"
                  :disabled="removeImage"
                  class="block w-full text-sm text-slate-700 file:mr-4 file:rounded-xl file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800 disabled:opacity-60"
                  @change="handleImageChange"
                />

                <p class="mt-2 text-xs text-slate-500">
                  Uploading a file will replace the current image. Disable “remove image” to upload.
                </p>
              </div>
            </div>

            <div v-if="imagePreview" class="mt-4">
              <p class="text-xs text-slate-500">New image preview:</p>

              <img
                class="mt-2 w-full rounded-xl border border-slate-200"
                :src="imagePreview"
                alt="preview"
              />
            </div>
          </div>

          <button
            type="submit"
            :disabled="isEditing"
            class="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
          >
            {{ isEditing ? 'Saving...' : 'Save changes' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMutation, useQuery, useQueryClient } from 'vue-query'
import { z } from 'zod'
import Swal from 'sweetalert2'

import { editPost, getPostById } from '../data/api/api'

export default {
  setup() {
    const route = useRoute()
    const router = useRouter()
    const queryClient = useQueryClient()

    const postId = computed(() => route.params.id)

    const body = ref('')
    const removeImage = ref(false)
    const imageFile = ref(null)
    const imagePreview = ref(null)
    const imageInput = ref(null)
    const errors = ref({ body: '' })

    const editPostSchema = z.object({
      body: z.string().optional(),
      image: z.any().optional(),
      removeImage: z.boolean().optional(),
    })

    const inputBase =
      'mt-2 w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4'
    const inputOk = 'border-slate-300 focus:border-slate-400 focus:ring-slate-200'
    const inputErr = 'border-red-400 focus:border-red-500 focus:ring-red-100'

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

    const currentImage = computed(() => {
      return post.value?.image || post.value?.img || post.value?.photo || null
    })

    watch(
      post,
      (newPost) => {
        if (!newPost) return

        body.value = newPost?.body || newPost?.content || ''
        removeImage.value = false
        imageFile.value = null

        if (imagePreview.value) {
          URL.revokeObjectURL(imagePreview.value)
          imagePreview.value = null
        }

        if (imageInput.value) {
          imageInput.value.value = ''
        }
      },
      { immediate: true },
    )

    const { mutate: editPostMutate, isLoading: isEditing } = useMutation(
      ({ postId, formData }) => editPost(postId, formData),
      {
        onSuccess: async () => {
          await Swal.fire({
            icon: 'success',
            title: 'Post updated successfully!',
            showConfirmButton: false,
            timer: 1400,
          })

          queryClient.invalidateQueries(['getAllPosts'])
          queryClient.invalidateQueries(['feed'])
          queryClient.invalidateQueries(['post', postId.value])

          router.push('/feed')
        },

        onError: async (e) => {
          await Swal.fire({
            icon: 'error',
            title: 'Update failed',
            text: e?.response?.data?.message || e?.message || 'Could not update the post.',
          })
        },
      },
    )

    function handleImageChange(e) {
      const file = e.target.files?.[0] || null

      if (!file) {
        imageFile.value = null
        imagePreview.value = null
        return
      }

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

    function handleRemoveImageChange() {
      if (removeImage.value) {
        imageFile.value = null

        if (imagePreview.value) {
          URL.revokeObjectURL(imagePreview.value)
          imagePreview.value = null
        }

        if (imageInput.value) {
          imageInput.value.value = ''
        }
      }
    }

    async function onSubmit() {
      errors.value.body = ''

      const result = editPostSchema.safeParse({
        body: body.value,
        image: imageFile.value,
        removeImage: removeImage.value,
      })

      if (!result.success) {
        errors.value.body = result.error.issues[0]?.message || 'Invalid data'
        return
      }

      const formData = new FormData()
      const bodyVal = body.value.trim()

      if (bodyVal) formData.append('body', bodyVal)
      if (removeImage.value) formData.append('removeImage', 'true')
      if (imageFile.value) formData.append('image', imageFile.value)

      if (!bodyVal && !removeImage.value && !imageFile.value) {
        await Swal.fire({
          icon: 'info',
          title: 'No changes',
          text: 'Update the text or image first.',
        })
        return
      }

      Swal.fire({
        title: 'Updating post...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      })

      editPostMutate({
        postId: postId.value,
        formData,
      })
    }

    return {
      postId,
      post,
      body,
      removeImage,
      imageFile,
      imagePreview,
      imageInput,
      currentImage,
      errors,
      isLoading,
      isError,
      error,
      isEditing,
      inputBase,
      inputOk,
      inputErr,
      handleImageChange,
      handleRemoveImageChange,
      onSubmit,
    }
  },
}
</script>

<style scoped></style>
