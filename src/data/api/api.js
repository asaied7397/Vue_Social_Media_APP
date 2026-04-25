import axios from 'axios'

const baseURL = 'https://route-posts.routemisr.com/'

export async function signUp(data) {
  const endPoint = 'users/signup'
  return axios.post(`${baseURL}${endPoint}`, data)
}

export async function logIn(data) {
  const endPoint = 'users/signin'
  return axios.post(`${baseURL}${endPoint}`, data)
}

export async function getAllPosts() {
  const endPoint = 'posts'
  let token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    params: { sort: '-createdAt' },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function getPostById(id) {
  const endPoint = `posts/${id}`
  let token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function getPostComments(postId) {
  const endPoint = `posts/${postId}/comments`
  let token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function createComment(postId, comment) {
  const endPoint = `posts/${postId}/comments`
  let token = localStorage.getItem('userToken')
  return axios.post(`${baseURL}${endPoint}`, comment, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function getMyProfile() {
  const endPoint = 'users/profile-data'
  let token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function createNewPost(postData) {
  const endPoint = 'posts'
  let token = localStorage.getItem('userToken')
  return axios.post(`${baseURL}${endPoint}`, postData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function changePassword(passwordData) {
  const endPoint = 'users/change-password'
  let token = localStorage.getItem('userToken')
  return axios.patch(`${baseURL}${endPoint}`, passwordData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function deletePost(postId) {
  const endPoint = `posts/${postId}`
  let token = localStorage.getItem('userToken')
  return axios.delete(`${baseURL}${endPoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function editPost(postId, postData) {
  const endPoint = `posts/${postId}`
  let token = localStorage.getItem('userToken')
  return axios.put(`${baseURL}${endPoint}`, postData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function deleteComment(postId, commentId) {
  const endPoint = `posts/${postId}/comments/${commentId}`
  let token = localStorage.getItem('userToken')
  return axios.delete(`${baseURL}${endPoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function updateComment(postId, commentId, commentData) {
  const endPoint = `posts/${postId}/comments/${commentId}`
  let token = localStorage.getItem('userToken')
  return axios.put(`${baseURL}${endPoint}`, commentData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function toggleLikeComment(postId, commentId) {
  const endPoint = `posts/${postId}/comments/${commentId}/like`
  let token = localStorage.getItem('userToken')
  return axios.put(`${baseURL}${endPoint}`, null, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function getCommentReplies(postId, commentId, page = 1, limit = 10) {
  const endPoint = `posts/${postId}/comments/${commentId}/replies?page=${page}&limit=${limit}`
  let token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function createReply(postId, commentId, replyData) {
  const endPoint = `posts/${postId}/comments/${commentId}/replies`
  let token = localStorage.getItem('userToken')
  return axios.post(`${baseURL}${endPoint}`, replyData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function toggleLikePost(postId) {
  const endPoint = `posts/${postId}/like`
  let token = localStorage.getItem('userToken')
  return axios.put(`${baseURL}${endPoint}`, null, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function toggleBookmarkPost(postId) {
  const endPoint = `posts/${postId}/bookmark`
  let token = localStorage.getItem('userToken')
  return axios.put(`${baseURL}${endPoint}`, null, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function sharePost(postId, body = null) {
  const endPoint = `posts/${postId}/share`
  let token = localStorage.getItem('userToken')
  return axios.post(`${baseURL}${endPoint}`, body, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function getUserProfile(userId) {
  const endPoint = `users/${userId}/profile`
  let token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function uploadProfilephoto(imageFile) {
  const endPoint = 'users/upload-photo'
  let token = localStorage.getItem('userToken')
  const formData = new FormData()
  formData.append('photo', imageFile)
  return axios.put(`${baseURL}${endPoint}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  })
}

export async function getFollowSuggestions({ page = 1, limit = 10 } = {}) {
  const endPoint = `users/suggestions?page=${page}&limit=${limit}`
  let token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function toggleFollow(userId) {
  const endPoint = `users/${userId}/follow`
  let token = localStorage.getItem('userToken')
  return axios.put(`${baseURL}${endPoint}`, null, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function fetchUsersWithLimit(ids = [], limit = 5) {
  const results = []
  let i = 0

  async function worker() {
    while (i < ids.length) {
      const current = ids[i++]
      try {
        const res = await getUserProfile(current)
        results.push(res.data?.data || res.data?.user || res.data)
      } catch (e) {
        console.error(`Failed to fetch user with id ${current}:`, e)
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, ids.length) }, worker))
  return results
}

export async function fetchPostsWithLimit(ids = [], limit = 5) {
  const results = []
  let i = 0

  async function worker() {
    while (i < ids.length) {
      const current = ids[i++]
      try {
        const res = await getPostById(current)

        const post = res?.data?.data?.post || res?.data?.post || res?.data?.data || res?.data

        if (post) results.push(post)
      } catch (e) {
        console.error(`Failed to fetch post with id ${current}:`, e)
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, ids.length) }, worker))

  const map = new Map(results.map((p) => [p?._id || p?.id, p]))
  return ids.map((id) => map.get(id)).filter(Boolean)
}

export async function getHomeFeed({ only = 'following', hasImage, page, limit = 10, cursor } = {}) {
  const endPoint = 'posts/feed'
  const token = localStorage.getItem('userToken')

  const params = new URLSearchParams()

  if (only) params.set('only', only)
  if (hasImage !== undefined) params.set('hasImage', String(hasImage))

  if (cursor) params.set('cursor', cursor)
  else if (page) params.set('page', String(page))

  params.set('limit', String(limit))

  return axios.get(`${baseURL}${endPoint}?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function getUserPosts(userId, { page = 1, limit = 10 } = {}) {
  const endPoint = `users/${userId}/posts?page=${page}&limit=${limit}`
  const token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function getNotifications({ page = 1, limit = 10 } = {}) {
  const endPoint = `notifications?page=${page}&limit=${limit}`
  const token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function getUnreadNotificationsCount() {
  const endPoint = `notifications/unread-count`
  const token = localStorage.getItem('userToken')
  return axios.get(`${baseURL}${endPoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function markNotificationAsRead(notificationId) {
  const endPoint = `notifications/${notificationId}/read`
  const token = localStorage.getItem('userToken')
  return axios.patch(`${baseURL}${endPoint}`, {}, { headers: { Authorization: `Bearer ${token}` } })
}

export async function markAllNotificationsAsRead() {
  const endPoint = `notifications/read-all`
  const token = localStorage.getItem('userToken')
  return axios.patch(`${baseURL}${endPoint}`, {}, { headers: { Authorization: `Bearer ${token}` } })
}
