<template>
  <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="flex items-start gap-3">
      <div
        class="h-9 w-9 rounded-2xl bg-slate-100 ring-1 ring-slate-200 overflow-hidden shrink-0 flex items-center justify-center"
      >
        <img
          v-if="photo"
          :src="photo"
          alt="profile"
          class="h-full w-full object-cover"
          @error="handleImageError"
        />

        <span v-else class="text-xs font-bold text-slate-700">
          {{ initials || 'U' }}
        </span>
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <router-link :to="`/users/${creator?._id || creator?.id}`">
              <p class="text-sm font-semibold text-slate-900 truncate">
                {{ name }}
              </p>
            </router-link>

            <p class="mt-0.5 text-xs text-slate-500">
              <TimeAgo :createdAt="comment?.createdAt" />
            </p>
          </div>

          <div v-if="isOwner">
            <Dropdown>
              <template #trigger>
                <button
                  type="button"
                  class="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
                  aria-label="Comment actions"
                  :disabled="isDeleting || isUpdating"
                >
                  ⋮
                </button>
              </template>

              <DropdownItem @click="openEditModal"> Edit </DropdownItem>

              <DropdownItem @click="onDeleteConfirm">
                {{ isDeleting ? 'Deleting...' : 'Delete' }}
              </DropdownItem>
            </Dropdown>
          </div>
        </div>

        <p
          v-if="comment?.content"
          class="mt-2 text-[14px] leading-relaxed text-slate-800 whitespace-pre-wrap"
        >
          {{ comment.content }}
        </p>

        <div
          v-if="comment?.image"
          class="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
        >
          <img :src="comment.image" alt="comment" class="w-full max-h-105 object-cover" />
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            @click="onToggleLike"
            :disabled="likeBusy"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {{ isLiked ? '♥' : '♡' }}
            {{ likeBusy ? 'Working...' : isLiked ? 'Unlike' : 'Like' }}
          </button>

          <span class="text-xs text-slate-500"> {{ comment?.likes?.length || 0 }} likes </span>
        </div>
      </div>
    </div>

    <!-- Simple edit modal -->
    <div
      v-if="isEditOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
    >
      <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <h2 class="text-lg font-semibold text-slate-900">Update Comment</h2>

        <textarea
          v-model="editContent"
          placeholder="Edit your comment..."
          class="mt-4 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:outline-none focus:ring-4 focus:ring-slate-200"
          rows="4"
        />

        <div class="mt-4 space-y-3">
          <div v-if="comment?.image && !removeImage && !editImage" class="relative">
            <img
              :src="comment.image"
              alt="current"
              class="rounded-xl border border-slate-200 max-h-75 w-full object-cover"
            />

            <button
              type="button"
              @click="removeImageFlag"
              class="absolute top-2 right-2 bg-white rounded-full px-2 py-1 border border-slate-200"
            >
              ✕
            </button>
          </div>

          <div v-if="editImagePreview" class="relative">
            <img
              :src="editImagePreview"
              alt="preview"
              class="rounded-xl border border-slate-200 max-h-75 w-full object-cover"
            />

            <button
              type="button"
              @click="clearEditImage"
              class="absolute top-2 right-2 bg-white rounded-full px-2 py-1 border border-slate-200"
            >
              ✕
            </button>
          </div>

          <label
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            Change Image
            <input type="file" hidden accept="image/*" @change="handleImageChange" />
          </label>
        </div>

        <div class="mt-6 flex justify-end gap-3">
          <button
            type="button"
            @click="closeEditModal"
            class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            @click="submitUpdateComment"
            :disabled="isUpdating"
            class="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {{ isUpdating ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useMutation, useQueryClient } from 'vue-query'
import { storeToRefs } from 'pinia'
import Swal from 'sweetalert2'

import { useAuthStore } from '../stores/auth'
import { updateComment, toggleLikeComment, deleteComment } from '../data/api/api'
import TimeAgo from './TimeAgo.vue'
import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'

export default {
  props: {
    comment: {
      type: Object,
      required: true,
    },
    postId: {
      type: [String, Number],
      required: true,
    },
    isLiked: {
      type: Boolean,
      default: false,
    },
    isReply: {
      type: Boolean,
      default: false,
    },
  },

  components: {
    TimeAgo,
    Dropdown,
    DropdownItem,
  },

  setup(props) {
    const queryClient = useQueryClient()

    const authStore = useAuthStore()
    const { loggedUser } = storeToRefs(authStore)

    const isEditOpen = ref(false)
    const editContent = ref(props.comment?.content || '')
    const editImage = ref(null)
    const removeImage = ref(false)

    const placeholder = 'https://avatars.githubusercontent.com/u/86160567?s=200&v=4'

    const commentId = computed(() => props.comment?._id || props.comment?.id)
    const creator = computed(() => props.comment?.commentCreator || {})
    const name = computed(() => creator.value?.name || 'Unknown')
    const photo = computed(() => creator.value?.photo)

    const initials = computed(() => {
      return name.value
        .trim()
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('')
    })

    const isOwner = computed(() => {
      const loggedId = loggedUser.value?._id || loggedUser.value?.id
      const creatorId = creator.value?._id || creator.value?.id

      return loggedId && creatorId && loggedId === creatorId
    })

    const editImagePreview = computed(() => {
      if (!editImage.value) return null
      return URL.createObjectURL(editImage.value)
    })

    const { mutate: updateCommentMutate, isLoading: isUpdating } = useMutation(
      ({ postId, commentId, formData }) => updateComment(postId, commentId, formData),
      {
        onSuccess: async () => {
          await Swal.fire({
            icon: 'success',
            title: 'Comment updated',
            showConfirmButton: false,
            timer: 1000,
          })

          queryClient.invalidateQueries(['postComments', props.postId])
          queryClient.invalidateQueries(['getAllPosts'])
          queryClient.invalidateQueries(['feed'])

          closeEditModal()
        },

        onError: async (e) => {
          await Swal.fire({
            icon: 'error',
            title: 'Update failed',
            text: e?.response?.data?.message || e?.message || 'Try again.',
          })
        },
      },
    )

    const { mutate: toggleLikeMutate, isLoading: likeBusy } = useMutation(
      () => toggleLikeComment(props.postId, commentId.value),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['postComments', props.postId])
          queryClient.invalidateQueries(['getAllPosts'])
          queryClient.invalidateQueries(['feed'])
        },

        onError: async (e) => {
          await Swal.fire({
            icon: 'error',
            title: 'Like failed',
            text: e?.response?.data?.message || e?.message || 'Try again.',
          })
        },
      },
    )

    const { mutate: deleteCommentMutate, isLoading: isDeleting } = useMutation(
      () => deleteComment(props.postId, commentId.value),
      {
        onSuccess: async () => {
          await Swal.fire({
            icon: 'success',
            title: 'Comment deleted',
            showConfirmButton: false,
            timer: 1100,
          })

          queryClient.invalidateQueries(['postComments', props.postId])
          queryClient.invalidateQueries(['getAllPosts'])
          queryClient.invalidateQueries(['feed'])
        },

        onError: async (e) => {
          await Swal.fire({
            icon: 'error',
            title: 'Delete failed',
            text: e?.response?.data?.message || e?.message || 'Try again.',
          })
        },
      },
    )

    function handleImageError(e) {
      e.target.src = placeholder
    }

    function openEditModal() {
      editContent.value = props.comment?.content || ''
      editImage.value = null
      removeImage.value = false
      isEditOpen.value = true
    }

    function closeEditModal() {
      isEditOpen.value = false
      editImage.value = null
      removeImage.value = false
    }

    function handleImageChange(e) {
      const file = e.target.files?.[0] || null
      editImage.value = file
      removeImage.value = false
    }

    function clearEditImage() {
      editImage.value = null
    }

    function removeImageFlag() {
      removeImage.value = true
      editImage.value = null
    }

    async function submitUpdateComment() {
      const formData = new FormData()
      const text = editContent.value.trim()

      if (text) formData.append('content', text)
      if (removeImage.value) formData.append('removeImage', 'true')
      if (editImage.value) formData.append('image', editImage.value)

      if (!text && !removeImage.value && !editImage.value) {
        await Swal.fire({
          icon: 'info',
          title: 'No changes',
        })
        return
      }

      updateCommentMutate({
        postId: props.postId,
        commentId: commentId.value,
        formData,
      })
    }

    function onToggleLike() {
      if (!props.postId || !commentId.value) return
      toggleLikeMutate()
    }

    async function onDeleteConfirm() {
      const res = await Swal.fire({
        icon: 'warning',
        title: 'Delete this comment?',
        text: 'This action can’t be undone.',
        showCancelButton: true,
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
      })

      if (res.isConfirmed) {
        deleteCommentMutate()
      }
    }

    return {
      creator,
      name,
      photo,
      initials,
      isOwner,
      isEditOpen,
      editContent,
      editImage,
      removeImage,
      editImagePreview,
      isUpdating,
      likeBusy,
      isDeleting,
      handleImageError,
      openEditModal,
      closeEditModal,
      handleImageChange,
      clearEditImage,
      removeImageFlag,
      submitUpdateComment,
      onToggleLike,
      onDeleteConfirm,
    }
  },
}
</script>

<style scoped></style>
