<template>
  <article
    class="rounded-2xl bg-white max-w-6xl mx-auto shadow-lg ring-1 ring-slate-200 my-4 overflow-hidden p-4"
  >
    <div class="px-6 pt-6">
      <div class="flex items-start justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <div
            class="h-11 w-11 rounded-2xl bg-slate-100 ring-1 ring-slate-200 overflow-hidden shrink-0"
          >
            <img
              :src="photo || placeHolderImage"
              alt="profile"
              class="h-full w-full object-cover"
              @error="handleImageError"
            />
          </div>

          <div class="min-w-0">
            <router-link :to="`/users/${user?._id || user?.id}`">
              <p class="text-sm font-semibold text-slate-900 truncate">
                {{ name || 'Unknown' }}
              </p>
            </router-link>

            <p class="mt-0.5 text-xs text-slate-500">
              <TimeAgo :createdAt="createdAt" />
            </p>
          </div>
        </div>

        <div v-if="isOwner" class="shrink-0">
          <Dropdown>
            <template #trigger>
              <button
                type="button"
                class="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
                aria-label="Post actions"
                :disabled="isDeleting"
              >
                ⋮
              </button>
            </template>

            <DropdownItem @click="onEditPost"> Edit </DropdownItem>

            <DropdownItem @click="onDeleteConfirm">
              {{ isDeleting ? 'Deleting...' : 'Delete' }}
            </DropdownItem>
          </Dropdown>
        </div>
      </div>

      <p v-if="body" class="mt-4 text-[15px] leading-relaxed text-slate-900 whitespace-pre-wrap">
        {{ body }}
      </p>
    </div>

    <div v-if="image" class="mt-4">
      <img :src="image" alt="Post" class="w-full max-h-520 object-cover" loading="lazy" />
    </div>

    <p
      v-if="mainBody?.trim()"
      class="mt-3 text-[14px] leading-relaxed text-slate-800 whitespace-pre-wrap"
    >
      {{ mainBody }}
    </p>

    <div v-if="isShare && shared" class="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div class="flex items-center gap-3">
        <img
          :src="shared?.user?.photo || placeHolderImage"
          alt="shared-user"
          class="h-9 w-9 rounded-2xl object-cover ring-1 ring-slate-200"
          @error="handleImageError"
        />

        <div class="min-w-0">
          <router-link :to="`/users/${shared?.user?._id || shared?.user?.id}`">
            <p class="text-sm font-semibold text-slate-900 truncate">
              {{ shared?.user?.name || 'Unknown' }}
            </p>
          </router-link>

          <p class="text-xs text-slate-500">
            <TimeAgo :createdAt="shared?.createdAt" />
          </p>
        </div>
      </div>

      <p
        v-if="shared?.body?.trim()"
        class="mt-3 text-[14px] leading-relaxed text-slate-800 whitespace-pre-wrap"
      >
        {{ shared.body }}
      </p>

      <div
        v-if="shared?.image"
        class="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <img
          :src="shared.image"
          alt="shared"
          class="w-full max-h-130 object-cover"
          loading="lazy"
        />
      </div>

      <div class="mt-3 flex items-center justify-between gap-4 text-xs text-slate-500">
        <span>{{ shared?.likesCount || 0 }} likes</span>
        <span>{{ shared?.commentsCount || 0 }} comments</span>
        <span>{{ shared?.sharesCount || 0 }} shares</span>
      </div>
    </div>

    <div class="px-6 py-4 mt-2 border-t border-slate-100">
      <div class="flex items-center justify-between text-xs text-slate-500">
        <div class="flex items-center gap-2">
          <span class="inline-flex items-center gap-1">
            <span
              class="h-5 w-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px]"
            >
              ♥
            </span>

            <span class="font-medium text-slate-700">
              {{ likesCount || 0 }}
            </span>
          </span>
        </div>

        <router-link :to="`/postdetails/${id}`" class="hover:text-slate-900 transition-colors">
          {{ commentsCount || 0 }} comments
        </router-link>
      </div>

      <div class="mt-3 grid grid-cols-4 gap-2">
        <button
          type="button"
          @click="onToggleLike"
          :disabled="likeBusy"
          class="inline-flex items-center cursor-pointer gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {{ post?.isLiked ? '♥' : '♡' }}
          {{ likeBusy ? 'Working...' : post?.isLiked ? 'Unlike' : 'Like' }}
        </button>

        <router-link
          :to="`/postdetails/${id}`"
          class="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99]"
        >
          Comment
        </router-link>

        <button
          type="button"
          @click="onToggleBookmark"
          :disabled="bookmarkBusy"
          class="inline-flex items-center cursor-pointer gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {{ post?.isBookmarked ? '★' : '☆' }}
          {{ bookmarkBusy ? 'Working...' : post?.isBookmarked ? 'Unbookmark' : 'Bookmark' }}
        </button>

        <button
          type="button"
          @click="onShare"
          :disabled="shareBusy"
          class="inline-flex items-center cursor-pointer gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {{ shareBusy ? 'Sharing...' : 'Share' }}
        </button>
      </div>

      <div class="mt-4">
        <CommentCreation
          :postId="id"
          :queryKey="isDetails ? ['postComments', id] : ['getAllPosts']"
        />
      </div>

      <div class="mt-4 space-y-3">
        <Comment
          v-for="comment in displayedComments"
          :key="comment?._id || comment?.id || comment?.createdAt"
          :comment="comment"
          :postId="id"
          :isLiked="isCommentLiked(comment)"
        />
      </div>
    </div>
  </article>
</template>

<script>
import { computed } from 'vue'
import { useMutation, useQuery, useQueryClient } from 'vue-query'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import Swal from 'sweetalert2'

import { useAuthStore } from '../stores/auth'
import {
  getPostComments,
  deletePost,
  toggleLikePost,
  toggleBookmarkPost,
  sharePost,
} from '../data/api/api'

import Comment from './Comment.vue'
import CommentCreation from './CommentCreation.vue'
import TimeAgo from './TimeAgo.vue'
import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'

export default {
  components: {
    Comment,
    CommentCreation,
    TimeAgo,
    Dropdown,
    DropdownItem,
  },

  props: {
    post: {
      type: Object,
      required: true,
    },
    isDetails: {
      type: Boolean,
      default: false,
    },
  },

  setup(props) {
    const queryClient = useQueryClient()
    const router = useRouter()

    const authStore = useAuthStore()
    const { loggedUser } = storeToRefs(authStore)

    const placeHolderImage = 'https://avatars.githubusercontent.com/u/86160567?s=200&v=4'

    const post = computed(() => props.post)

    const id = computed(() => post.value?._id || post.value?.id)
    const body = computed(() => post.value?.body)
    const image = computed(() => post.value?.image)
    const user = computed(() => post.value?.user || {})
    const name = computed(() => user.value?.name || 'Unknown')
    const photo = computed(() => user.value?.photo)
    const createdAt = computed(() => post.value?.createdAt)
    const likesCount = computed(() => post.value?.likesCount || 0)
    const commentsCount = computed(() => post.value?.commentsCount || 0)
    const topComment = computed(() => post.value?.topComment || null)

    const isShare = computed(() => !!post.value?.isShare)
    const shared = computed(() => post.value?.sharedPost || null)
    const mainBody = computed(() => (post.value?.isShare ? post.value?.body : ''))

    const isOwner = computed(() => {
      const loggedId = loggedUser.value?._id || loggedUser.value?.id
      const ownerId = user.value?._id || user.value?.id

      return loggedId && ownerId && loggedId === ownerId
    })

    const { data: commentsData } = useQuery(
      ['postComments', id.value],
      () => getPostComments(id.value),
      {
        enabled: computed(() => props.isDetails && !!id.value),
      },
    )

    const comments = computed(() => {
      return commentsData.value?.data?.data?.comments || []
    })

    const displayedComments = computed(() => {
      if (props.isDetails) return comments.value
      return topComment.value ? [topComment.value] : []
    })

    const { mutate: deletePostMutation, isLoading: isDeleting } = useMutation(
      () => deletePost(id.value),
      {
        onSuccess: async () => {
          await Swal.fire({
            icon: 'success',
            title: 'Post deleted',
            showConfirmButton: false,
            timer: 1200,
          })

          if (props.isDetails) {
            router.push('/feed')
          } else {
            queryClient.invalidateQueries(['getAllPosts'])
            queryClient.invalidateQueries(['feed'])
          }
        },

        onError: async (error) => {
          await Swal.fire({
            icon: 'error',
            title: 'Failed to delete post',
            text: error?.response?.data?.message || error?.message || 'Try again.',
          })
        },
      },
    )

    const { mutate: likeMutate, isLoading: likeBusy } = useMutation(
      () => toggleLikePost(id.value),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['getAllPosts'])
          queryClient.invalidateQueries(['feed'])
          queryClient.invalidateQueries(['post', id.value])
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

    const { mutate: bookmarkMutate, isLoading: bookmarkBusy } = useMutation(
      () => toggleBookmarkPost(id.value),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['getAllPosts'])
          queryClient.invalidateQueries(['feed'])
          queryClient.invalidateQueries(['post', id.value])
          queryClient.invalidateQueries(['bookmarks'])
        },

        onError: async (e) => {
          await Swal.fire({
            icon: 'error',
            title: 'Bookmark failed',
            text: e?.response?.data?.message || e?.message || 'Try again.',
          })
        },
      },
    )

    const { mutate: shareMutate, isLoading: shareBusy } = useMutation(() => sharePost(id.value), {
      onSuccess: async () => {
        await Swal.fire({
          icon: 'success',
          title: 'Shared!',
          showConfirmButton: false,
          timer: 900,
        })

        queryClient.invalidateQueries(['getAllPosts'])
        queryClient.invalidateQueries(['feed'])
      },

      onError: async (e) => {
        await Swal.fire({
          icon: 'error',
          title: 'Share failed',
          text: e?.response?.data?.message || e?.message || 'Try again.',
        })
      },
    })

    function handleImageError(e) {
      e.target.src = placeHolderImage
    }

    function onEditPost() {
      router.push(`/editpost/${id.value}`)
    }

    async function onDeleteConfirm() {
      const res = await Swal.fire({
        icon: 'warning',
        title: 'Delete this post?',
        text: 'This action can’t be undone.',
        showCancelButton: true,
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
      })

      if (res.isConfirmed) {
        deletePostMutation()
      }
    }

    function onToggleLike() {
      if (!id.value) return
      likeMutate()
    }

    function onToggleBookmark() {
      if (!id.value) return
      bookmarkMutate()
    }

    async function onShare() {
      const res = await Swal.fire({
        icon: 'question',
        title: 'Share this post?',
        text: 'A new share post will be created on your timeline.',
        showCancelButton: true,
        confirmButtonText: 'Share',
        cancelButtonText: 'Cancel',
      })

      if (res.isConfirmed) {
        shareMutate()
      }
    }

    function isCommentLiked(comment) {
      const loggedId = loggedUser.value?._id || loggedUser.value?.id
      if (!loggedId || !comment?.likes) return false

      return comment.likes.some((like) => {
        if (typeof like === 'string') return like === loggedId
        return like?._id === loggedId || like?.id === loggedId
      })
    }

    return {
      post,
      id,
      body,
      image,
      user,
      name,
      photo,
      createdAt,
      likesCount,
      commentsCount,
      topComment,
      isShare,
      shared,
      mainBody,
      isOwner,
      placeHolderImage,
      displayedComments,
      isDeleting,
      likeBusy,
      bookmarkBusy,
      shareBusy,
      handleImageError,
      onEditPost,
      onDeleteConfirm,
      onToggleLike,
      onToggleBookmark,
      onShare,
      isCommentLiked,
    }
  },
}
</script>

<style scoped></style>
