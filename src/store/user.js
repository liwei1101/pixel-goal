import { reactive } from 'vue'

export const userStore = reactive({
  user: null,
  session: null,
  loading: true,

  setUser(user) {
    this.user = user
  },

  setSession(session) {
    this.session = session
  },

  setLoading(val) {
    this.loading = val
  },

  clear() {
    this.user = null
    this.session = null
    this.loading = false
  }
})
