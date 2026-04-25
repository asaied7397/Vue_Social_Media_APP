import { createRouter, createWebHistory } from 'vue-router'
import Login from '../components/Login.vue'
import Home from '../components/Home.vue'
import Profile from '../components/Profile.vue'
import PostDetails from '../components/PostDetails.vue'
import Feed from '../components/Feed.vue'
import ChangePassword from '../components/ChangePassword.vue'
import Notifications from '../components/Notifications.vue'
import Register from '../components/Register.vue'
import Followers from '../components/Followers.vue'
import Following from '../components/Following.vue'
import Bookmarks from '../components/Bookmarks.vue'
import EditPost from '../components/EditPost.vue'
import Notfound from '../components/Notfound.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
    },
    {
      path: '/profile',
      name: 'profile',
      component: Profile,
    },
    {
      path: '/postdetails/:id',
      name: 'post-details',
      component: PostDetails,
    },
    {
      path: '/feed',
      name: 'feed',
      component: Feed,
    },
    {
      path: '/change-password',
      name: 'change-password',
      component: ChangePassword,
    },
    {
      path: '/notifications',
      name: 'notifications',
      component: Notifications,
    },
    {
      path: '/register',
      name: 'register',
      component: Register,
    },
    {
      path: '/followers',
      name: 'followers',
      component: Followers,
    },
    {
      path: '/following',
      name: 'following',
      component: Following,
    },
    {
      path: '/bookmarks',
      name: 'bookmarks',
      component: Bookmarks,
    },
    {
      path: '/editpost/:id',
      name: 'edit-post',
      component: EditPost,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: Notfound,
    },
  ],
})

export default router
