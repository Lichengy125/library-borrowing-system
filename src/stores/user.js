import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import { getUsers } from '@/api/users'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    user: null,
    loading: false,
  }),

  getters: {
    isLoggedIn: (state) => Boolean(state.token && state.user),
    role: (state) => state.user?.role || '',
    homePath: (state) =>
      state.user?.role === 'admin' ? '/admin/dashboard' : '/books',
  },

  actions: {
    async login(credentials) {
      this.loading = true
      try {
        const users = await getUsers()
        const matchedUser = users.find(
          (item) =>
            item.username === credentials.username.trim() &&
            item.password === credentials.password,
        )

        if (!matchedUser) {
          throw new Error('用户名或密码错误')
        }

        const { password, ...safeUser } = matchedUser
        this.token = `mock-token-${safeUser.id}-${Date.now()}`
        this.user = safeUser
        ElMessage.success(`欢迎回来，${safeUser.name}`)
        return safeUser
      } catch (error) {
        ElMessage.error(error.message || '登录失败，请稍后重试')
        throw error
      } finally {
        this.loading = false
      }
    },

    logout() {
      this.token = ''
      this.user = null
    },
  },

  persist: {
    key: 'library-user',
    storage: localStorage,
    pick: ['token', 'user'],
  },
})
