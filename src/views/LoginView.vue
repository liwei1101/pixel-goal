<template>
  <div class="login-page">
    <div class="login-bg">
      <div class="bg-pixels">
        <div v-for="i in 24" :key="i" class="bg-pixel" :style="bgPixelStyle(i)"></div>
      </div>
    </div>

    <div class="login-content">
      <div class="login-brand">
        <span class="login-logo">🎯</span>
        <h1 class="login-title">像素目标</h1>
        <p class="login-subtitle">用像素点亮每一个目标</p>
      </div>

      <div class="login-card card">
        <div class="login-tabs">
          <button
            class="login-tab"
            :class="{ active: isLogin }"
            @click="isLogin = true"
          >登录</button>
          <button
            class="login-tab"
            :class="{ active: !isLogin }"
            @click="isLogin = false"
          >注册</button>
        </div>

        <form @submit.prevent="handleSubmit" class="login-form">
          <div class="form-group">
            <label>邮箱</label>
            <input
              v-model="email"
              class="input"
              type="email"
              placeholder="请输入邮箱"
              autocomplete="email"
              required
            />
          </div>

          <div class="form-group">
            <label>密码</label>
            <input
              v-model="password"
              class="input"
              type="password"
              placeholder="请输入密码"
              autocomplete="current-password"
              required
              minlength="6"
            />
          </div>

          <button
            type="submit"
            class="btn btn-primary btn-block"
            :disabled="loading"
          >
            <span v-if="loading" class="loading-spinner" style="width:18px;height:18px;border-width:2px;"></span>
            <span v-else>{{ isLogin ? '登录' : '注册' }}</span>
          </button>

          <p v-if="error" class="login-error">{{ error }}</p>
          <p v-if="successMsg" class="login-success">{{ successMsg }}</p>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { signIn, signUp } from '../services/supabase.js'

export default {
  name: 'LoginView',
  data() {
    return {
      isLogin: true,
      email: '',
      password: '',
      loading: false,
      error: '',
      successMsg: ''
    }
  },
  methods: {
    bgPixelStyle(i) {
      const colors = ['#6C63FF', '#8B85FF', '#4CAF50', '#FF9800', '#2196F3']
      return {
        left: `${(i * 4.16) % 100}%`,
        top: `${(i * 7.3) % 100}%`,
        width: `${6 + (i % 3) * 4}px`,
        height: `${6 + (i % 3) * 4}px`,
        background: colors[i % colors.length],
        opacity: 0.05 + (i % 5) * 0.03,
        animationDelay: `${i * 0.3}s`
      }
    },

    async handleSubmit() {
      this.error = ''
      this.successMsg = ''

      if (!this.email || !this.password) {
        this.error = '请填写邮箱和密码'
        return
      }

      if (this.password.length < 6) {
        this.error = '密码至少 6 位'
        return
      }

      this.loading = true

      try {
        if (this.isLogin) {
          const { error } = await signIn(this.email, this.password)
          if (error) {
            this.error = error.message === 'Invalid login credentials'
              ? '邮箱或密码错误'
              : error.message
          } else {
            this.$router.push('/projects')
          }
        } else {
          const { error } = await signUp(this.email, this.password)
          if (error) {
            this.error = error.message
          } else {
            this.successMsg = '注册成功！请查看邮箱确认链接后登录。'
            this.isLogin = true
          }
        }
      } catch (e) {
        this.error = '操作失败，请重试'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: var(--space-lg);
  overflow: hidden;
}

.login-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.bg-pixels {
  position: absolute;
  inset: 0;
}

.bg-pixel {
  position: absolute;
  border-radius: 2px;
  animation: float 8s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(15deg); }
}

.login-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.login-brand {
  margin-bottom: var(--space-xl);
}

.login-logo {
  font-size: 48px;
  display: block;
  margin-bottom: var(--space-md);
}

.login-title {
  font-size: var(--font-size-2xl);
  font-weight: 800;
  color: var(--color-text);
}

.login-subtitle {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-top: var(--space-xs);
}

.login-card {
  text-align: left;
}

.login-tabs {
  display: flex;
  gap: 0;
  margin-bottom: var(--space-lg);
  background: var(--color-bg-input);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.login-tab {
  flex: 1;
  padding: 10px;
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.login-tab.active {
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.login-error {
  color: var(--color-danger);
  font-size: var(--font-size-sm);
  text-align: center;
}

.login-success {
  color: var(--color-success);
  font-size: var(--font-size-sm);
  text-align: center;
}
</style>
