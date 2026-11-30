<template>
  <el-container class="app-shell">
    <el-aside width="232px" class="app-sidebar">
      <div class="brand-block">
        <div class="brand-mark" aria-hidden="true">
          <span class="brand-book">阅</span>
        </div>
        <div>
          <p class="brand-eyebrow">CAMPUS LIBRARY</p>
          <h1>图书借阅系统</h1>
        </div>
      </div>

      <el-menu
        :default-active="activeMenu"
        class="side-menu"
        router
      >
        <template v-if="isAdmin">
          <el-menu-item index="/admin/dashboard">
            <el-icon><DataAnalysis /></el-icon>
            <span>统计面板</span>
          </el-menu-item>
          <el-menu-item index="/admin/books">
            <el-icon><Collection /></el-icon>
            <span>藏书管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/records">
            <el-icon><Calendar /></el-icon>
            <span>借阅台账</span>
          </el-menu-item>
        </template>
        <template v-else>
          <el-menu-item index="/books">
            <el-icon><Search /></el-icon>
            <span>图书检索</span>
          </el-menu-item>
          <el-menu-item index="/center/borrowed">
            <el-icon><Calendar /></el-icon>
            <span>我的借阅</span>
          </el-menu-item>
          <el-menu-item index="/center/profile">
            <el-icon><User /></el-icon>
            <span>个人资料</span>
          </el-menu-item>
          <el-menu-item index="/m/books">
            <el-icon><Iphone /></el-icon>
            <span>移动端演示</span>
          </el-menu-item>
        </template>
      </el-menu>

      <div class="sidebar-note">
        <span class="sidebar-note-label">当前角色</span>
        <strong>{{ isAdmin ? '图书管理员' : '读者' }}</strong>
        <p>
          {{
            isAdmin
              ? '维护藏书、查看统计与借阅台账'
              : '检索图书、在线借阅并按期归还'
          }}
        </p>
      </div>
    </el-aside>

    <el-container class="main-column">
      <el-header class="topbar">
        <div>
          <p class="topbar-kicker">WEB 前端框架技术 · 综合项目</p>
          <h2>{{ $route.meta.title || '图书借阅管理系统' }}</h2>
        </div>

        <el-dropdown trigger="click" @command="handleCommand">
          <button class="user-trigger" type="button">
            <span class="user-avatar">{{ userInitial }}</span>
            <span class="user-copy">
              <strong>{{ userStore.user?.name }}</strong>
              <small>{{ roleLabel }}</small>
            </span>
            <el-icon><ArrowDown /></el-icon>
          </button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item
                v-if="!isAdmin"
                command="profile"
              >
                个人资料
              </el-dropdown-item>
              <el-dropdown-item
                v-if="!isAdmin"
                command="mobile"
              >
                移动端演示
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>

      <el-main class="app-main">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import {
  ArrowDown,
  Calendar,
  Collection,
  DataAnalysis,
  Iphone,
  Search,
  User,
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

export default {
  name: 'AppLayout',
  components: {
    ArrowDown,
    Calendar,
    Collection,
    DataAnalysis,
    Iphone,
    Search,
    User,
  },
  data() {
    return {
      userStore: useUserStore(),
    }
  },
  computed: {
    isAdmin() {
      return this.userStore.role === 'admin'
    },
    roleLabel() {
      return this.isAdmin ? '图书管理员' : '读者'
    },
    userInitial() {
      return this.userStore.user?.name?.slice(0, 1) || '书'
    },
    activeMenu() {
      if (this.$route.path.startsWith('/book/')) return '/books'
      if (this.$route.path.startsWith('/admin/')) return this.$route.path
      if (this.$route.path.startsWith('/m/')) return '/m/books'
      return this.$route.path
    },
  },
  methods: {
    handleCommand(command) {
      if (command === 'profile') {
        this.$router.push('/center/profile')
        return
      }
      if (command === 'mobile') {
        this.$router.push('/m/books')
        return
      }
      this.userStore.logout()
      this.$router.replace('/login')
    },
  },
}
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.app-sidebar {
  position: fixed;
  z-index: 20;
  inset: 0 auto 0 0;
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 24px 16px 18px;
  overflow: hidden;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.04), transparent 30%),
    #15324e;
  color: #fff;
}

.brand-block {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 3px 8px 25px;
}

.brand-mark {
  display: grid;
  width: 43px;
  height: 52px;
  flex: 0 0 43px;
  place-items: center;
  border-radius: 3px 10px 10px 3px;
  background: #f0c77f;
  color: #15324e;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.2);
}

.brand-book {
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 23px;
  font-weight: 700;
}

.brand-block h1 {
  margin: 0;
  font-size: 17px;
  letter-spacing: 0.03em;
}

.brand-eyebrow {
  margin: 0 0 5px;
  color: #a9c4d6;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.side-menu {
  border-right: 0;
  background: transparent;
}

.side-menu :deep(.el-menu-item) {
  height: 48px;
  margin: 5px 0;
  border-radius: 9px;
  color: #c7d7e3;
}

.side-menu :deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.side-menu :deep(.el-menu-item.is-active) {
  background: #f0c77f;
  color: #15324e;
  font-weight: 700;
}

.sidebar-note {
  margin-top: auto;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
}

.sidebar-note-label {
  display: block;
  margin-bottom: 5px;
  color: #a9c4d6;
  font-size: 11px;
}

.sidebar-note strong {
  font-size: 14px;
}

.sidebar-note p {
  margin: 8px 0 0;
  color: #a9c4d6;
  font-size: 11px;
  line-height: 1.6;
}

.main-column {
  min-width: 0;
  margin-left: 232px;
}

.topbar {
  position: sticky;
  z-index: 15;
  top: 0;
  display: flex;
  height: 82px;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  border-bottom: 1px solid rgba(217, 225, 231, 0.9);
  background: rgba(247, 249, 250, 0.92);
  backdrop-filter: blur(10px);
}

.topbar h2 {
  margin: 0;
  color: var(--library-ink);
  font-size: 21px;
}

.topbar-kicker {
  margin: 0 0 3px;
  color: var(--library-muted);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 10px;
  border: 1px solid var(--library-line);
  border-radius: 11px;
  background: #fff;
  color: var(--library-ink);
  cursor: pointer;
}

.user-avatar {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 10px;
  background: #e6f0f5;
  color: var(--library-navy);
  font-weight: 700;
}

.user-copy {
  display: grid;
  min-width: 84px;
  text-align: left;
}

.user-copy strong {
  font-size: 13px;
}

.user-copy small {
  color: var(--library-muted);
  font-size: 10px;
}

.app-main {
  min-height: calc(100vh - 82px);
  padding: 24px 30px 36px;
  overflow: visible;
}

.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(5px);
}

.page-fade-leave-to {
  opacity: 0;
}

@media (max-width: 960px) {
  .app-sidebar {
    width: 84px !important;
    padding-inline: 10px;
  }

  .brand-block {
    justify-content: center;
    padding-inline: 0;
  }

  .brand-block > div:last-child,
  .sidebar-note,
  .side-menu span {
    display: none;
  }

  .side-menu :deep(.el-menu-item) {
    justify-content: center;
    padding: 0 !important;
  }

  .main-column {
    margin-left: 84px;
  }
}

@media (max-width: 640px) {
  .topbar {
    height: 70px;
    padding-inline: 16px;
  }

  .topbar-kicker,
  .user-copy {
    display: none;
  }

  .topbar h2 {
    font-size: 18px;
  }

  .app-main {
    padding: 16px;
  }
}
</style>
