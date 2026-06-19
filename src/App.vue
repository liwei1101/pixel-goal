<template>
  <div id="app-root">
    <AppNav v-if="showNav" />
    <main class="main-content" :class="{ 'has-nav': showNav }">
      <router-view />
    </main>
  </div>
</template>

<script>
import { supabase } from './services/supabase.js'
import { userStore } from './store/user.js'
import AppNav from './components/AppNav.vue'

export default {
  name: 'App',
  components: { AppNav },
  data() {
    return {
      showNav: false
    }
  },
  async created() {
    // 获取初始会话
    const { data: { session } } = await supabase.auth.getSession()
    userStore.setSession(session)
    userStore.setUser(session?.user ?? null)
    userStore.setLoading(false)
    this.updateNavState(!!session)

    // 监听认证变化
    supabase.auth.onAuthStateChange((event, session) => {
      userStore.setSession(session)
      userStore.setUser(session?.user ?? null)
      this.updateNavState(!!session)
    })
  },
  methods: {
    updateNavState(isLoggedIn) {
      this.showNav = isLoggedIn
    }
  }
}
</script>

<style scoped>
#app-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
}

@media (min-width: 769px) {
  .main-content.has-nav {
    margin-left: 240px;
  }
}
</style>
