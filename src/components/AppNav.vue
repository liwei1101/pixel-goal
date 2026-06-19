<template>
  <nav class="app-nav">
    <!-- 桌面端侧边栏 -->
    <div class="nav-sidebar">
      <div class="nav-brand">
        <span class="nav-logo">🎯</span>
        <span class="nav-title">像素目标</span>
      </div>
      <div class="nav-links">
        <router-link to="/projects/new" class="nav-item nav-item-create">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          <span>新建项目</span>
        </router-link>
        <router-link to="/projects" class="nav-item" :class="{ active: $route.path.startsWith('/projects') }">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          <span>项目</span>
        </router-link>
        <router-link to="/gallery" class="nav-item" :class="{ active: $route.path.startsWith('/gallery') }">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <span>画廊</span>
        </router-link>
        <router-link to="/profile" class="nav-item" :class="{ active: $route.path === '/profile' }">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span>我的</span>
        </router-link>
      </div>
    </div>

    <!-- 移动端底部导航 -->
    <div class="nav-bottom">
      <router-link to="/projects" class="nav-bottom-item" :class="{ active: $route.path.startsWith('/projects') }">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
        <span>项目</span>
      </router-link>
      <router-link to="/projects/new" class="nav-bottom-item nav-center-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </router-link>
      <router-link to="/gallery" class="nav-bottom-item" :class="{ active: $route.path.startsWith('/gallery') }">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        <span>画廊</span>
      </router-link>
    </div>
  </nav>
</template>

<script>
export default {
  name: 'AppNav'
}
</script>

<style scoped>
.app-nav {
  /* 桌面端侧边栏 */
}

.nav-sidebar {
  display: none;
  position: fixed;
  left: 0;
  top: 0;
  width: 240px;
  height: 100vh;
  background: var(--color-bg-card);
  border-right: 1px solid var(--color-border);
  padding: var(--space-lg);
  z-index: 50;
  flex-direction: column;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-xl);
  padding: var(--space-sm) 0;
}

.nav-logo {
  font-size: 28px;
}

.nav-title {
  font-size: var(--font-size-lg);
  font-weight: 700;
}

.nav-links {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: 12px 16px;
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
  font-weight: 500;
}

.nav-item:hover {
  background: var(--color-bg-hover);
  color: var(--color-text);
}

.nav-item.active {
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

/* 移动端底部导航 */
.nav-bottom {
  display: flex;
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: var(--bottom-nav-height);
  background: var(--color-bg-card);
  border-top: 1px solid var(--color-border);
  z-index: 50;
  justify-content: space-around;
  align-items: center;
  padding-bottom: env(safe-area-inset-bottom);
}

.nav-bottom-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 8px 16px;
  color: var(--color-text-muted);
  font-size: 10px;
  font-weight: 500;
  transition: color var(--transition-fast);
  -webkit-tap-highlight-color: transparent;
}

.nav-bottom-item.active {
  color: var(--color-primary);
}

.nav-bottom-item span {
  line-height: 1;
}

.nav-center-btn {
  width: 56px;
  height: 56px;
  background: var(--color-primary);
  color: var(--color-text-inverse) !important;
  border-radius: 50%;
  margin-top: -16px;
  box-shadow: 0 2px 12px rgba(108, 99, 255, 0.4);
}

.nav-center-btn:hover,
.nav-center-btn:active {
  background: var(--color-primary-dark);
}

.nav-center-btn svg {
  width: 26px;
  height: 26px;
}

@media (min-width: 769px) {
  .nav-sidebar {
    display: flex;
  }

  .nav-bottom {
    display: none;
  }
}
.nav-item-create { background: var(--color-primary); color: var(--color-text-inverse) !important; margin-bottom: var(--space-md); border-radius: var(--radius-md); }
.nav-item-create:hover { background: var(--color-primary-dark) !important; }
</style>
