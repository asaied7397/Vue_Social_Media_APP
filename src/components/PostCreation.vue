<template>
  <div class="max-w-6xl mx-auto mb-6">
    <div
      v-if="postCreationError"
      class="mb-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ postCreationError }}
    </div>

    <div class="rounded-2xl bg-white p-4 sm:p-5 shadow-lg ring-1 ring-slate-200">
      <div class="flex items-start gap-3">
        <Avatar :src="user?.photo" alt="user photo" class="w-10 h-10 shrink-0" />
        <div class="flex-1">
          <input
            ref="textRef"
            v-model="postText"
            type="text"
            :placeholder="`What's on your mind${user?.name ? `, ${user.name}` : ''}?`"
            class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-slate-200 focus:border-slate-300"
          />

          <div class="mt-3 flex items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <label
                class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer focus-within:outline-none focus-within:ring-4 focus-within:ring-slate-200"
                title="Attach image"
              >
                <HiOutlinePhoto class="text-lg text-slate-700" />
                <span class="hidden sm:inline">Photo</span>
                <input
                  ref="imageRef"
                  type="file"
                  hidden
                  accept="image/*"
                  @change="handleImagePreview"
                />
              </label>

              <button
                v-if="imagePreview"
                type="button"
                @click="handleRemoveImage"
                class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
              >
                Remove
              </button>
            </div>

            <button
              type="button"
              @click="createPost"
              :disabled="isPosting"
              class="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
            >
              <FiSend />
              {{ isPosting ? 'Posting...' : 'Post' }}
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="imagePreview"
        class="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 relative"
      >
        <img :src="imagePreview" alt="preview" class="w-full max-h-130 object-cover" />
        <button
          type="button"
          @click="handleRemoveImage"
          class="absolute top-3 right-3 inline-flex items-center justify-center h-10 w-10 rounded-xl bg-white/90 border border-slate-200 hover:bg-white focus:outline-none focus:ring-4 focus:ring-slate-200"
          aria-label="Remove image"
        >
          <IoIosCloseCircleOutline class="text-2xl text-slate-700" />
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useMutation, useQueryClient } from 'vue-query'
import { createNewPost } from '../data/api/api'
import Swal from 'sweetalert2'
import Avatar from './Avatar.vue'

export default {
  props: {
    user: Object,
    fromHome: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    Avatar,
  },
  setup(props) {
    const queryClient = useQueryClient()
    const postText = ref('')
    const imagePreview = ref(null)
    const isPosting = ref(false)
    const postCreationError = ref(null)

    const textRef = ref(null)
    const imageRef = ref(null)

    const { mutate: createPost } = useMutation({
      mutationFn: () => handlePostCreation(),
      onSuccess: async () => {
        await Swal.fire({
          icon: 'success',
          title: 'Post created',
          showConfirmButton: false,
          timer: 1100,
        })

        isPosting.value = false
        postCreationError.value = null
        queryClient.invalidateQueries({ queryKey: ['getAllPosts'] })
        queryClient.invalidateQueries({ queryKey: ['feed'] })

        if (props.fromHome) {
          imageRef.value.value = ''
          textRef.value.value = ''
          imagePreview.value = null
        } else {
          imageRef.value.value = ''
          textRef.value.value = ''
          imagePreview.value = null
        }
      },
      onError: (error) => {
        console.error('Error creating post:', error)
        isPosting.value = false
        postCreationError.value = 'Failed to create post. Please try again.'
      },
    })

    function handlePostCreation() {
      const formData = generateFormData(postText.value.trim(), imageRef.value?.files[0])
      if (!formData) return
      return createNewPost(formData)
    }

    function generateFormData(text, image) {
      const formData = new FormData()
      if (!text && !image) return
      if (text) formData.append('body', text)
      if (image) formData.append('image', image)
      return formData
    }

    function handleImagePreview(e) {
      const file = e.target.files?.[0]
      if (!file) return
      const imageUrl = URL.createObjectURL(file)
      imagePreview.value = imageUrl
    }

    function handleRemoveImage() {
      if (imageRef.value) imageRef.value.value = ''
      imagePreview.value = null
    }

    return {
      postText,
      imagePreview,
      isPosting,
      postCreationError,
      textRef,
      imageRef,
      handleImagePreview,
      handleRemoveImage,
      createPost,
    }
  },
}
</script>

<style scoped></style>
